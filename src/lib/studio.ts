/**
 * AI Studio model catalogue: premium video and image models served through kie.ai, Google Gemini
 * models on the business's own Gemini key, and free models (Pollinations) that need no key.
 * Model ids and input fields follow docs.kie.ai (Market API: POST /api/v1/jobs/createTask).
 * This file is shared by the server (to build provider requests) and the client (to render
 * the model picker), so it must stay free of server-only imports.
 */

export type StudioKind = "video" | "image" | "tool";
export type StudioMode = "text" | "image";
export type StudioOptions = {
  prompt: string; mode: StudioMode; aspect: string; duration: number; resolution: string; audio: boolean; imageUrls: string[]; negative?: string;
};
type Built = { model: string; input: Record<string, unknown> };

export type StudioModel = {
  id: string; kind: StudioKind; name: string; maker: string; badge?: string; blurb: string;
  /** Who runs it (default kie.ai). Gemini needs GEMINI_API_KEY; Pollinations is free with no key. */
  provider?: "kie" | "gemini" | "pollinations";
  modes: StudioMode[]; aspects: string[]; durations: number[]; resolutions: { value: string; label: string }[];
  /** true = user can toggle sound; "always" = model always generates audio; false = silent */
  audio: boolean | "always"; maxImages: number; promptMax: number;
  /** Credits charged to the customer (app credits, not kie.ai credits). */
  credits: (o: Pick<StudioOptions, "duration" | "resolution" | "audio">) => number;
};

type ModelDef = StudioModel & { build: (o: StudioOptions) => Built };

const R = (...v: string[]) => v.map((value) => ({ value, label: value }));
const perSec = (base: number, o: { duration: number }, ref: number) => Math.max(1, Math.round((base * o.duration) / ref));
const hi = (res: string) => ["1080p", "1080P", "2K", "4k", "4K", "pro", "high"].includes(res);

