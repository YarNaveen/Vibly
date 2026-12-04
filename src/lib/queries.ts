import { all } from "./db";
import { assetView, type Asset } from "./storage";

export function listAssets(businessId: string, kind: string | null, campaignId: string | null, search: string | null) {
  const where = ["business_id = ?"];
  const args: string[] = [businessId];
  if (kind) {
    const kinds = kind.split(",");
    where.push(`kind IN (${kinds.map(() => "?").join(",")})`);
    args.push(...kinds);
  }
  if (campaignId) { where.push("campaign_id = ?"); args.push(campaignId); }
  if (search) { where.push("title LIKE ?"); args.push(`%${search}%`); }
  return all<Asset>(`SELECT * FROM assets WHERE ${where.join(" AND ")} ORDER BY created_at DESC LIMIT 300`, ...args).map(assetView);
}
