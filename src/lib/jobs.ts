import { env } from "./config";
import { get, insert, now, parseJson, uid, update, audit, all } from "./db";
import { charge, chargeCredits, grant, ACTION_COSTS, type ActionKey } from "./billing";
import { kieCreateTask, kieGetTask, kieUploadFile } from "./providers/kie";
import { studioModel, normaliseOptions, type StudioOptions } from "./studio";
import fs from "node:fs";
import { demoArtSvg } from "./providers/demo-art";
import { createAsset, downloadToStorage, saveFile, assetView, absPath, type Asset } from "./storage";
import { signFilePath } from "./auth";
import { HttpError } from "./api";
import { pickEngine } from "./engine-context";
import { VOICES, type EngineKind } from "./engines";
import { geminiImage, geminiSpeech, geminiVideo } from "./providers/gemini";
import { pollinationsImage } from "./providers/free";

/**
 * Provider-independent generation layer. Every image/video/voice request becomes a
 * generation_jobs row; adapters start work at a provider and the job is advanced by polling
 * (GET /api/jobs/:id or the worker endpoint). Long video renders never block a web request.
 * Failed jobs refund their credits automatically.
 * Engines (lib/engines.ts): kie.ai tasks are polled; Google Gemini and the free Pollinations models
 * answer directly, so they run in the background of the server and the job flips to succeeded.
 */