const MODELS: ModelDef[] = [
  /* ------------------------------- Video ------------------------------- */
  {
    id: "seedance-2", kind: "video", name: "Seedance 2.0", maker: "ByteDance", badge: "Cinematic",
    blurb: "Film-grade motion, multi-shot storytelling and native audio. Great for product ads.",
    modes: ["text", "image"], aspects: ["9:16", "16:9", "1:1", "4:3", "3:4", "21:9"], durations: [5, 8, 10, 15], resolutions: R("720p", "1080p", "480p"),
    audio: true, maxImages: 1, promptMax: 20000,
    credits: (o) => perSec(hi(o.resolution) ? 48 : 30, o, 5),
    build: (o) => ({
      model: "bytedance/seedance-2",
      input: { prompt: o.prompt, resolution: o.resolution, aspect_ratio: o.aspect, duration: o.duration, generate_audio: o.audio, ...(o.mode === "image" && o.imageUrls[0] ? { first_frame_url: o.imageUrls[0] } : {}) },
    }),
  },
  {
    id: "seedance-2-fast", kind: "video", name: "Seedance 2.0 Fast", maker: "ByteDance", badge: "Fast",
    blurb: "Quicker, cheaper Seedance for drafts and high-volume social clips.",
    modes: ["text", "image"], aspects: ["9:16", "16:9", "1:1", "4:3", "3:4", "21:9"], durations: [5, 8, 10, 15], resolutions: R("720p", "480p"),
    audio: true, maxImages: 1, promptMax: 20000,
    credits: (o) => perSec(20, o, 5),
    build: (o) => ({
      model: "bytedance/seedance-2-fast",
      input: { prompt: o.prompt, resolution: o.resolution, aspect_ratio: o.aspect, duration: o.duration, generate_audio: o.audio, ...(o.mode === "image" && o.imageUrls[0] ? { first_frame_url: o.imageUrls[0] } : {}) },
    }),
  },
  {
    id: "veo-3-1", kind: "video", name: "Veo 3.1", maker: "Google", badge: "Premium",
    blurb: "Top-tier realism with synced sound effects and dialogue. Best for hero ads.",
    modes: ["text", "image"], aspects: ["9:16", "16:9"], durations: [8, 6, 4], resolutions: R("1080p", "720p"),
    audio: "always", maxImages: 1, promptMax: 5000,
    credits: (o) => perSec(hi(o.resolution) ? 90 : 75, o, 8),
    build: (o) => ({
      model: "veo-3-1",
      input: {
        model: "veo3", prompt: o.prompt, aspect_ratio: o.aspect, resolution: o.resolution, duration: o.duration,
        ...(o.mode === "image" && o.imageUrls[0] ? { image_urls: [o.imageUrls[0]], generation_type: "FIRST_AND_LAST_FRAMES_2_VIDEO" } : { generation_type: "TEXT_2_VIDEO" }),
      },
    }),
  },
  {
    id: "veo-3-1-fast", kind: "video", name: "Veo 3.1 Fast", maker: "Google",
    blurb: "Veo quality with sound at a lower price and faster turnaround.",
    modes: ["text", "image"], aspects: ["9:16", "16:9"], durations: [8, 6, 4], resolutions: R("720p", "1080p"),
    audio: "always", maxImages: 1, promptMax: 5000,
    credits: (o) => perSec(hi(o.resolution) ? 45 : 36, o, 8),
    build: (o) => ({
      model: "veo-3-1",
      input: {
        model: "veo3_fast", prompt: o.prompt, aspect_ratio: o.aspect, resolution: o.resolution, duration: o.duration,
        ...(o.mode === "image" && o.imageUrls[0] ? { image_urls: [o.imageUrls[0]], generation_type: "FIRST_AND_LAST_FRAMES_2_VIDEO" } : { generation_type: "TEXT_2_VIDEO" }),
      },
    }),
  },
  {
    id: "kling-3", kind: "video", name: "Kling 3.0", maker: "Kuaishou", badge: "Pro",
    blurb: "Smooth, physically accurate motion. Excellent for people, fashion and food.",
    modes: ["text", "image"], aspects: ["9:16", "16:9", "1:1"], durations: [5, 10, 15], resolutions: [{ value: "pro", label: "Pro (1080p)" }, { value: "std", label: "Standard" }],
    audio: true, maxImages: 1, promptMax: 2500,
    credits: (o) => perSec((o.resolution === "pro" ? 40 : 26) * (o.audio ? 1.4 : 1), o, 5),
    build: (o) => ({
      model: "kling-3.0/video",
      input: {
        prompt: o.prompt, sound: o.audio, duration: String(o.duration), mode: o.resolution, multi_shots: false,
        ...(o.mode === "image" && o.imageUrls[0] ? { image_urls: [o.imageUrls[0]] } : { aspect_ratio: o.aspect }),
      },
    }),
  },
  {
    id: "kling-2-6", kind: "video", name: "Kling 2.6", maker: "Kuaishou",
    blurb: "Reliable all-rounder for everyday promos, with optional sound.",
    modes: ["text", "image"], aspects: ["9:16", "16:9", "1:1"], durations: [5, 10], resolutions: R("1080p"),
    audio: true, maxImages: 1, promptMax: 2500,
    credits: (o) => perSec(o.audio ? 36 : 22, o, 5),
    build: (o) =>
      o.mode === "image" && o.imageUrls[0]
        ? { model: "kling-2.6/image-to-video", input: { prompt: o.prompt, image_urls: [o.imageUrls[0]], sound: o.audio, duration: String(o.duration) } }
        : { model: "kling-2.6/text-to-video", input: { prompt: o.prompt, sound: o.audio, aspect_ratio: o.aspect, duration: String(o.duration) } },
  },
  {
    id: "minimax-h3", kind: "video", name: "MiniMax H3", maker: "MiniMax",
    blurb: "Sharp 2K output with stereo sound. Strong on scenery and product reveals.",
    modes: ["text"], aspects: ["9:16", "16:9", "1:1", "4:3", "3:4", "21:9"], durations: [6, 10, 15], resolutions: R("2K", "768P"),
    audio: "always", maxImages: 0, promptMax: 7000,
    credits: (o) => perSec(hi(o.resolution) ? 40 : 28, o, 6),
    build: (o) => ({ model: "minimax-h3/text-to-video", input: { prompt: o.prompt, aspect_ratio: o.aspect, duration: o.duration, resolution: o.resolution } }),
  },
  {
    id: "wan-2-7", kind: "video", name: "Wan 2.7", maker: "Alibaba",
    blurb: "Budget-friendly 1080p clips with flexible lengths.",
    modes: ["text"], aspects: ["9:16", "16:9", "1:1", "4:3", "3:4"], durations: [5, 10, 15], resolutions: R("1080p", "720p"),
    audio: false, maxImages: 0, promptMax: 5000,
    credits: (o) => perSec(hi(o.resolution) ? 22 : 16, o, 5),
    build: (o) => ({ model: "wan/2-7-text-to-video", input: { prompt: o.prompt, resolution: o.resolution, ratio: o.aspect, duration: o.duration, prompt_extend: true } }),
  },
  {
    id: "hailuo-02-pro", kind: "video", name: "Hailuo 02 Pro", maker: "MiniMax",
    blurb: "Crisp 1080p six-second shots with strong physics. Silent.",
    modes: ["text"], aspects: [], durations: [6], resolutions: R("1080p"),
    audio: false, maxImages: 0, promptMax: 1500,
    credits: () => 30,
    build: (o) => ({ model: "hailuo/02-text-to-video-pro", input: { prompt: o.prompt, prompt_optimizer: true } }),
  },
  {
    id: "grok-imagine", kind: "video", name: "Grok Imagine", maker: "xAI", badge: "Value",
    blurb: "Fast, low-cost clips with sound. Good for quick social content.",
    modes: ["text", "image"], aspects: ["9:16", "16:9", "1:1", "2:3", "3:2"], durations: [6, 10, 15], resolutions: R("720p", "1080p", "480p"),
    audio: "always", maxImages: 1, promptMax: 5000,
    credits: (o) => perSec(hi(o.resolution) ? 16 : 10, o, 6),
    build: (o) =>
      o.mode === "image" && o.imageUrls[0]
        ? { model: "grok-imagine/image-to-video", input: { image_urls: [o.imageUrls[0]], prompt: o.prompt, mode: "normal", duration: String(o.duration), resolution: o.resolution, aspect_ratio: o.aspect } }
        : { model: "grok-imagine/text-to-video", input: { prompt: o.prompt, aspect_ratio: o.aspect, mode: "normal", duration: o.duration, resolution: o.resolution } },
  },

  {
    id: "gemini-omni", kind: "video", provider: "gemini", name: "Gemini Omni Flash", maker: "Google Gemini", badge: "Your key",
    blurb: "Google's newest video model (successor to Veo) on your own Gemini key. Text or photo to video.",
    modes: ["text", "image"], aspects: ["9:16", "16:9"], durations: [8, 5, 10, 15], resolutions: R("720p"),
    audio: false, maxImages: 1, promptMax: 5000,
    credits: (o) => perSec(40, o, 8),
    build: () => ({ model: "gemini-omni-1.2-flash", input: {} }),
  },

  /* ------------------------------- Image ------------------------------- */
  {
    id: "gemini-nano-banana-pro", kind: "image", provider: "gemini", name: "Nano Banana Pro · Gemini", maker: "Google Gemini", badge: "Your key",
    blurb: "Gemini's best image model on your own key: photoreal products, perfect text and faithful edits.",
    modes: ["text", "image"], aspects: ["4:5", "1:1", "9:16", "16:9", "3:4", "4:3", "2:3", "3:2", "21:9"], durations: [], resolutions: R("2K", "1K", "4K"),
    audio: false, maxImages: 8, promptMax: 20000,
    credits: (o) => (o.resolution === "4K" ? 12 : 8),
    build: () => ({ model: "gemini-3-pro-image", input: {} }),
  },
  {
    id: "gemini-nano-banana", kind: "image", provider: "gemini", name: "Nano Banana 2.1 · Gemini", maker: "Google Gemini", badge: "Your key",
    blurb: "Fast Gemini images and edits on your own key. Great value for everyday posts.",
    modes: ["text", "image"], aspects: ["4:5", "1:1", "9:16", "16:9", "3:4", "4:3", "2:3", "3:2", "21:9"], durations: [], resolutions: R("1K", "2K"),
    audio: false, maxImages: 8, promptMax: 20000,
    credits: () => 4,
    build: () => ({ model: "gemini-nano-banana-2.1", input: {} }),
  },
  {
    id: "free-flux", kind: "image", provider: "pollinations", name: "FLUX Schnell", maker: "Pollinations", badge: "Free",
    blurb: "Free image model, no key and no credits. Good for drafts, moodboards and backgrounds.",
    modes: ["text"], aspects: ["1:1", "4:5", "9:16", "16:9", "3:4", "4:3", "2:3", "3:2"], durations: [], resolutions: [],
    audio: false, maxImages: 0, promptMax: 900,
    credits: () => 0,
    build: () => ({ model: "flux", input: {} }),
  },
  {
    id: "free-zimage", kind: "image", provider: "pollinations", name: "Z-Image Turbo", maker: "Pollinations", badge: "Free",
    blurb: "Free, fast photoreal images. No key and no credits.",
    modes: ["text"], aspects: ["1:1", "4:5", "9:16", "16:9", "3:4", "4:3", "2:3", "3:2"], durations: [], resolutions: [],
    audio: false, maxImages: 0, promptMax: 900,
    credits: () => 0,
    build: () => ({ model: "zimage", input: {} }),
  },
  {
    id: "nano-banana-pro", kind: "image", name: "Nano Banana Pro", maker: "Google", badge: "Best",
    blurb: "Photoreal product shots, perfect text and edits that keep your product exactly as it is.",
    modes: ["text", "image"], aspects: ["4:5", "1:1", "9:16", "16:9", "3:4", "4:3", "2:3", "3:2", "21:9"], durations: [], resolutions: R("2K", "1K", "4K"),
    audio: false, maxImages: 8, promptMax: 20000,
    credits: (o) => (o.resolution === "4K" ? 12 : 8),
    build: (o) => ({ model: "nano-banana-pro", input: { prompt: o.prompt, aspect_ratio: o.aspect, resolution: o.resolution, output_format: "png", ...(o.mode === "image" && o.imageUrls.length ? { image_input: o.imageUrls } : {}) } }),
  },
  {
    id: "seedream-4-5", kind: "image", name: "Seedream 4.5", maker: "ByteDance", badge: "4K",
    blurb: "Rich, high-resolution campaign visuals and consistent multi-image edits.",
    modes: ["text", "image"], aspects: ["1:1", "3:4", "4:3", "9:16", "16:9", "2:3", "3:2", "21:9"], durations: [], resolutions: [{ value: "high", label: "4K" }, { value: "basic", label: "2K" }],
    audio: false, maxImages: 10, promptMax: 3000,
    credits: (o) => (o.resolution === "high" ? 10 : 7),
    build: (o) =>
      o.mode === "image" && o.imageUrls.length
        ? { model: "seedream/4.5-edit", input: { prompt: o.prompt, image_urls: o.imageUrls, aspect_ratio: o.aspect, quality: o.resolution } }
        : { model: "seedream/4.5-text-to-image", input: { prompt: o.prompt, aspect_ratio: o.aspect, quality: o.resolution } },
  },
  {
    id: "gpt-image-2", kind: "image", name: "GPT Image 2", maker: "OpenAI",
    blurb: "Follows detailed briefs closely. Strong for layouts, menus and illustrated ads.",
    modes: ["text", "image"], aspects: ["4:5", "1:1", "9:16", "16:9", "3:4", "4:3", "2:3", "3:2"], durations: [], resolutions: R("2K", "1K", "4K"),
    audio: false, maxImages: 8, promptMax: 20000,
    credits: (o) => (o.resolution === "4K" ? 10 : 6),
    build: (o) =>
      o.mode === "image" && o.imageUrls.length
        ? { model: "gpt-image-2-image-to-image", input: { prompt: o.prompt, input_urls: o.imageUrls, aspect_ratio: o.aspect, resolution: o.resolution } }
        : { model: "gpt-image-2-text-to-image", input: { prompt: o.prompt, aspect_ratio: o.aspect, resolution: o.resolution } },
  },
  {
    id: "imagen-4-ultra", kind: "image", name: "Imagen 4 Ultra", maker: "Google",
    blurb: "Exceptional detail and lighting for lifestyle and food photography.",
    modes: ["text"], aspects: ["1:1", "9:16", "16:9", "3:4", "4:3"], durations: [], resolutions: R("2K"),
    audio: false, maxImages: 0, promptMax: 5000,
    credits: () => 10,
    build: (o) => ({ model: "google/imagen4-ultra", input: { prompt: o.prompt, aspect_ratio: o.aspect, ...(o.negative ? { negative_prompt: o.negative } : {}) } }),
  },
  {
    id: "nano-banana", kind: "image", name: "Nano Banana", maker: "Google", badge: "Value",
    blurb: "Fast, affordable images and quick edits for everyday posts.",
    modes: ["text", "image"], aspects: ["4:5", "1:1", "9:16", "16:9", "3:4", "4:3", "2:3", "3:2", "21:9"], durations: [], resolutions: R("1K"),
    audio: false, maxImages: 10, promptMax: 20000,
    credits: () => 4,
    build: (o) =>
      o.mode === "image" && o.imageUrls.length
        ? { model: "google/nano-banana-edit", input: { prompt: o.prompt, image_urls: o.imageUrls, aspect_ratio: o.aspect, output_format: "png" } }
        : { model: "google/nano-banana", input: { prompt: o.prompt, aspect_ratio: o.aspect, output_format: "png" } },
  },

  /* ------------------------------- Tools ------------------------------- */
  {
    id: "upscale-image", kind: "tool", name: "Upscale image", maker: "Topaz",
    blurb: "Sharpen and enlarge a photo 2× or 4× for print and large screens.",
    modes: ["image"], aspects: [], durations: [], resolutions: [{ value: "2", label: "2×" }, { value: "4", label: "4×" }],
    audio: false, maxImages: 1, promptMax: 0,
    credits: (o) => (o.resolution === "4" ? 8 : 5),
    build: (o) => ({ model: "topaz/image-upscale", input: { image_url: o.imageUrls[0], upscale_factor: o.resolution === "4" ? "4" : "2" } }),
  },
  {
    id: "remove-bg", kind: "tool", name: "Remove background", maker: "Recraft",
    blurb: "Cut out your product cleanly for posters and catalogues.",
    modes: ["image"], aspects: [], durations: [], resolutions: [],
    audio: false, maxImages: 1, promptMax: 0,
    credits: () => 2,
    build: (o) => ({ model: "recraft/remove-background", input: { image: o.imageUrls[0] } }),
  },
];

