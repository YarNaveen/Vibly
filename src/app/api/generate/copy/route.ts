import { authed, body, str } from "@/lib/api";
import { charge } from "@/lib/billing";
import { writePosterCopy, qualityCheck } from "@/lib/agents";
import { llmCostUsd } from "@/lib/providers/llm";
import { track } from "@/lib/db";
import { verifiedFacts } from "@/lib/verified";

export const POST = authed(async ({ business, user, req }) => {
  const b = await body(req);
  const offer = str(b.offer, 300);
  const input = { goal: str(b.goal, 500), offer, product: str(b.product, 300), style: str(b.style, 300), language: str(b.language, 60), count: Math.max(1, Math.min(4, Number(b.count) || 3)) };
  charge(user.id, "copy", null);
  const r = await writePosterCopy(business, input);
  if (r.usage) track(business.id, "llm.usage", { agent: "copywriter", cost_usd: llmCostUsd(r.usage) });
  const facts = verifiedFacts(business.id, [offer, str(b.offer_terms, 500)]);
  const variants = r.variants.map((v) => ({ ...v, qc: qualityCheck(business, [v.headline, v.subheadline, v.offer, v.cta, v.caption], facts) }));
  return { variants };
});
