import { authed, body, str, HttpError } from "@/lib/api";
import { startJob, jobView } from "@/lib/jobs";

export const POST = authed(async ({ business, user, req }) => {
  const b = await body(req);
  const mode = b.mode === "t2v" ? "video_t2v" : "video_i2v";
  const prompt = str(b.prompt, 2000);
  const imageAssetId = str(b.imageAssetId, 40);
  if (mode === "video_i2v" && !imageAssetId) throw new HttpError(400, "Choose a product photo to animate");
  if (mode === "video_t2v" && !prompt) throw new HttpError(400, "Describe the video scene");
  const job = await startJob({
    userId: user.id, businessId: business.id, campaignId: str(b.campaignId, 40) || null, type: mode,
    input: { prompt, engine: str(b.engine, 40) || undefined, imageAssetId: imageAssetId || null, duration: Number(b.duration) || 5, aspect: str(b.aspect, 8) || "9:16", title: str(b.title, 120) || "AI video clip" },
  });
  return { job: jobView(job) };
});
