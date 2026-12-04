import { authed } from "@/lib/api";
import { all } from "@/lib/db";
import { jobView, PROVIDERS, type Job } from "@/lib/jobs";

export const GET = authed(({ req }) => {
  const status = new URL(req.url).searchParams.get("status");
  const rows = status
    ? all<Job & { business: string }>("SELECT j.*, b.name AS business FROM generation_jobs j LEFT JOIN businesses b ON b.id = j.business_id WHERE j.status = ? ORDER BY j.created_at DESC LIMIT 200", status)
    : all<Job & { business: string }>("SELECT j.*, b.name AS business FROM generation_jobs j LEFT JOIN businesses b ON b.id = j.business_id ORDER BY j.created_at DESC LIMIT 200");
  return { jobs: rows.map((r) => ({ ...jobView(r), business: r.business })), providers: PROVIDERS };
}, { admin: true });
