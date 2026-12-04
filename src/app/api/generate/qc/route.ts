import { authed, body } from "@/lib/api";
import { qualityCheck } from "@/lib/agents";
import { verifiedFacts } from "@/lib/verified";

export const POST = authed(async ({ business, req }) => {
  const b = await body(req);
  const texts = Array.isArray(b.texts) ? b.texts.filter((t): t is string => typeof t === "string") : [];
  const extra = Array.isArray(b.verified) ? b.verified.filter((t): t is string => typeof t === "string") : [];
  return qualityCheck(business, texts, verifiedFacts(business.id, extra));
});