/** Public, serialisable view of the catalogue (no build functions). */
export const STUDIO_MODELS: StudioModel[] = MODELS.map(({ build: _build, ...m }) => m);

export function studioModel(id: string): ModelDef | undefined {
  return MODELS.find((m) => m.id === id);
}

/** Validate and normalise options against what the chosen model supports. */
export function normaliseOptions(m: StudioModel, raw: Partial<StudioOptions>): StudioOptions {
  const mode: StudioMode = m.modes.includes(raw.mode as StudioMode) ? (raw.mode as StudioMode) : m.modes[0];
  return {
    prompt: String(raw.prompt || "").slice(0, m.promptMax || 0),
    mode,
    aspect: m.aspects.includes(String(raw.aspect)) ? String(raw.aspect) : m.aspects[0] || "",
    duration: m.durations.includes(Number(raw.duration)) ? Number(raw.duration) : m.durations[0] || 0,
    resolution: m.resolutions.some((r) => r.value === raw.resolution) ? String(raw.resolution) : m.resolutions[0]?.value || "",
    audio: m.audio === "always" ? true : m.audio ? raw.audio !== false : false,
    imageUrls: [],
    negative: raw.negative ? String(raw.negative).slice(0, 500) : undefined,
  };
}

/** Prompt building blocks shown as chips in the Studio. */
export const CAMERA_MOVES = [
  { label: "Slow push-in", text: "slow cinematic dolly push-in" },
  { label: "Orbit", text: "smooth 180-degree orbit around the subject" },
  { label: "Crane up", text: "crane shot rising up to reveal the scene" },
  { label: "Handheld", text: "subtle handheld camera, natural movement" },
  { label: "Slow motion", text: "elegant slow motion" },
  { label: "Macro detail", text: "extreme macro close-up revealing fine detail" },
  { label: "Static", text: "locked-off static camera" },
];
export const LOOKS = [
  { label: "Luxury", text: "luxury commercial look, soft golden key light, deep shadows, premium reflections" },
  { label: "Bright & fresh", text: "bright airy daylight, clean whites, fresh vibrant colours" },
  { label: "Festive", text: "festive Indian celebration mood, warm diya glow, marigold accents, bokeh lights" },
  { label: "Moody", text: "moody cinematic grade, teal and orange, volumetric haze" },
  { label: "Studio product", text: "studio product photography, seamless backdrop, crisp softbox lighting, sharp focus" },
  { label: "Lifestyle", text: "authentic lifestyle scene, natural light, shallow depth of field" },
];
export const PRESETS = [
  { label: "Jewellery hero", kind: "video" as const, prompt: "A gold bridal necklace rotating slowly on dark velvet, light sweeping across the gems, sparkles catching the light" },
  { label: "Food sizzle", kind: "video" as const, prompt: "Steaming biryani being served from a copper handi, rising steam, saffron rice glistening, warm restaurant ambience" },
  { label: "Fashion walk", kind: "video" as const, prompt: "A model in a silk saree walking towards camera in a heritage courtyard, fabric flowing in the breeze" },
  { label: "Property tour", kind: "video" as const, prompt: "Smooth walkthrough of a bright modern living room opening onto a balcony with a lake view at golden hour" },
  { label: "Product on podium", kind: "image" as const, prompt: "Premium product on a marble podium, soft shadows, elegant minimal backdrop, commercial lighting" },
  { label: "Festival backdrop", kind: "image" as const, prompt: "Diwali backdrop with glowing diyas, marigold garlands and soft bokeh, space for text at the top" },
];
