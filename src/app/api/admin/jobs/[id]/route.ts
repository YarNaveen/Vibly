import { authed, body, param, str } from "@/lib/api";
import { retryJob, jobView } from "@/lib/jobs";
import { audit } from "@/lib/db";

/** Manual production override: regenerate a job (free to the customer), optionally on another provider. */
export const POST = authed(async ({ params, req, user }) => {
  const b = await body(req);
  const job = await retryJob(param(params, "id"), str(b.provider, 20) || undefined);
  audit("admin", "job.retry", user.id, param(params, "id"), { newJob: job.id, provider: job.provider });
  return { job: jobView(job) };
}, { admin: true });
