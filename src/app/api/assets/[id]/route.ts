import fs from "node:fs";
import { authed, body, param, str, HttpError } from "@/lib/api";
import { get, run, update, audit } from "@/lib/db";
import { absPath, assetView, type Asset } from "@/lib/storage";

function load(id: string, businessId: string) {
  const a = get<Asset>("SELECT * FROM assets WHERE id = ? AND business_id = ?", id, businessId);
  if (!a) throw new HttpError(404, "Asset not found");
  return a;
}

export const GET = authed(({ business, params }) => ({ asset: assetView(load(param(params, "id"), business.id)) }));

export const PATCH = authed(async ({ business, params, req, user }) => {
  const a = load(param(params, "id"), business.id);
  const b = await body(req);
  const patch: Record<string, unknown> = {};
  if (typeof b.title === "string") patch.title = str(b.title, 120);
  if (typeof b.is_public === "boolean") patch.is_public = b.is_public;
  if (typeof b.status === "string" && ["draft", "review", "approved", "rejected"].includes(b.status)) patch.status = b.status;
  if (typeof b.campaign_id === "string" || b.campaign_id === null) patch.campaign_id = b.campaign_id;
  update("assets", a.id, patch, { column: "business_id", value: business.id });
  audit("user", "asset.update", user.id, a.id, patch);
  return { asset: assetView(load(a.id, business.id)) };
});

export const DELETE = authed(({ business, params, user }) => {
  const a = load(param(params, "id"), business.id);
  run("DELETE FROM assets WHERE id = ? AND business_id = ?", a.id, business.id);
  const p = absPath(a.path);
  if (p && fs.existsSync(p)) fs.unlinkSync(p);
  audit("user", "asset.delete", user.id, a.id);
  return { ok: true };
});
