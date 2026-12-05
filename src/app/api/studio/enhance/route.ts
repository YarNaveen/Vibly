import { authed, body, str, HttpError } from "@/lib/api";
import { llmAvailable, structured, llmCostUsd } from "@/lib/providers/llm";
import { track } from "@/lib/db";

const SCHEMA = {
  type: "object", additionalProperties: false, required: ["prompt"],
  properties: { prompt: { type: "string" } },
};

/** Turn a short idea into a detailed, model-ready prompt (subject, action, camera, light, mood). */
export const POST = authed(async ({ business, req }) => {
  const b = await body(req);
  const idea = str(b.prompt, 2000);
  const kind = b.kind === "image" ? "image" : "video";
  if (!idea.trim()) throw new HttpError(400, "Write a short idea first");
  if (!llmAvailable()) {
    const extra = kind === "video"
      ? "Cinematic commercial shot, smooth camera movement, shallow depth of field, rich natural colour, high detail, professional lighting, no text or watermarks."
      : "Professional commercial photograph, high detail, balanced composition, soft natural lighting, rich colour, no text or watermarks.";
    return { prompt: `${idea.trim().replace(/\.?$/, ".")} ${extra}`, demo: true };
  }
  const { data, usage } = await structured<{ prompt: string }>({
    system: `You write prompts for premium AI ${kind} generation models (Seedance, Veo, Kling, Nano Banana). Rewrite the user's idea into one vivid prompt of 60-110 words for a marketing ${kind}: subject and product details, ${kind === "video" ? "action and camera movement, pacing, " : "composition, "}setting, lighting, lens, colour grade and mood. Keep the product exactly as described: never invent brands, prices, offers or text overlays. Ask for no on-screen text or watermarks. Business context: ${business.name || "a local business"}${business.industry ? ` (${business.industry})` : ""}${business.location ? ` in ${business.location}` : ""}. Return only the prompt.`,
    messages: [{ role: "user", content: idea }],
    schema: SCHEMA, effort: "low", maxTokens: 1500,
  });
  track(business.id, "llm.usage", { agent: "prompt-enhancer", cost_usd: llmCostUsd(usage) });
  return { prompt: data.prompt };
});
