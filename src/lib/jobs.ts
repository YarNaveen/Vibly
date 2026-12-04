import { env } from "./config";
import { get, insert, now, parseJson, uid, update, audit, all } from "./db";
import { charge, grant, ACTION_COSTS, type ActionKey } from "./billing";
import { kieCreateTask, kieGetTask } from "./providers/kie";
import { demoArtSvg } from "./providers/demo-art";
import { createAsset, downloadToStorage, saveFile, assetView, type Asset } from "./storage";
import { signFilePath } from "./auth";
import { HttpError } from "./api";

/**
 * Provider-independent generation layer. Every image/video/voice request becomes a
 * generation_jobs row; adapters start work at a provider and the job is advanced by polling
 * (GET /api/jobs/:id or the worker endpoint). Long video renders never block a web request.
 * Failed jobs refund their credits automatically.
 */
export type JobType = "image" | "video_i2v" | "video_t2v" | "tts";
export type Job = {
  id: string; business_id: string; user_id: string; campaign_id: string | null; type: JobType; provider: string; model: string;
  external_id: string | null; status: "queued" | "running" | "succeeded" | "failed"; input: string; output: string; error: string | null;
  credits_charged: number; cost_usd: number; provider_credits: number | null; attempts: number; created_at: string; updated_at: string;
};

/** Registry used by the router and shown in the admin console. */
export const PROVIDERS: Record<JobType, { provider: string; model: string; label: string; usd: number }[]> = {
  image: [
    { provider: "kie", model: env.kieImageModel, label: "kie.ai " + env.kieImageModel, usd: 0.004 },
    { provider: "demo", model: "demo-art", label: "Demo artwork (free)", usd: 0 },
  ],
  video_i2v: [
    { provider: "kie", model: env.kieImageToVideoModel, label: "kie.ai " + env.kieImageToVideoModel, usd: 0.5 },
    { provider: "demo", model: "motion-graphics", label: "Motion graphics from photo (free)", usd: 0 },
  ],
  video_t2v: [
    { provider: "kie", model: env.kieTextToVideoModel, label: "kie.ai " + env.kieTextToVideoModel, usd: 0.6 },
    { provider: "demo", model: "motion-graphics", label: "Motion graphics (free)", usd: 0 },
  ],
  tts: [
    { provider: "kie", model: env.kieTtsModel, label: "kie.ai ElevenLabs", usd: 0.02 },
    { provider: "demo", model: "browser-speech", label: "Browser speech preview (free)", usd: 0 },
  ],
};

function route(type: JobType, override?: string) {
  const options = PROVIDERS[type];
  if (override) {
    const o = options.find((p) => p.provider === override);
    if (o && (o.provider !== "kie" || env.kieKey)) return o;
  }
  return env.kieKey ? options[0] : options[options.length - 1];
}

const ACTION_FOR: Record<JobType, (input: Record<string, unknown>) => ActionKey> = {
  image: () => "image",
  video_i2v: (i) => (String(i.duration) === "10" ? "video_clip_long" : "video_clip"),
  video_t2v: () => "text_video",
  tts: () => "tts",
};

const KIE_IMAGE_ASPECTS = ["1:1", "4:3", "3:4", "16:9", "9:16"];
const T2V_ASPECTS = ["2:3", "3:2", "1:1", "16:9", "9:16"];
const normAspect = (a: string, allowed: string[]) => (allowed.includes(a) ? a : a === "4:5" ? (allowed.includes("3:4") ? "3:4" : "2:3") : "1:1");

function publicUrlForAsset(assetId: string, businessId: string): string {
  const a = get<Asset>("SELECT * FROM assets WHERE id = ? AND business_id = ?", assetId, businessId);
  if (!a) throw new HttpError(404, "Source image not found");
  if (!env.publicBaseUrl) {
    throw new HttpError(400, "AI video from your photo needs PUBLIC_BASE_URL set (a public address of this server, e.g. an ngrok/cloud URL) so the video provider can fetch the image.");
  }
  return `${env.publicBaseUrl.replace(/\/$/, "")}/api/files/${a.path}?${signFilePath(a.path)}`;
}

export async function startJob(opts: {
  userId: string; businessId: string; campaignId?: string | null; type: JobType; input: Record<string, unknown>; providerOverride?: string; free?: boolean;
}): Promise<Job> {
  const p = route(opts.type, opts.providerOverride);
  const action = ACTION_FOR[opts.type](opts.input);
  const id = uid("job_");
  const credits = opts.free || p.provider === "demo" ? 0 : charge(opts.userId, action, id);
  const t = now();
  insert("generation_jobs", {
    id, business_id: opts.businessId, user_id: opts.userId, campaign_id: opts.campaignId ?? null, type: opts.type, provider: p.provider,
    model: p.model, status: "queued", input: opts.input, credits_charged: credits, cost_usd: p.usd, created_at: t, updated_at: t,
  });
  audit("agent", `job.start.${opts.type}`, opts.userId, id, { provider: p.provider, model: p.model });
  try {
    if (p.provider === "demo") await runDemo(id, opts.businessId, opts.type, opts.input, opts.campaignId ?? null);
    else await startKie(id, opts.businessId, opts.type, opts.input, p.model);
  } catch (e) {
    failJob(id, e instanceof Error ? e.message : String(e));
    if (e instanceof HttpError) throw e;
  }
  return getJob(id)!;
}

