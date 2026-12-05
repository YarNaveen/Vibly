/**
 * In-browser stand-in for the API, used only by the static web preview (GitHub Pages), where no
 * server runs. Answers come from fixtures.json (recorded from a real server with a demo account);
 * images are made live with the free Pollinations model; new items are kept in this browser.
 * Loaded only when NEXT_PUBLIC_STATIC_DEMO=1, so the real app never ships this code.
 */
import fixtures from "./fixtures.json";
import { ENGINES } from "@/lib/engines";

type Opts = { method?: string; body?: unknown; form?: FormData };
type Asset = Record<string, unknown> & { id: string; kind: string; url: string; created_at: string };
type Job = Record<string, unknown> & { id: string };
type State = { assets: Asset[]; jobs: Record<string, Job>; credits: number; chats: number };

const F = fixtures as unknown as { get: Record<string, unknown>; post: Record<string, unknown> };
const KEY = "demo:state";
const now = () => new Date().toISOString();
const uid = (p: string) => p + Math.random().toString(36).slice(2, 12);
const clone = <T,>(v: T): T => JSON.parse(JSON.stringify(v));

function load(): State {
  try {
    const s = JSON.parse(localStorage.getItem(KEY) || "null") as State | null;
    if (s) return s;
  } catch { /* ignore */ }
  return { assets: [], jobs: {}, credits: 50, chats: 0 };
}
function save(s: State) {
  try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* storage full: keep in memory */ }
}

export class DemoError extends Error {
  constructor(public status: number, message: string) { super(message); }
}

const SIZES: Record<string, [number, number]> = { "1:1": [1024, 1024], "4:5": [896, 1120], "3:4": [864, 1152], "4:3": [1152, 864], "9:16": [768, 1344], "16:9": [1344, 768], "2:3": [832, 1248], "3:2": [1248, 832] };
function freeImageUrl(prompt: string, aspect: string, model = "flux") {
  const [w, h] = SIZES[aspect] || SIZES["1:1"];
  const q = new URLSearchParams({ width: String(w), height: String(h), model, seed: String(Math.floor(Math.random() * 1e9)), nologo: "true" });
  return `https://image.pollinations.ai/prompt/${encodeURIComponent(prompt.slice(0, 900))}?${q}`;
}

function job(s: State, type: string, input: Record<string, unknown>, extra: Partial<Job>): Job {
  const j: Job = { id: uid("job_"), type, provider: "pollinations", model: "flux", status: "succeeded", error: null, credits_charged: 0, cost_usd: 0, input, output: {}, asset: null, created_at: now(), ...extra };
  s.jobs[j.id] = j;
  return j;
}

function imageJob(s: State, type: string, b: Record<string, unknown>, title: string) {
  const prompt = String(b.prompt || "Premium product on a marble podium, soft studio light");
  const aspect = String(b.aspect || "1:1");
  const model = b.modelId === "free-zimage" ? "zimage" : "flux";
  const asset: Asset = { id: uid("ast_"), kind: "image", title, url: freeImageUrl(prompt, aspect, model), mime: "image/jpeg", width: null, height: null, duration: null, status: "ready", is_public: 0, campaign_id: (b.campaignId as string) || null, created_at: now(), meta: { prompt, demo: true } };
  s.assets.unshift(asset);
  const j = job(s, type, b, { output: { assetId: asset.id }, asset });
  save(s);
  return { job: j };
}

function assetsFor(s: State, query: string) {
  const kinds = new URLSearchParams(query).get("kind")?.split(",").filter(Boolean);
  const list = s.assets.filter((a) => !kinds || kinds.includes(a.kind));
  return { assets: list };
}

/** Messages that start the campaign planner (it answers from the recorded demo conversation). */
const CAMPAIGN_INTENT = /\b(campaign|promot\w*|poster|flyer|video ad|advert\w*|reel|my (business|shop|store|products?))\b/i;
const SYSTEM = "You are Mitra, the AI assistant inside NFC Marketing Mitra, a marketing app for small businesses in India. Answer any question helpfully and accurately, like ChatGPT or Claude: general knowledge, writing, coding, maths, translation, ideas. Use Markdown (short headings, lists, bold, tables, code blocks) when it helps. Be concise and friendly. If asked about marketing, give practical, specific advice.";
const histories = new Map<string, { role: string; content: string }[]>();

/** Free, keyless chat model (Pollinations, OpenAI-compatible) called straight from the browser. */
async function freeChat(convId: string, text: string): Promise<string | null> {
  const h = histories.get(convId) || [];
  h.push({ role: "user", content: text });
  // Keyless use allows about one reply every 45 s per visitor: wait out the limit and try again.
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const r = await fetch("https://text.pollinations.ai/openai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ model: "openai", messages: [{ role: "system", content: SYSTEM }, ...h.slice(-16)] }),
      });
      const j = (await r.json().catch(() => null)) as { choices?: { message?: { content?: string } }[]; error?: { message?: string } } | null;
      const reply = j?.choices?.[0]?.message?.content?.trim();
      if (r.ok && reply) {
        h.push({ role: "assistant", content: reply });
        histories.set(convId, h);
        return reply;
      }
      if (![402, 429, 503].includes(r.status)) break;
      const wait = Number(/Retry after (\d+)\s*s/i.exec(j?.error?.message || "")?.[1] || 20);
      await new Promise((res) => setTimeout(res, Math.min(50, wait + 1) * 1000));
    } catch {
      break;
    }
  }
  h.pop();
  return "Sorry, the free AI model is busy right now. Please send your message again in a minute.\n\n_In the full app, connect Claude or Gemini for instant, unlimited answers._";
}

