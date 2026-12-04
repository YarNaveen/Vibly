import { authed, body, str } from "@/lib/api";
import { charge } from "@/lib/billing";
import { writeStoryboard, qualityCheck } from "@/lib/agents";
import { llmCostUsd } from "@/lib/providers/llm";
import { track } from "@/lib/db";
import { verifiedFacts } from "@/lib/verified";

export const POST = authed(async ({ business, user, req }) => {
  const b = await body(req);
  const offer = str(b.offer, 300);
  charge(user.id, "script", null);
  const sb = await writeStoryboard(business, {
    goal: str(b.goal, 500), offer, product: str(b.product, 300), style: str(b.style, 300),
    duration: Math.max(6, Math.min(60, Number(b.duration) || 20)), language: str(b.language, 60), photoCount: Number(b.photoCount) || 0,
  });
  if (sb.usage) track(business.id, "llm.usage", { agent: "scriptwriter", cost_usd: llmCostUsd(sb.usage) });
  const qc = qualityCheck(business, sb.scenes.flatMap((s) => [s.text, s.subtext, s.voiceover]), verifiedFacts(business.id, [offer]));
  return { storyboard: { ...sb, usage: undefined }, qc };
});
