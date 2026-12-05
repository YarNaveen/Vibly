import { env } from "../config";

/**
 * Google Gemini API (generativelanguage.googleapis.com) with the business's own key.
 * - Writing: generateContent with a JSON schema (responseMimeType + responseJsonSchema).
 * - Images: Nano Banana models via generateContent with responseModalities IMAGE.
 * - Voice: Gemini TTS via generateContent with responseModalities AUDIO.
 * - Video: Gemini Omni Flash via the Interactions API (Veo's successor in the Gemini API).
 * Model ids come from env (GEMINI_*_MODEL) so they can be updated without code changes.
 */
type Part = { text?: string; thought?: boolean; inlineData?: { mimeType?: string; data?: string }; inline_data?: { mime_type?: string; data?: string } };
type GenResponse = {
  candidates?: { content?: { parts?: Part[] }; finishReason?: string }[];
  promptFeedback?: { blockReason?: string };
  usageMetadata?: { promptTokenCount?: number; candidatesTokenCount?: number };
  error?: { message?: string; status?: string; code?: number };
};

async function post<T>(path: string, body: unknown, extraHeaders: Record<string, string> = {}): Promise<T> {
  if (!env.geminiKey) throw new Error("Add GEMINI_API_KEY to web/.env.local to use Google Gemini.");
  const res = await fetch(`${env.geminiBase}/v1beta/${path}`, {
    method: "POST",
    headers: { "x-goog-api-key": env.geminiKey, "Content-Type": "application/json", ...extraHeaders },
    body: JSON.stringify(body),
  });
  const json = (await res.json().catch(() => null)) as (T & { error?: { message?: string; status?: string } }) | null;
  if (!res.ok || !json || json.error) {
    const msg = json?.error?.message || `HTTP ${res.status}`;
    const hint = res.status === 429 ? " (Gemini rate limit or free-tier quota reached; try again shortly)" : res.status === 403 ? " (check that the key is valid and the model is enabled on your plan)" : "";
    throw new Error(`Google Gemini: ${msg}${hint}`);
  }
  return json;
}

const generate = (model: string, body: unknown) => post<GenResponse>(`models/${encodeURIComponent(model)}:generateContent`, body);

function partsOf(r: GenResponse): Part[] {
  if (r.promptFeedback?.blockReason) throw new Error(`Google Gemini blocked this request (${r.promptFeedback.blockReason}). Please rephrase it.`);
  const c = r.candidates?.[0];
  if (!c?.content?.parts?.length) throw new Error(`Google Gemini returned nothing${c?.finishReason ? ` (${c.finishReason})` : ""}. Please rephrase and try again.`);
  return c.content.parts;
}

/** Last inline file (image/audio) in the reply, skipping the model's draft "thought" images. */
function lastInline(parts: Part[]) {
  for (let i = parts.length - 1; i >= 0; i--) {
    const p = parts[i];
    if (p.thought) continue;
    const d = p.inlineData?.data || p.inline_data?.data;
    if (d) return { data: Buffer.from(d, "base64"), mime: p.inlineData?.mimeType || p.inline_data?.mime_type || "application/octet-stream" };
  }
  return null;
}

/* --------------------------------- Writing -------------------------------- */

export async function geminiStructured<T>(opts: {
  model: string; system: string; messages: { role: "user" | "assistant"; content: string }[]; schema: Record<string, unknown>; maxTokens?: number;
}): Promise<{ data: T; usage: { input: number; output: number } }> {
  const r = await generate(opts.model, {
    systemInstruction: { parts: [{ text: opts.system }] },
    contents: opts.messages.map((m) => ({ role: m.role === "assistant" ? "model" : "user", parts: [{ text: m.content }] })),
    generationConfig: { responseMimeType: "application/json", responseJsonSchema: opts.schema, maxOutputTokens: opts.maxTokens ?? 16000 },
  });
  const text = partsOf(r).filter((p) => !p.thought && p.text).map((p) => p.text).join("");
  return {
    data: parseJsonLoose<T>(text),
    usage: { input: r.usageMetadata?.promptTokenCount ?? 0, output: r.usageMetadata?.candidatesTokenCount ?? 0 },
  };
}

/** Parse model JSON, tolerating ```json fences or text around the object. */
export function parseJsonLoose<T>(text: string): T {
  const t = text.trim().replace(/^```(?:json)?\s*/i, "").replace(/```\s*$/, "");
  try {
    return JSON.parse(t) as T;
  } catch {
    const a = t.indexOf("{"), b = t.lastIndexOf("}");
    if (a >= 0 && b > a) return JSON.parse(t.slice(a, b + 1)) as T;
    throw new Error("The AI reply was not valid JSON. Please try again.");
  }
}

