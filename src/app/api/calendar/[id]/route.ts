import { authed, body, param, str, HttpError } from "@/lib/api";
import { get, run, update } from "@/lib/db";

export const PATCH = authed(async ({ business, params, req }) => {
  const id = param(params, "id");
  if (!get("SELECT id FROM scheduled_posts WHERE id = ? AND business_id = ?", id, business.id)) throw new HttpError(404, "Post not found");
  const b = await body(req);
  const patch: Record<string, unknown> = {};
  if (typeof b.caption === "string") patch.caption = str(b.caption, 2200);
  if (typeof b.scheduled_at === "string" && !isNaN(new Date(b.scheduled_at).getTime())) patch.scheduled_at = new Date(b.scheduled_at).toISOString();
  if (typeof b.status === "string" && ["draft", "scheduled"].includes(b.status)) patch.status = b.status;
  if (typeof b.asset_id === "string" || b.asset_id === null) {
    if (b.asset_id && !get("SELECT id FROM assets WHERE id = ? AND business_id = ?", b.asset_id as string, business.id)) throw new HttpError(404, "Asset not found");
    patch.asset_id = b.asset_id;
  }
  update("scheduled_posts", id, patch, { column: "business_id", value: business.id });
  return { ok: true };
});

export const DELETE = authed(({ business, params }) => {
  run("DELETE FROM scheduled_posts WHERE id = ? AND business_id = ?", param(params, "id"), business.id);
  return { ok: true };
});
