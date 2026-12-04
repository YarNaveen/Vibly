import { authed } from "@/lib/api";
import { all } from "@/lib/db";
import { jobView, type Job } from "@/lib/jobs";

export const GET = authed(({ business }) => ({
  jobs: all<Job>("SELECT * FROM generation_jobs WHERE business_id = ? ORDER BY created_at DESC LIMIT 50", business.id).map(jobView),
}));
