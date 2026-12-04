import { authed } from "@/lib/api";
import { all } from "@/lib/db";

export const GET = authed(({ business }) => ({
  conversations: all("SELECT id, title, channel, updated_at FROM conversations WHERE business_id = ? ORDER BY updated_at DESC LIMIT 50", business.id),
}));
