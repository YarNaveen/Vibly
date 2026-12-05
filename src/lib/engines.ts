/**
 * AI engine catalogue: every model the business can pick for writing, images, video and voice.
 * Shared by the server (routing) and the browser (pickers), so it holds no secrets and no
 * server-only imports. Which engines are actually usable depends on the keys in .env.local
 * (see /api/engines). Model ids can be overridden with the env variables named in `model`.
 */
export type EngineKind = "text" | "image" | "video" | "voice";
export type EngineProvider = "claude" | "gemini" | "groq" | "openrouter" | "pollinations" | "kie" | "demo";

export type Engine = {
  id: string;
  kind: EngineKind;
  provider: EngineProvider;
  name: string;
  maker: string;
  blurb: string;
  /** No app credits are charged (free model or free tier). */
  free: boolean;
  /** Env variable that must be set for this engine to work (none = always available). */
  needs?: string;
  badge?: string;
};

export const ENGINES: Engine[] = [
  /* ------------------------------ Writing ------------------------------ */
  { id: "claude", kind: "text", provider: "claude", name: "Claude Opus 5.5", maker: "Anthropic", badge: "Best", free: false, needs: "ANTHROPIC_API_KEY", blurb: "Most careful strategist and copywriter. Best for campaigns, offers and Indian languages." },
  { id: "gemini-flash", kind: "text", provider: "gemini", name: "Gemini Flash", maker: "Google", badge: "Free tier", free: true, needs: "GEMINI_API_KEY", blurb: "Fast, capable writing with your Google Gemini key. Free tier available." },
  { id: "gemini-pro", kind: "text", provider: "gemini", name: "Gemini Pro", maker: "Google", free: false, needs: "GEMINI_API_KEY", blurb: "Google's strongest reasoning model for detailed plans (paid Gemini tier)." },
  { id: "groq", kind: "text", provider: "groq", name: "GPT-OSS 120B on Groq", maker: "OpenAI · Groq", badge: "Free", free: true, needs: "GROQ_API_KEY", blurb: "Open model on Groq's very fast free tier. Good for quick drafts." },
  { id: "openrouter-free", kind: "text", provider: "openrouter", name: "OpenRouter free models", maker: "OpenRouter", badge: "Free", free: true, needs: "OPENROUTER_API_KEY", blurb: "Routes to the best free model available on OpenRouter right now." },
  { id: "demo-text", kind: "text", provider: "demo", name: "Free AI (no key)", maker: "Pollinations + built-in planner", badge: "Free", free: true, blurb: "Free AI chat for any question, with the built-in campaign planner. No key needed." },

  /* ------------------------------ Images ------------------------------- */
  { id: "kie-image", kind: "image", provider: "kie", name: "Z-Image (kie.ai)", maker: "kie.ai", free: false, needs: "KIE_API_KEY", blurb: "Low-cost, high-quality backgrounds and scenes." },
  { id: "gemini-image", kind: "image", provider: "gemini", name: "Nano Banana 2.1", maker: "Google Gemini", badge: "Popular", free: false, needs: "GEMINI_API_KEY", blurb: "Gemini's image model: photoreal scenes and clean product shots with your Gemini key." },
  { id: "gemini-image-pro", kind: "image", provider: "gemini", name: "Nano Banana Pro", maker: "Google Gemini", badge: "Best", free: false, needs: "GEMINI_API_KEY", blurb: "Gemini's highest-quality images, sharp detail and lighting, up to 2K." },
  { id: "free-flux", kind: "image", provider: "pollinations", name: "FLUX Schnell", maker: "Black Forest Labs · Pollinations", badge: "Free", free: true, blurb: "Free image model, no key needed. Good for drafts and backgrounds." },
  { id: "free-zimage", kind: "image", provider: "pollinations", name: "Z-Image Turbo", maker: "Pollinations", badge: "Free", free: true, blurb: "Free, fast photoreal images, no key needed." },
  { id: "demo-image", kind: "image", provider: "demo", name: "Demo artwork", maker: "NFC Marketing Mitra", free: true, blurb: "Instant gradient artwork for testing layouts offline." },

  /* ------------------------------- Video ------------------------------- */
  { id: "kie-video", kind: "video", provider: "kie", name: "Kling / Grok Imagine (kie.ai)", maker: "kie.ai", free: false, needs: "KIE_API_KEY", blurb: "Animates your product photo, or creates a clip from text." },
  { id: "gemini-video", kind: "video", provider: "gemini", name: "Gemini Omni Flash", maker: "Google Gemini", badge: "New", free: false, needs: "GEMINI_API_KEY", blurb: "Google's video model (successor to Veo): text or photo to an 8-second clip with your Gemini key." },
  { id: "demo-video", kind: "video", provider: "demo", name: "Motion graphics", maker: "NFC Marketing Mitra", badge: "Free", free: true, blurb: "Smooth zoom and pan animation of your photos. Free, no AI key." },

  /* ------------------------------- Voice ------------------------------- */
  { id: "kie-voice", kind: "voice", provider: "kie", name: "ElevenLabs (kie.ai)", maker: "ElevenLabs", badge: "Studio", free: false, needs: "KIE_API_KEY", blurb: "Studio-quality human voices." },
  { id: "gemini-voice", kind: "voice", provider: "gemini", name: "Gemini voices", maker: "Google Gemini", badge: "Free tier", free: true, needs: "GEMINI_API_KEY", blurb: "Natural expressive voices from Gemini TTS. Free tier available." },
  { id: "browser-voice", kind: "voice", provider: "demo", name: "Browser voice", maker: "Your browser", badge: "Free", free: true, blurb: "Instant preview using your device's built-in voice." },
];

/** Preferred order when the business has not picked an engine. */
export const DEFAULT_ORDER: Record<EngineKind, string[]> = {
  text: ["claude", "gemini-flash", "groq", "openrouter-free", "demo-text"],
  image: ["kie-image", "gemini-image", "free-flux", "demo-image"],
  video: ["kie-video", "gemini-video", "demo-video"],
  voice: ["kie-voice", "gemini-voice", "browser-voice"],
};

/** Voices offered by each voice engine (id is what the provider expects). */
export const VOICES: Record<string, { id: string; name: string; desc: string }[]> = {
  "kie-voice": [
    { id: "EXAVITQu4vr4xnSDxMaL", name: "Sarah", desc: "Warm female · friendly ads" },
    { id: "pNInz6obpgDQGcFmaJgB", name: "Adam", desc: "Deep male · bold offers" },
    { id: "JBFqnCBsd6RMkjVDRZzb", name: "George", desc: "Mature narrator · premium brands" },
  ],
  "gemini-voice": [
    { id: "Kore", name: "Kore", desc: "Firm, confident · offers" },
    { id: "Aoede", name: "Aoede", desc: "Bright, breezy · lifestyle" },
    { id: "Puck", name: "Puck", desc: "Upbeat, playful · food & fun" },
    { id: "Charon", name: "Charon", desc: "Deep, informative · premium" },
    { id: "Leda", name: "Leda", desc: "Youthful, warm · fashion" },
    { id: "Orus", name: "Orus", desc: "Steady male · real estate" },
  ],
  "browser-voice": [{ id: "browser", name: "Device voice", desc: "Uses your browser's built-in voice" }],
};

export const engineById = (id: string | null | undefined) => ENGINES.find((e) => e.id === id);
export const enginesOf = (kind: EngineKind) => ENGINES.filter((e) => e.kind === kind);

/** Header the browser uses to send the business's engine choices with every request. */
export const ENGINE_HEADER = "x-ai-engines";
