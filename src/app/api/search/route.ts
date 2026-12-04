import { authed } from "@/lib/api";
import { all } from "@/lib/db";
import { assetView, type Asset } from "@/lib/storage";

export const GET = authed(({ business, req }) => {
  const q = (new URL(req.url).searchParams.get("q") || "").trim().slice(0, 100);
  if (!q) return { campaigns: [], assets: [], conversations: [] };
  const like = `%${q}%`;
  return {
    campaigns: all("SELECT id, title, status FROM campaigns WHERE business_id = ? AND (title LIKE ? OR goal LIKE ? OR brief LIKE ?) LIMIT 10", business.id, like, like, like),
    assets: all<Asset>("SELECT * FROM assets WHERE business_id = ? AND title LIKE ? ORDER BY created_at DESC LIMIT 12", business.id, like).map(assetView),
    conversations: all("SELECT id, title FROM conversations WHERE business_id = ? AND title LIKE ? LIMIT 10", business.id, like),
  };
});
