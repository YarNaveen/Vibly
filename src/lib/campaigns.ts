import { get, parseJson } from "./db";
import { HttpError } from "./api";
import { ACTION_COSTS } from "./billing";
import { emptyBrief, type Brief, type Deliverable } from "./agents";

export type Campaign = {
  id: string; business_id: string; title: string; goal: string; occasion: string; brief: string; status: string; revisions_used: number;
  revisions_allowed: number; estimated_credits: number; conversation_id: string | null; created_at: string; updated_at: string;
};
export const CAMPAIGN_STATUSES = ["draft", "confirmed", "in_production", "review", "approved", "delivered", "archived"];

export function normalizeBrief(input: unknown): Brief {
  const b = { ...emptyBrief(), ...(typeof input === "object" && input ? (input as Partial<Brief>) : {}) };
  const s = (v: unknown, n = 500) => (typeof v === "string" ? v.slice(0, n) : "");
  const deliverables: Deliverable[] = (Array.isArray(b.deliverables) ? b.deliverables : [])
    .filter((d) => d && ["poster", "story", "video", "caption"].includes(d.type))
    .slice(0, 12)
    .map((d) => ({ type: d.type, count: Math.max(1, Math.min(12, Number(d.count) || 1)), format: ["1:1", "4:5", "9:16", "16:9"].includes(d.format) ? d.format : d.type === "story" || d.type === "video" ? "9:16" : "4:5", duration: d.type === "video" ? Math.max(6, Math.min(60, Number(d.duration) || 20)) : 0 }));
  return {
    title: s(b.title, 120), goal: s(b.goal), occasion: s(b.occasion, 120), products: s(b.products), offer: s(b.offer, 300), offer_terms: s(b.offer_terms, 500),
    price: s(b.price, 120), audience: s(b.audience), language: s(b.language, 60), style: s(b.style, 200),
    platforms: Array.isArray(b.platforms) ? b.platforms.filter((x) => typeof x === "string").slice(0, 8) : [], deliverables, notes: s(b.notes, 1000),
  };
}

/** Credit estimate shown to the owner before confirming. Assumes 2 AI motion clips per video. */
export function estimateCredits(brief: Brief): number {
  let c = ACTION_COSTS.strategy.credits;
  for (const d of brief.deliverables) {
    if (d.type === "poster" || d.type === "story") c += d.count * (ACTION_COSTS.copy.credits + ACTION_COSTS.image.credits);
    if (d.type === "video") c += d.count * (ACTION_COSTS.script.credits + 2 * ACTION_COSTS.video_clip.credits + ACTION_COSTS.tts.credits);
    if (d.type === "caption") c += ACTION_COSTS.copy.credits;
  }
  return c;
}

export function loadCampaign(id: string, businessId: string): Campaign {
  const c = get<Campaign>("SELECT * FROM campaigns WHERE id = ? AND business_id = ?", id, businessId);
  if (!c) throw new HttpError(404, "Campaign not found");
  return c;
}
export const campaignView = (c: Campaign) => ({ ...c, brief: parseJson<Brief>(c.brief, emptyBrief()) });
