import { authed, body, str, HttpError } from "@/lib/api";
import { all, get, insert, now, uid } from "@/lib/db";
import { fileUrl } from "@/lib/storage";

const PLATFORMS = ["instagram", "facebook", "youtube", "whatsapp", "linkedin"];

export const GET = authed(({ business, req }) => {
  const month = new URL(req.url).searchParams.get("month") || new Date().toISOString().slice(0, 7);
  const posts = all<{ asset_id: string | null }>("SELECT * FROM scheduled_posts WHERE business_id = ? AND substr(scheduled_at,1,7) = ? ORDER BY scheduled_at", business.id, month).map((p) => {
    const a = p.asset_id ? get<{ path: string; mime: string }>("SELECT path, mime FROM assets WHERE id = ?", p.asset_id) : undefined;
    return { ...p, asset_url: a ? fileUrl(a.path) : null, asset_mime: a?.mime ?? null };
  });
  return { month, posts };
});

export const POST = authed(async ({ business, req }) => {
  const b = await body(req);
  const platform = str(b.platform, 20).toLowerCase();
  if (!PLATFORMS.includes(platform)) throw new HttpError(400, "Unknown platform");
  const when = new Date(str(b.scheduled_at, 40));
  if (isNaN(when.getTime())) throw new HttpError(400, "Invalid date");
  const assetId = str(b.asset_id, 40) || null;
  if (assetId && !get("SELECT id FROM assets WHERE id = ? AND business_id = ?", assetId, business.id)) throw new HttpError(404, "Asset not found");
  const id = uid("post_");
  insert("scheduled_posts", { id, business_id: business.id, campaign_id: str(b.campaign_id, 40) || null, asset_id: assetId, platform, caption: str(b.caption, 2200), scheduled_at: when.toISOString(), status: b.status === "scheduled" ? "scheduled" : "draft", created_at: now() });
  return { id };
});