/* --------------------------------- Images --------------------------------- */

const IMAGE_ASPECTS = ["1:1", "2:3", "3:2", "3:4", "4:3", "4:5", "5:4", "9:16", "16:9", "21:9"];

export async function geminiImage(opts: { model: string; prompt: string; aspect: string; size?: "1K" | "2K" | "4K"; refs?: { data: Buffer; mime: string }[] }) {
  const r = await generate(opts.model, {
    contents: [{ parts: [{ text: opts.prompt }, ...(opts.refs || []).slice(0, 14).map((f) => ({ inline_data: { mime_type: f.mime, data: f.data.toString("base64") } }))] }],
    generationConfig: {
      responseModalities: ["TEXT", "IMAGE"],
      imageConfig: { aspectRatio: IMAGE_ASPECTS.includes(opts.aspect) ? opts.aspect : "1:1", imageSize: opts.size || "1K" },
    },
  });
  const img = lastInline(partsOf(r));
  if (!img) throw new Error("Google Gemini did not return an image. Try describing the scene differently.");
  return img;
}

/* ---------------------------------- Voice --------------------------------- */

export async function geminiSpeech(opts: { model: string; text: string; voice: string }) {
  const r = await generate(opts.model, {
    contents: [{ parts: [{ text: `Read this advertisement in a warm, clear, persuasive voice:\n${opts.text}` }] }],
    generationConfig: { responseModalities: ["AUDIO"], speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: opts.voice || "Kore" } } } },
  });
  const a = lastInline(partsOf(r));
  if (!a) throw new Error("Google Gemini did not return audio.");
  // Newer models return a complete WAV file; older ones return raw 24 kHz 16-bit mono PCM.
  const isWav = a.data.subarray(0, 4).toString("ascii") === "RIFF";
  return { data: isWav ? a.data : pcmToWav(a.data, 24000), mime: "audio/wav" };
}

function pcmToWav(pcm: Buffer, rate: number) {
  const h = Buffer.alloc(44);
  h.write("RIFF", 0); h.writeUInt32LE(36 + pcm.length, 4); h.write("WAVE", 8); h.write("fmt ", 12);
  h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(1, 22); h.writeUInt32LE(rate, 24);
  h.writeUInt32LE(rate * 2, 28); h.writeUInt16LE(2, 32); h.writeUInt16LE(16, 34); h.write("data", 36); h.writeUInt32LE(pcm.length, 40);
  return Buffer.concat([h, pcm]);
}

/* ---------------------------------- Video --------------------------------- */

type Interaction = {
  steps?: { type?: string; content?: { type?: string; data?: string; uri?: string; mime_type?: string }[] }[];
  outputs?: { type?: string; data?: string; uri?: string; mime_type?: string }[];
};

/** Text or photo to video with Gemini Omni Flash. Can take a few minutes; run it in the background. */
export async function geminiVideo(opts: { model: string; prompt: string; aspect: string; seconds: number; image?: { data: Buffer; mime: string } }) {
  const r = await post<Interaction>("interactions", {
    model: opts.model,
    input: [{ type: "text", text: opts.prompt }, ...(opts.image ? [{ type: "image", mime_type: opts.image.mime, data: opts.image.data.toString("base64") }] : [])],
    response_format: { type: "video", aspect_ratio: opts.aspect === "16:9" ? "16:9" : "9:16", resolution: "720p", duration: `${Math.max(3, Math.min(15, Math.round(opts.seconds || 8)))}s` },
  }, { "Api-Revision": "2026-05-20" });
  const items = [...(r.steps || []).filter((s) => s.type === "model_output").flatMap((s) => s.content || []), ...(r.outputs || [])];
  const v = items.find((c) => c.type === "video" && (c.data || c.uri));
  if (!v) throw new Error("Google Gemini did not return a video. Try a simpler scene description.");
  if (v.data) return { data: Buffer.from(v.data, "base64"), mime: v.mime_type || "video/mp4" };
  // Large videos come back as a file URI that needs the key to download.
  const url = v.uri!.includes("?") ? `${v.uri}&alt=media` : `${v.uri}${v.uri!.includes(":download") ? "" : ":download"}?alt=media`;
  const res = await fetch(url, { headers: { "x-goog-api-key": env.geminiKey } });
  if (!res.ok) throw new Error(`Could not download the Gemini video (HTTP ${res.status})`);
  return { data: Buffer.from(await res.arrayBuffer()), mime: res.headers.get("content-type") || "video/mp4" };
}
