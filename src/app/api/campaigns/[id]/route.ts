import { authed, body, param, str, HttpError } from "@/lib/api";
import { all, now, update, audit } from "@/lib/db";
import { loadCampaign, campaignView, normalizeBrief, estimateCredits, CAMPAIGN_STATUSES } from "@/lib/campaigns";
import { assetView, type Asset } from "@/lib/storage";
import { jobView, type Job } from "@/lib/jobs";

export const GET = authed(({ business, params }) => {
  const c = loadCampaign(param(params, "id"), business.id);
  return {
    campaign: campaignView(c),
    assets: all<Asset>("SELECT * FROM assets WHERE campaign_id = ? AND business_id = ? ORDER BY created_at DESC", c.id, business.id).map(assetView),
    jobs: all<Job>("SELECT * FROM generation_jobs WHERE campaign_id = ? AND business_id = ? ORDER BY created_at DESC LIMIT 50", c.id, business.id).map(jobView),
    approvals: all("SELECT * FROM approvals WHERE campaign_id = ? ORDER BY created_at DESC", c.id),
    posts: all("SELECT * FROM scheduled_posts WHERE campaign_id = ? AND business_id = ? ORDER BY scheduled_at", c.id, business.id),
  };
});

export const PATCH = authed(async ({ business, params, req, user }) => {
  const c = loadCampaign(param(params, "id"), business.id);
  const b = await body(req);
  const patch: Record<string, unknown> = { updated_at: now() };
  if (typeof b.title === "string") patch.title = str(b.title, 120);
  if (typeof b.status === "string") {
    if (!CAMPAIGN_STATUSES.includes(b.status)) throw new HttpError(400, "Invalid status");
    patch.status = b.status;
  }
  if (b.brief) {
    const brief = normalizeBrief(b.brief);
    patch.brief = brief;
    patch.estimated_credits = estimateCredits(brief);
  }
  update("campaigns", c.id, patch, { column: "business_id", value: business.id });
  audit("user", "campaign.update", user.id, c.id, Object.keys(patch));
  return { campaign: campaignView(loadCampaign(c.id, business.id)) };
});
