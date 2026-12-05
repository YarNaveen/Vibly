import { authed, body, str, HttpError } from "@/lib/api";
import { all } from "@/lib/db";
import { env } from "@/lib/config";
import { startJob, jobView, type Job } from "@/lib/jobs";
import { STUDIO_MODELS, studioModel } from "@/lib/studio";

/** Model catalogue, whether real AI is configured, and this business's recent Studio generations. */
export const GET = authed(({ business }) => ({
  configured: Boolean(env.kieKey),
  ready: { kie: Boolean(env.kieKey), gemini: Boolean(env.geminiKey), pollinations: true },
  models: STUDIO_MODELS,
  jobs: all<Job>("SELECT * FROM generation_jobs WHERE business_id = ? AND type = 'studio' ORDER BY created_at DESC LIMIT 60", business.id).map(jobView),
}));

/** Start a Studio generation (video, image or tool) on the chosen model. */
export const POST = authed(async ({ user, business, req }) => {
  const b = await body(req);
  const m = studioModel(str(b.modelId, 60));
  if (!m) throw new HttpError(400, "Choose a model");
  const imageAssetIds = Array.isArray(b.imageAssetIds) ? b.imageAssetIds.filter((x): x is string => typeof x === "string").slice(0, 10) : [];
  const prompt = str(b.prompt, m.promptMax || 1);
  const job = await startJob({
    userId: user.id, businessId: business.id, campaignId: str(b.campaignId, 40) || null, type: "studio",
    input: {
      modelId: m.id, kind: m.kind, prompt, mode: str(b.mode, 10), aspect: str(b.aspect, 8), duration: Number(b.duration) || 0,
      resolution: str(b.resolution, 10), audio: b.audio !== false, imageAssetIds, negative: str(b.negative, 500),
      title: str(b.title, 120) || `${m.name} · ${prompt.slice(0, 60) || m.kind}`,
    },
  });
  return { job: jobView(job) };
});