export async function demoApi<T>(path: string, opts: Opts = {}): Promise<T> {
  const method = (opts.method || (opts.body || opts.form ? "POST" : "GET")).toUpperCase();
  const [p, query = ""] = path.split("?");
  const b = (opts.body || {}) as Record<string, unknown>;
  const s = load();
  await new Promise((r) => setTimeout(r, 120)); // feel like a network call
  const out = (v: unknown) => clone(v) as T;

  if (method === "GET") {
    if (p === "/api/auth/me") {
      const me = clone(F.get["/api/auth/me"]) as { user: { credits: number } };
      me.user.credits = s.credits;
      return me as T;
    }
    if (p === "/api/assets") return out(assetsFor(s, query));
    if (p.startsWith("/api/jobs/")) {
      const j = s.jobs[p.slice("/api/jobs/".length)];
      if (!j) throw new DemoError(404, "Job not found");
      return out({ job: j });
    }
    if (p === "/api/studio") {
      const st = clone(F.get["/api/studio"]) as { jobs: unknown[] };
      st.jobs = Object.values(s.jobs).filter((j) => j.type === "studio").reverse();
      return st as T;
    }
    if (p === "/api/engines") {
      // Names and descriptions come from the current catalogue, not the recording.
      const cat = clone(F.get["/api/engines"]) as { engines: { id: string }[] };
      cat.engines = cat.engines.map((e) => ({ ...e, ...(ENGINES.find((x) => x.id === e.id) || {}) }));
      return cat as T;
    }
    if (F.get[path] !== undefined) return out(F.get[path]);
    if (F.get[p] !== undefined) return out(F.get[p]);
    if (p.startsWith("/api/campaigns/")) return out(Object.entries(F.get).find(([k]) => k.startsWith("/api/campaigns/"))?.[1] ?? {});
    if (p.startsWith("/api/conversations/")) return out({ messages: [], attachments: [] });
    return out({});
  }

  // Mutations
  if (p === "/api/auth/login" || p === "/api/auth/signup") return out(F.get["/api/auth/me"]);
  if (p === "/api/generate/image") return out(imageJob(s, "image", b, String(b.title || "AI image")));
  if (p === "/api/studio") {
    const model = (F.get["/api/studio"] as { models: { id: string; kind: string; provider?: string; name: string }[] }).models.find((m) => m.id === b.modelId);
    if (model?.kind === "image" && model.provider === "pollinations") return out(imageJob(s, "studio", b, `${model.name} · ${String(b.prompt || "").slice(0, 50)}`));
    throw new DemoError(400, `${model?.name || "This model"} runs in the full app with its API key. In this web preview, pick a free model (FLUX Schnell or Z-Image Turbo) to generate real images.`);
  }
  if (p === "/api/generate/video") return out({ job: job(s, "video_" + (b.mode === "t2v" ? "t2v" : "i2v"), b, { provider: "demo", model: "motion-graphics", output: { motionFallback: true, imageAssetId: b.imageAssetId ?? null } }) });
  if (p === "/api/generate/tts") return out({ job: job(s, "tts", b, { provider: "demo", model: "browser-speech", output: { browserSpeech: true, text: b.text } }) });
  if (p === "/api/generate/copy") return out(F.post.copy);
  if (p === "/api/generate/storyboard") return out(F.post.storyboard);
  if (p === "/api/generate/qc") return out(F.post.qc);
  if (p === "/api/calendar/plan") return out(F.post.calendarPlan);
  if (p === "/api/campaigns" && method === "POST") return out(F.post.campaign);
  if (p === "/api/assistant/chat") {
    const text = String(b.message || "");
    const convId = typeof b.conversationId === "string" ? b.conversationId : uid("conv_");
    if (!CAMPAIGN_INTENT.test(text)) {
      const reply = await freeChat(convId, text);
      if (reply) return { conversationId: convId, message: { id: uid("msg_"), role: "assistant", content: reply, created_at: now(), meta: {} } } as T;
    }
    s.chats++;
    save(s);
    const r = clone((s.chats % 2 ? F.post.chat : F.post.chat2) as { conversationId: string; message: { id: string; created_at: string } });
    r.message.id = uid("msg_");
    r.message.created_at = now();
    if (typeof b.conversationId === "string") r.conversationId = b.conversationId;
    return r as T;
  }
  if (p === "/api/studio/enhance") return out({ prompt: `${String(b.prompt || "")}, cinematic lighting, rich detail, premium commercial look, sharp focus` });
  if (p === "/api/uploads" && opts.form) {
    const assets: Asset[] = [];
    for (const v of opts.form.values()) {
      if (!(v instanceof File)) continue;
      const kind = v.type.startsWith("video/") ? "video" : v.type.startsWith("audio/") ? "audio" : "image";
      const a: Asset = { id: uid("ast_"), kind, title: v.name, url: URL.createObjectURL(v), mime: v.type, width: null, height: null, duration: null, status: "ready", is_public: 0, campaign_id: null, created_at: now(), meta: { upload: true } };
      assets.push(a);
    }
    // Uploaded files live only for this visit (object URLs), so they are not saved.
    return out({ asset: assets[0] });
  }
  if (p === "/api/billing/checkout") throw new DemoError(400, "Payments are turned off in this web preview.");
  return out({ ok: true });
}
