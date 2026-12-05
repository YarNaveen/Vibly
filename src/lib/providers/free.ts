import { env } from "../config";
import { parseJsonLoose } from "./gemini";

/**
 * Free and free-tier AI providers.
 * - Pollinations: free image models (FLUX Schnell, Z-Image) with no key. With POLLINATIONS_API_KEY
 *   the authenticated gateway is used instead (higher limits).
 * - Groq and OpenRouter: OpenAI-compatible chat with JSON-schema output, free tiers with a free key.
 */

const SIZES: Record<string, [number, number]> = {
  "1:1": [1024, 1024], "4:5": [896, 1120], "3:4": [864, 1152], "4:3": [1152, 864], "9:16": [768, 1344], "16:9": [1344, 768], "2:3": [832, 1248], "3:2": [1248, 832],
};

export async function pollinationsImage(opts: { prompt: string; aspect: string; model: "flux" | "zimage" }) {
  const [width, height] = SIZES[opts.aspect] || SIZES["1:1"];
  const prompt = encodeURIComponent(opts.prompt.slice(0, 900));
  const q = new URLSearchParams({ width: String(width), height: String(height), model: opts.model, seed: String(Math.floor(Math.random() * 1e9)), nologo: "true" });
  const url = env.pollinationsKey ? `https://gen.pollinations.ai/image/${prompt}?${q}` : `https://image.pollinations.ai/prompt/${prompt}?${q}`;
  // Keyless use is limited (about 1 image per 45 s per IP) and sometimes busy: wait as the service asks and retry.
  let last = "";
  for (let attempt = 0; attempt < 4; attempt++) {
    const res = await fetch(url, { headers: env.pollinationsKey ? { Authorization: `Bearer ${env.pollinationsKey}` } : {}, signal: AbortSignal.timeout(120_000) });
    const mime = res.headers.get("content-type") || "";
    if (res.ok && mime.startsWith("image/")) return { data: Buffer.from(await res.arrayBuffer()), mime: mime.split(";")[0] };
    const body = (await res.json().catch(() => null)) as { error?: { message?: string } } | null;
    last = body?.error?.message || `HTTP ${res.status}`;
    if (![402, 429, 503].includes(res.status)) break;
    const wait = Number(/retry after (\d+)\s*s/i.exec(last)?.[1] || 15);
    await new Promise((r) => setTimeout(r, Math.min(65, wait + 2) * 1000));
  }
  throw new Error(`Free image model is busy right now (${last.replace(/\s+/g, " ").slice(0, 160)}). Try again in a minute, pick another model, or add POLLINATIONS_API_KEY for higher limits.`);
}

type ChatTurn = { role: "user" | "assistant"; content: string };

/** OpenAI-compatible structured chat for Groq and OpenRouter. */
export async function openaiCompatStructured<T>(opts: {
  provider: "groq" | "openrouter"; system: string; messages: ChatTurn[]; schema: Record<string, unknown>; maxTokens?: number;
}): Promise<{ data: T; usage: { input: number; output: number } }> {
  const groq = opts.provider === "groq";
  const key = groq ? env.groqKey : env.openrouterKey;
  if (!key) throw new Error(`Add ${groq ? "GROQ_API_KEY" : "OPENROUTER_API_KEY"} to web/.env.local to use this model.`);
  const res = await fetch(groq ? "https://api.groq.com/openai/v1/chat/completions" : "https://openrouter.ai/api/v1/chat/completions", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json", ...(groq ? {} : { "X-Title": "NFC Marketing Mitra" }) },
    body: JSON.stringify({
      model: groq ? env.groqModel : env.openrouterModel,
      max_tokens: Math.min(opts.maxTokens ?? 8000, 8000),
      messages: [{ role: "system", content: `${opts.system}\n\nReply with a single JSON object that matches the requested schema.` }, ...opts.messages],
      response_format: { type: "json_schema", json_schema: { name: "reply", strict: false, schema: opts.schema } },
      ...(groq ? {} : { provider: { require_parameters: true } }),
    }),
    signal: AbortSignal.timeout(120_000),
  });
  const json = (await res.json().catch(() => null)) as { choices?: { message?: { content?: string } }[]; usage?: { prompt_tokens?: number; completion_tokens?: number }; error?: { message?: string } } | null;
  if (!res.ok || !json?.choices?.[0]?.message?.content) {
    const msg = json?.error?.message || `HTTP ${res.status}`;
    throw new Error(`${groq ? "Groq" : "OpenRouter"}: ${msg}${res.status === 429 ? " (free-tier limit reached; try again shortly)" : ""}`);
  }
  return {
    data: parseJsonLoose<T>(json.choices[0].message.content),
    usage: { input: json.usage?.prompt_tokens ?? 0, output: json.usage?.completion_tokens ?? 0 },
  };
}

/**
 * Free general chat (Pollinations, no key needed): used for open questions when no paid writing
 * model is configured, so the assistant can answer anything like a normal AI chat.
 */
export async function freeChat(system: string, messages: ChatTurn[]): Promise<string> {
  const url = env.pollinationsKey ? "https://gen.pollinations.ai/v1/chat/completions" : "https://text.pollinations.ai/openai";
  // Keyless use allows about one reply every 45 s per IP: wait out the limit and try again.
  for (let attempt = 0; ; attempt++) {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json", ...(env.pollinationsKey ? { Authorization: `Bearer ${env.pollinationsKey}` } : {}) },
      body: JSON.stringify({ model: "openai", messages: [{ role: "system", content: system }, ...messages.slice(-16)] }),
      signal: AbortSignal.timeout(90_000),
    });
    const json = (await res.json().catch(() => null)) as { choices?: { message?: { content?: string } }[]; error?: { message?: string } } | null;
    const text = json?.choices?.[0]?.message?.content?.trim();
    if (res.ok && text) return text;
    if ([402, 429, 503].includes(res.status) && attempt < 2) {
      const wait = Number(/Retry after (\d+)\s*s/i.exec(json?.error?.message || "")?.[1] || 20);
      await new Promise((r) => setTimeout(r, Math.min(50, wait + 1) * 1000));
      continue;
    }
    throw new Error(json?.error?.message || `Free AI chat failed (HTTP ${res.status})`);
  }
}
