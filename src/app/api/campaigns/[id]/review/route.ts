import { authed, body, param, str, HttpError } from "@/lib/api";
import { get, insert, now, uid, update, audit, track } from "@/lib/db";
import { loadCampaign } from "@/lib/campaigns";

/** Owner approval workflow: approve a deliverable / the whole campaign, or request a revision. */
export const POST = authed(async ({ business, params, req, user }) => {
  const c = loadCampaign(param(params, "id"), business.id);
  const b = await body(req);
  const decision = b.decision === "approved" ? "approved" : b.decision === "revision" ? "revision" : null;
  if (!decision) throw new HttpError(400, "decision must be approved or revision");
  const assetId = typeof b.assetId === "string" ? b.assetId : null;
  if (assetId && !get("SELECT id FROM assets WHERE id = ? AND business_id = ?", assetId, business.id)) throw new HttpError(404, "Asset not found");
  const note = str(b.note, 1000);
  let warning: string | null = null;
  if (decision === "revision") {
    if (c.revisions_used >= c.revisions_allowed) warning = `All ${c.revisions_allowed} included revision rounds are used. Further changes are charged as new generations.`;
    update("campaigns", c.id, { revisions_used: c.revisions_used + 1, status: "in_production", updated_at: now() });
    if (assetId) update("assets", assetId, { status: "rejected" });
  } else {
    if (assetId) update("assets", assetId, { status: "approved" });
    else update("campaigns", c.id, { status: "approved", updated_at: now() });
  }
  insert("approvals", { id: uid("apr_"), campaign_id: c.id, asset_id: assetId, user_id: user.id, decision, note, created_at: now() });
  audit("user", `campaign.${decision}`, user.id, c.id, { assetId, note });
  track(business.id, `review.${decision}`, { campaignId: c.id, assetId });
  return { ok: true, warning };
});
