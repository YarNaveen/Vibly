import Anthropic from "@anthropic-ai/sdk";
import { env } from "../config";
import { pickEngine } from "../engine-context";
import { geminiStructured } from "./gemini";
import { openaiCompatStructured } from "./free";

/**
 * LLM access for every agent, with JSON-schema structured outputs so replies are machine-readable.
 * The writing engine is the business's choice (Claude, Gemini, Groq or OpenRouter free models; see
 * lib/engines.ts). Claude uses the official SDK with server-side refusal fallback. When no writing
 * engine is configured, callers fall back to their demo logic.
 */
let client: Anthropic | null = null;
function anthropic() {
  if (!client) client = new Anthropic();
  return client;
}

export const llmAvailable = () => pickEngine("text").provider !== "demo";

/** Name of the writing engine in use, e.g. for "Written by …" labels. */
export const llmName = () => pickEngine("text").name;

export type ChatTurn = { role: "user" | "assistant"; content: string };

export async function structured<T>(opts: {
  system: string;
  messages: ChatTurn[];
  schema: Record<string, unknown>;
  effort?: "low" | "medium" | "high";
  maxTokens?: number;
}): Promise<{ data: T; usage: { input: number; output: number } }> {
  const engine = pickEngine("text");
  if (engine.provider === "gemini") return geminiStructured<T>({ ...opts, model: engine.id === "gemini-pro" ? env.geminiProModel : env.geminiTextModel });
  if (engine.provider === "groq" || engine.provider === "openrouter") return openaiCompatStructured<T>({ ...opts, provider: engine.provider });
  if (engine.provider !== "claude") throw new Error("No AI writing engine is configured.");
  const response = await anthropic().beta.messages.create({
    model: env.anthropicModel,
    max_tokens: opts.maxTokens ?? 16000,
    betas: ["server-side-fallback-2026-07-01"],
    fallbacks: "default",
    system: [{ type: "text", text: opts.system, cache_control: { type: "ephemeral" } }],
    messages: opts.messages.map((m) => ({ role: m.role, content: m.content })),
    output_config: { effort: opts.effort ?? "medium", format: { type: "json_schema", schema: opts.schema } },
  });
  if (response.stop_reason === "refusal") {
    throw new Error("The AI declined this request. Please rephrase it.");
  }
  if (response.stop_reason === "max_tokens") {
    throw new Error("The AI response was too long. Please try a shorter request.");
  }
  let text = "";
  for (const block of response.content) if (block.type === "text") text += block.text;
  return {
    data: JSON.parse(text) as T,
    usage: { input: response.usage.input_tokens, output: response.usage.output_tokens },
  };
}

/** Approximate USD cost of a Claude call for margin tracking (Opus 5.5 list price). */
export function llmCostUsd(usage: { input: number; output: number }) {
  if (pickEngine("text").provider !== "claude") return pickEngine("text").free ? 0 : (usage.input * 0.5 + usage.output * 3) / 1_000_000;
  return (usage.input * 4 + usage.output * 20) / 1_000_000;
}