async function startKie(id: string, businessId: string, type: JobType, input: Record<string, unknown>, model: string) {
  let kieInput: Record<string, unknown>;
  const prompt = String(input.prompt || "").slice(0, 950);
  if (type === "image") kieInput = { prompt, aspect_ratio: normAspect(String(input.aspect || "1:1"), KIE_IMAGE_ASPECTS) };
  else if (type === "video_i2v")
    kieInput = { prompt: prompt || "Slow cinematic camera push-in, soft premium lighting", image_url: publicUrlForAsset(String(input.imageAssetId), businessId), duration: String(input.duration) === "10" ? "10" : "5", negative_prompt: "distorted product, changed design, extra objects, text, watermark", cfg_scale: 0.5 };
  else if (type === "video_t2v") kieInput = { prompt, aspect_ratio: normAspect(String(input.aspect || "9:16"), T2V_ASPECTS), duration: Number(input.duration || 6), resolution: "720p", mode: "normal" };
  else kieInput = { text: String(input.text || "").slice(0, 4900), voice: String(input.voice || "EXAVITQu4vr4xnSDxMaL"), stability: 0.5, similarity_boost: 0.75, speed: 1 };
  const taskId = await kieCreateTask(model, kieInput);
  update("generation_jobs", id, { external_id: taskId, status: "running", updated_at: now() });
}

async function runDemo(id: string, businessId: string, type: JobType, input: Record<string, unknown>, campaignId: string | null) {
  if (type === "image") {
    const svg = demoArtSvg(String(input.prompt || ""), String(input.aspect || "1:1"));
    const rel = saveFile(businessId, Buffer.from(svg), "image/svg+xml", "generated");
    const asset = createAsset({ businessId, campaignId, kind: "image", path: rel, mime: "image/svg+xml", title: String(input.title || "AI background"), meta: { prompt: input.prompt, demo: true } });
    update("generation_jobs", id, { status: "succeeded", output: { assetId: asset.id }, updated_at: now() });
  } else if (type === "tts") {
    update("generation_jobs", id, { status: "succeeded", output: { browserSpeech: true, text: input.text }, updated_at: now() });
  } else {
    // No paid video model configured: the video composer animates the supplied photo instead.
    update("generation_jobs", id, { status: "succeeded", output: { motionFallback: true, imageAssetId: input.imageAssetId ?? null }, updated_at: now() });
  }
}

export function getJob(id: string, businessId?: string): Job | undefined {
  return businessId
    ? get<Job>("SELECT * FROM generation_jobs WHERE id = ? AND business_id = ?", id, businessId)
    : get<Job>("SELECT * FROM generation_jobs WHERE id = ?", id);
}

function failJob(id: string, message: string) {
  const job = getJob(id);
  if (!job || job.status === "failed") return;
  update("generation_jobs", id, { status: "failed", error: message.slice(0, 1000), updated_at: now() });
  if (job.credits_charged > 0) grant(job.user_id, job.credits_charged, "Refund: generation failed", id);
  audit("system", "job.failed", job.user_id, id, { message });
}

/** Advance a running job by asking the provider for its status. Safe to call repeatedly. */
export async function refreshJob(job: Job): Promise<Job> {
  if (job.status !== "running" || job.provider !== "kie" || !job.external_id) return job;
  try {
    const t = await kieGetTask(job.external_id);
    if (t.state === "success") {
      const url = t.urls[0];
      if (!url) throw new Error("Provider returned no result URL");
      const { path, mime } = await downloadToStorage(job.business_id, url);
      const input = parseJson<Record<string, unknown>>(job.input, {});
      const kind = job.type === "image" ? "image" : job.type === "tts" ? "audio" : "clip";
      const asset = createAsset({ businessId: job.business_id, campaignId: job.campaign_id, kind, path, mime, title: String(input.title || ACTION_COSTS[ACTION_FOR[job.type](input)].label), meta: { prompt: input.prompt, jobId: job.id, provider: job.provider, model: job.model } });
      update("generation_jobs", job.id, { status: "succeeded", output: { assetId: asset.id }, provider_credits: t.credits ?? null, updated_at: now() });
    } else if (t.state === "fail") {
      failJob(job.id, t.failMsg || "Provider reported failure");
    } else {
      update("generation_jobs", job.id, { output: { progress: t.progress ?? null, state: t.state }, updated_at: now() });
    }
  } catch (e) {
    // Network hiccups are retried on the next poll; give up after 30 minutes.
    if (Date.now() - new Date(job.created_at).getTime() > 30 * 60 * 1000) failJob(job.id, e instanceof Error ? e.message : String(e));
  }
  return getJob(job.id)!;
}

export function jobView(job: Job) {
  const output = parseJson<Record<string, unknown>>(job.output, {});
  let asset = null;
  if (typeof output.assetId === "string") {
    const a = get<Asset>("SELECT * FROM assets WHERE id = ?", output.assetId);
    if (a) asset = assetView(a);
  }
  return { ...job, input: parseJson(job.input, {}), output, asset };
}

/** Admin "manual production override": re-run a job, optionally on another provider. */
export async function retryJob(jobId: string, providerOverride?: string) {
  const job = getJob(jobId);
  if (!job) throw new HttpError(404, "Job not found");
  const input = parseJson<Record<string, unknown>>(job.input, {});
  const next = await startJob({ userId: job.user_id, businessId: job.business_id, campaignId: job.campaign_id, type: job.type, input, providerOverride, free: true });
  update("generation_jobs", next.id, { attempts: job.attempts + 1 });
  return next;
}

export async function refreshAllRunning() {
  const running = all<Job>("SELECT * FROM generation_jobs WHERE status = 'running' ORDER BY created_at LIMIT 25");
  for (const j of running) await refreshJob(j);
  return running.length;
}
