import { authed, body, str, HttpError } from "@/lib/api";
import { startJob, jobView } from "@/lib/jobs";

export const POST = authed(async ({ business, user, req }) => {
  const b = await body(req);
  const text = str(b.text, 4900);
  if (!text) throw new HttpError(400, "Enter the voice-over text");
  const job = await startJob({ userId: user.id, businessId: business.id, campaignId: str(b.campaignId, 40) || null, type: "tts", input: { text, voice: str(b.voice, 40) || "", engine: str(b.engine, 40) || undefined, title: str(b.title, 120) || "Voice-over" } });
  return { job: jobView(job) };
});
