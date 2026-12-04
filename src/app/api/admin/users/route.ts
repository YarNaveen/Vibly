import { authed } from "@/lib/api";
import { all } from "@/lib/db";

export const GET = authed(() => ({
  users: all(`SELECT u.id, u.email, u.name, u.role, u.credits, u.plan, u.status, u.created_at, b.name AS business, b.industry,
      (SELECT COUNT(*) FROM campaigns c WHERE c.business_id = b.id) AS campaigns,
      (SELECT COUNT(*) FROM generation_jobs j WHERE j.user_id = u.id) AS jobs
    FROM users u LEFT JOIN businesses b ON b.user_id = u.id ORDER BY u.created_at DESC LIMIT 500`),
}), { admin: true });
