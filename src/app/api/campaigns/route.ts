import { authed, body, str, HttpError } from "@/lib/api";
import { all, insert, now, uid, audit, track } from "@/lib/db";
import { normalizeBrief, estimateCredits, campaignView, type Campaign } from "@/lib/campaigns";
import { PACKAGES } from "@/lib/billing";

export const GET = authed(({ business }) => {
  const rows = all<Campaign & { asset_count: number; approved_count: number }>(
    `SELECT c.*, (SELECT COUNT(*) FROM assets a WHERE a.campaign_id = c.id AND a.kind IN ('poster','video')) AS asset_count,
            (SELECT COUNT(*) FROM assets a WHERE a.campaign_id = c.id AND a.status = 'approved') AS approved_count
     FROM campaigns c WHERE c.business_id = ? AND c.status != 'archived' ORDER BY c.created_at DESC`, business.id);
  return { campaigns: rows.map((r) => ({ ...campaignView(r), asset_count: r.asset_count, approved_count: r.approved_count })) };
});

/** Create a campaign from a confirmed brief (from the assistant) or the manual form. */
export const POST = authed(async ({ business, user, req }) => {
  const b = await body(req);
  const brief = normalizeBrief(b.brief);
  if (!brief.title) brief.title = str(b.title, 120) || "New campaign";
  if (!brief.deliverables.length) throw new HttpError(400, "Add at least one deliverable");
  const id = uid("cmp_");
  const pkg = PACKAGES.find((p) => p.id === user.plan);
  insert("campaigns", {
    id, business_id: business.id, title: brief.title, goal: brief.goal, occasion: brief.occasion, brief, status: "confirmed",
    revisions_allowed: pkg ? pkg.revisions : 2, estimated_credits: estimateCredits(brief), conversation_id: typeof b.conversationId === "string" ? b.conversationId : null,
    created_at: now(), updated_at: now(),
  });
  // Confirmed offers become verified business memory so QC and future campaigns can rely on them.
  if (brief.offer) insert("business_memory", { id: uid("mem_"), business_id: business.id, kind: "offer", key: brief.title, value: [brief.offer, brief.offer_terms].filter(Boolean).join(" — "), verified: true, source: "campaign", created_at: now() });
  audit("user", "campaign.create", user.id, id, { deliverables: brief.deliverables });
  track(business.id, "campaign.created", { id });
  return { id };
});
