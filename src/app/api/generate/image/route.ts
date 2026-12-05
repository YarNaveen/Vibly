import { authed, body, str, HttpError } from "@/lib/api";
import { startJob, jobView } from "@/lib/jobs";

export const POST = authed(async ({ business, user, req }) => {
  const b = await body(req);
  const prompt = str(b.prompt, 1000);
  if (!prompt) throw new HttpError(400, "Describe the image");
  const job = await startJob({ userId: user.id, businessId: business.id, campaignId: str(b.campaignId, 40) || null, type: "image", input: { prompt, aspect: str(b.aspect, 8) || "1:1", engine: str(b.engine, 40) || undefined, title: str(b.title, 120) || "AI image" } });
  return { job: jobView(job) };
});
