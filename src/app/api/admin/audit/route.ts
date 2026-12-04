import { authed } from "@/lib/api";
import { all } from "@/lib/db";

export const GET = authed(() => ({
  logs: all("SELECT l.*, u.email FROM audit_logs l LEFT JOIN users u ON u.id = l.user_id ORDER BY l.created_at DESC LIMIT 300"),
  approvals: all("SELECT a.*, c.title AS campaign FROM approvals a LEFT JOIN campaigns c ON c.id = a.campaign_id ORDER BY a.created_at DESC LIMIT 100"),
}), { admin: true });
