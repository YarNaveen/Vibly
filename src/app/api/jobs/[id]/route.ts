import { authed, param, HttpError } from "@/lib/api";
import { getJob, refreshJob, jobView } from "@/lib/jobs";

/** Polled by the UI: advances the job with the provider and returns its state. */
export const GET = authed(async ({ business, params }) => {
  const job = getJob(param(params, "id"), business.id);
  if (!job) throw new HttpError(404, "Job not found");
  return { job: jobView(await refreshJob(job)) };
});