export type JobType = "image" | "video_i2v" | "video_t2v" | "tts" | "studio";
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
  // AI Studio: the concrete model comes from the request (see lib/studio.ts).
  studio: [
    { provider: "kie", model: "studio", label: "kie.ai AI Studio", usd: 0 },
    { provider: "demo", model: "demo-art", label: "Demo artwork (images only, free)", usd: 0 },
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

const KIND_FOR: Record<Exclude<JobType, "studio">, EngineKind> = { image: "image", video_i2v: "video", video_t2v: "video", tts: "voice" };
type Plan = { provider: string; model: string; usd: number; free: boolean; engine?: string };

/** Pick provider + model for a job: admin override, the Studio model, or the business's engine choice. */
function plan(type: JobType, input: Record<string, unknown>, override?: string): Plan {
  if (override) {
    const p = route(type, override);
    return { ...p, free: p.provider === "demo" };
  }
  if (type === "studio") {
    const m = studioModel(String(input.modelId));
    const provider = m?.provider === "gemini" && env.geminiKey ? "gemini" : m?.provider === "pollinations" ? "pollinations" : m?.provider === "gemini" ? "demo" : env.kieKey ? "kie" : "demo";
    return { provider, model: m?.id || "studio", usd: 0, free: provider === "demo" || provider === "pollinations" };
  }
  const e = pickEngine(KIND_FOR[type], typeof input.engine === "string" ? input.engine : null);
  const models: Record<string, [string, number]> = {
    "kie-image": [env.kieImageModel, 0.004], "gemini-image": [env.geminiImageModel, 0.04], "gemini-image-pro": [env.geminiImageProModel, 0.13], "free-flux": ["flux", 0], "free-zimage": ["zimage", 0], "demo-image": ["demo-art", 0],
    "kie-video": [type === "video_i2v" ? env.kieImageToVideoModel : env.kieTextToVideoModel, type === "video_i2v" ? 0.5 : 0.6], "gemini-video": [env.geminiVideoModel, 0.8], "demo-video": ["motion-graphics", 0],
    "kie-voice": [env.kieTtsModel, 0.02], "gemini-voice": [env.geminiTtsModel, 0], "browser-voice": ["browser-speech", 0],
  };
  const [model, usd] = models[e.id] || ["demo", 0];
  return { provider: e.provider, model, usd, free: e.free, engine: e.id };
}

const ACTION_FOR: Record<JobType, (input: Record<string, unknown>) => ActionKey> = {
  image: () => "image",
  video_i2v: (i) => (String(i.duration) === "10" ? "video_clip_long" : "video_clip"),
  video_t2v: () => "text_video",
  tts: () => "tts",
  studio: () => "image",
};

const KIE_IMAGE_ASPECTS = ["1:1", "4:3", "3:4", "16:9", "9:16"];
const T2V_ASPECTS = ["2:3", "3:2", "1:1", "16:9", "9:16"];
const normAspect = (a: string, allowed: string[]) => (allowed.includes(a) ? a : a === "4:5" ? (allowed.includes("3:4") ? "3:4" : "2:3") : "1:1");

/**
 * A URL the provider can download the asset from: a signed link to this server when it is public,
 * otherwise a temporary copy uploaded to kie.ai's file storage.
 */
async function providerUrlForAsset(assetId: string, businessId: string): Promise<string> {
  const a = get<Asset>("SELECT * FROM assets WHERE id = ? AND business_id = ?", assetId, businessId);
  if (!a) throw new HttpError(404, "Source image not found");
  if (!/^image\/(jpeg|png|webp)$/.test(a.mime)) throw new HttpError(400, `"${a.title || "This file"}" is ${a.mime}. AI models accept JPG, PNG or WebP photos.`);
  if (env.publicBaseUrl) return `${env.publicBaseUrl.replace(/\/$/, "")}/api/files/${a.path}?${signFilePath(a.path)}`;
  const abs = absPath(a.path);
  if (!abs || !fs.existsSync(abs)) throw new HttpError(404, "Source image file is missing");
  return kieUploadFile(fs.readFileSync(abs), a.mime, a.path.split("/").pop() || "image");
}

export async function startJob(opts: {
  userId: string; businessId: string; campaignId?: string | null; type: JobType; input: Record<string, unknown>; providerOverride?: string; free?: boolean;
}): Promise<Job> {
  const p = plan(opts.type, opts.input, opts.providerOverride);
  const action = ACTION_FOR[opts.type](opts.input);
  const id = uid("job_");
  let credits = 0;
  if (opts.type === "studio") {
    const m = studioModel(String(opts.input.modelId));
    if (!m) throw new HttpError(400, "Unknown AI model");
    const keyName = m.provider === "gemini" ? "GEMINI_API_KEY" : "KIE_API_KEY";
    if (p.provider === "demo" && (m.kind !== "image" || m.provider === "gemini")) throw new HttpError(400, `${m.name} needs ${keyName}. Add it to web/.env.local and restart the server to generate real AI ${m.kind === "video" ? "video" : m.kind === "image" ? "images" : "edits"}.`);
    const o = normaliseOptions(m, opts.input as Partial<StudioOptions>);
    if (!opts.free && !p.free) credits = chargeCredits(opts.userId, m.credits(o), `AI Studio · ${m.name}`, id);
  } else if (!opts.free && !p.free) {
    credits = charge(opts.userId, action, id);
  }
  const t = now();
  insert("generation_jobs", {
    id, business_id: opts.businessId, user_id: opts.userId, campaign_id: opts.campaignId ?? null, type: opts.type, provider: p.provider,
    model: p.model, status: "queued", input: { ...opts.input, ...(p.engine ? { engine: p.engine } : {}) }, credits_charged: credits, cost_usd: p.usd, created_at: t, updated_at: t,
  });
  audit("agent", `job.start.${opts.type}`, opts.userId, id, { provider: p.provider, model: p.model });
  try {
    if (p.provider === "demo") await runDemo(id, opts.businessId, opts.type, opts.input, opts.campaignId ?? null);
    else if (p.provider === "kie") await startKie(id, opts.businessId, opts.type, opts.input, p.model);
    else runDirect(id, opts.businessId, opts.campaignId ?? null, opts.type, opts.input, p);
  } catch (e) {
    failJob(id, e instanceof Error ? e.message : String(e));
    if (e instanceof HttpError) throw e;
  }
  return getJob(id)!;
}

async function startKie(id: string, businessId: string, type: JobType, input: Record<string, unknown>, model: string) {
  if (type === "studio") {
    const m = studioModel(String(input.modelId));
    if (!m) throw new HttpError(400, "Unknown AI model");
    const o = normaliseOptions(m, input as Partial<StudioOptions>);
    const ids = Array.isArray(input.imageAssetIds) ? (input.imageAssetIds as unknown[]).map(String).slice(0, Math.max(1, m.maxImages)) : [];
    if (o.mode === "image" && !ids.length) throw new HttpError(400, `${m.name} needs a reference photo for this mode.`);
    o.imageUrls = o.mode === "image" ? await Promise.all(ids.map((a) => providerUrlForAsset(a, businessId))) : [];
    if (m.promptMax && !o.prompt.trim()) throw new HttpError(400, "Describe what you want to create.");
    const built = m.build(o);
    const taskId = await kieCreateTask(built.model, built.input);
    update("generation_jobs", id, { external_id: taskId, model: built.model, status: "running", updated_at: now() });
    return;
  }
  let kieInput: Record<string, unknown>;
  const prompt = String(input.prompt || "").slice(0, 950);
  if (type === "image") kieInput = { prompt, aspect_ratio: normAspect(String(input.aspect || "1:1"), KIE_IMAGE_ASPECTS) };
  else if (type === "video_i2v")
    kieInput = { prompt: prompt || "Slow cinematic camera push-in, soft premium lighting", image_url: await providerUrlForAsset(String(input.imageAssetId), businessId), duration: String(input.duration) === "10" ? "10" : "5", negative_prompt: "distorted product, changed design, extra objects, text, watermark", cfg_scale: 0.5 };
  else if (type === "video_t2v") kieInput = { prompt, aspect_ratio: normAspect(String(input.aspect || "9:16"), T2V_ASPECTS), duration: Number(input.duration || 6), resolution: "720p", mode: "normal" };
  else kieInput = { text: String(input.text || "").slice(0, 4900), voice: VOICES["kie-voice"].some((v) => v.id === input.voice) ? String(input.voice) : "EXAVITQu4vr4xnSDxMaL", stability: 0.5, similarity_boost: 0.75, speed: 1 };
  const taskId = await kieCreateTask(model, kieInput);
  update("generation_jobs", id, { external_id: taskId, status: "running", updated_at: now() });
}

/** Read a stored asset (reference photo) as bytes for providers that take inline images. */
function assetFile(assetId: string, businessId: string) {
  const a = get<Asset>("SELECT * FROM assets WHERE id = ? AND business_id = ?", assetId, businessId);
  if (!a) throw new HttpError(404, "Source image not found");
  if (!/^image\/(jpeg|png|webp)$/.test(a.mime)) throw new HttpError(400, `"${a.title || "This file"}" is ${a.mime}. AI models accept JPG, PNG or WebP photos.`);
  const abs = absPath(a.path);
  if (!abs || !fs.existsSync(abs)) throw new HttpError(404, "Source image file is missing");
  return { data: fs.readFileSync(abs), mime: a.mime };
}

/**
 * Providers that answer directly (Gemini, Pollinations). The request returns immediately with a
 * running job; the work continues in the background and the browser's polling sees the result.
 */
function runDirect(id: string, businessId: string, campaignId: string | null, type: JobType, input: Record<string, unknown>, p: Plan) {
  update("generation_jobs", id, { status: "running", updated_at: now() });
  const prompt = String(input.prompt || "");
  const aspect = String(input.aspect || "1:1");
  const work = async (): Promise<{ data: Buffer; mime: string; kind: "image" | "clip" | "audio" }> => {
    if (type === "studio") {
      const m = studioModel(String(input.modelId))!;
      const o = normaliseOptions(m, input as Partial<StudioOptions>);
      const ids = Array.isArray(input.imageAssetIds) ? (input.imageAssetIds as unknown[]).map(String).slice(0, Math.max(1, m.maxImages)) : [];
      if (o.mode === "image" && !ids.length) throw new HttpError(400, `${m.name} needs a reference photo for this mode.`);
      const refs = o.mode === "image" ? ids.map((a) => assetFile(a, businessId)) : [];
      const model = ({ "gemini-omni": env.geminiVideoModel, "gemini-nano-banana-pro": env.geminiImageProModel, "gemini-nano-banana": env.geminiImageModel } as Record<string, string>)[m.id] || m.build(o).model;
      if (m.provider === "pollinations") return { ...(await pollinationsImage({ prompt: o.prompt, aspect: o.aspect, model: model === "zimage" ? "zimage" : "flux" })), kind: "image" };
      if (m.kind === "video") return { ...(await geminiVideo({ model, prompt: o.prompt, aspect: o.aspect, seconds: o.duration, image: refs[0] })), kind: "clip" };
      return { ...(await geminiImage({ model, prompt: o.prompt, aspect: o.aspect, size: (o.resolution as "1K" | "2K" | "4K") || "1K", refs })), kind: "image" };
    }
    if (type === "image") {
      if (p.provider === "pollinations") return { ...(await pollinationsImage({ prompt, aspect, model: p.model === "zimage" ? "zimage" : "flux" })), kind: "image" };
      return { ...(await geminiImage({ model: p.model, prompt, aspect, size: p.engine === "gemini-image-pro" ? "2K" : "1K" })), kind: "image" };
    }
    if (type === "tts") {
      const voice = VOICES["gemini-voice"].some((v) => v.id === input.voice) ? String(input.voice) : "Kore";
      return { ...(await geminiSpeech({ model: p.model, text: String(input.text || ""), voice })), kind: "audio" };
    }
    const image = type === "video_i2v" && input.imageAssetId ? assetFile(String(input.imageAssetId), businessId) : undefined;
    return { ...(await geminiVideo({ model: p.model, prompt: prompt || "Slow cinematic camera push-in on the product, soft premium lighting", aspect: String(input.aspect || "9:16"), seconds: Number(input.duration) || 8, image })), kind: "clip" };
  };
  void work()
    .then((r) => {
      const rel = saveFile(businessId, r.data, r.mime, "generated");
      const asset = createAsset({ businessId, campaignId, kind: r.kind, path: rel, mime: r.mime, title: String(input.title || "AI creation"), meta: { prompt: input.prompt, jobId: id, provider: p.provider, model: p.model } });
      update("generation_jobs", id, { status: "succeeded", output: { assetId: asset.id }, updated_at: now() });
    })
    .catch((e) => failJob(id, e instanceof Error ? e.message : String(e)));
}

async function runDemo(id: string, businessId: string, type: JobType, input: Record<string, unknown>, campaignId: string | null) {
  if (type === "image" || type === "studio") {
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
  if (job.status === "running" && job.provider !== "kie" && Date.now() - new Date(job.updated_at).getTime() > 20 * 60 * 1000) {
    failJob(job.id, "Generation timed out (the server may have restarted). Your credits were refunded; please try again.");
    return getJob(job.id)!;
  }
  if (job.status !== "running" || job.provider !== "kie" || !job.external_id) return job;
  try {
    const t = await kieGetTask(job.external_id);
    if (t.state === "success") {
      const url = t.urls[0];
      if (!url) throw new Error("Provider returned no result URL");
      const { path, mime } = await downloadToStorage(job.business_id, url);
      const input = parseJson<Record<string, unknown>>(job.input, {});
      const kind = job.type === "studio" ? (studioModel(String(input.modelId))?.kind === "video" ? "clip" : "image") : job.type === "image" ? "image" : job.type === "tts" ? "audio" : "clip";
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
