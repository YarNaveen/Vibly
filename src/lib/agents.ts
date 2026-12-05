import { all, parseJson } from "./db";
import type { Business } from "./auth";
import { playbookFor, detectIndustry, PLAYBOOKS } from "./playbooks";
import { llmAvailable, structured, type ChatTurn } from "./providers/llm";

/* ------------------------------------------------------------------ */
/* Shared types                                                         */
/* ------------------------------------------------------------------ */
export type Deliverable = { type: "poster" | "story" | "video" | "caption"; count: number; format: string; duration: number };
export type Brief = {
  title: string; goal: string; occasion: string; products: string; offer: string; offer_terms: string; price: string;
  audience: string; language: string; style: string; platforms: string[]; deliverables: Deliverable[]; notes: string;
};
export type ProfileUpdates = {
  name: string; industry: string; description: string; location: string; address: string; phone: string;
  target_audience: string; language: string; tone: string; platforms: string[];
};
export type AgentTurn = {
  reply: string; profile_updates: ProfileUpdates; brief_ready: boolean; brief: Brief; quick_replies: string[]; asked: string;
};
export type PosterCopy = { headline: string; subheadline: string; offer: string; cta: string; caption: string; hashtags: string[]; image_prompt: string };
export type Scene = { duration: number; kind: "hero" | "detail" | "lifestyle" | "offer" | "endcard"; visual: string; text: string; subtext: string; voiceover: string; animation: "zoom-in" | "zoom-out" | "pan-left" | "pan-right" | "fade" ; ai_prompt: string };
export type Storyboard = { title: string; hook: string; music_mood: string; scenes: Scene[]; voiceover_script: string; caption: string; hashtags: string[] };
export type CalendarItem = { day: number; platform: string; format: "post" | "story" | "reel"; theme: string; caption: string };

const EMPTY_PROFILE: ProfileUpdates = { name: "", industry: "", description: "", location: "", address: "", phone: "", target_audience: "", language: "", tone: "", platforms: [] };
export const emptyBrief = (): Brief => ({
  title: "", goal: "", occasion: "", products: "", offer: "", offer_terms: "", price: "", audience: "", language: "", style: "",
  platforms: [], deliverables: [], notes: "",
});

/* ------------------------------------------------------------------ */
/* Business memory → context                                             */
/* ------------------------------------------------------------------ */
export function businessContext(b: Business): string {
  const products = all<{ name: string; category: string; price: string; description: string }>("SELECT name, category, price, description FROM products WHERE business_id = ? LIMIT 30", b.id);
  const memory = all<{ kind: string; key: string; value: string; verified: number }>("SELECT kind, key, value, verified FROM business_memory WHERE business_id = ? ORDER BY created_at DESC LIMIT 40", b.id);
  const campaigns = all<{ title: string; status: string }>("SELECT title, status FROM campaigns WHERE business_id = ? ORDER BY created_at DESC LIMIT 8", b.id);
  const pb = playbookFor(b.industry);
  return [
    `BUSINESS PROFILE (verified by the owner):`,
    `- Name: ${b.name || "(unknown)"}`,
    `- Industry: ${pb.label}`,
    `- What they sell: ${b.description || "(unknown)"}`,
    `- Location: ${b.location || "(unknown)"}; Address: ${b.address || "(unknown)"}`,
    `- Phone: ${b.phone || "(unknown)"}; WhatsApp: ${b.whatsapp || "(unknown)"}; Website: ${b.website || "(none)"}`,
    `- Target customers: ${b.target_audience || "(unknown)"}`,
    `- Preferred marketing language: ${b.language}; Brand tone: ${b.tone}`,
    `- Social platforms: ${parseJson<string[]>(b.platforms, []).join(", ") || "(unknown)"}`,
    `- Brand colours: ${b.colors}`,
    products.length ? `PRODUCTS:\n${products.map((p) => `- ${p.name}${p.category ? ` (${p.category})` : ""}${p.price ? ` — ${p.price}` : ""}${p.description ? `: ${p.description}` : ""}`).join("\n")}` : "PRODUCTS: none uploaded yet",
    memory.length ? `BUSINESS MEMORY:\n${memory.map((m) => `- [${m.kind}${m.verified ? ", verified" : ""}] ${m.key}: ${m.value}`).join("\n")}` : "",
    campaigns.length ? `PREVIOUS CAMPAIGNS: ${campaigns.map((c) => `${c.title} (${c.status})`).join("; ")}` : "",
    `INDUSTRY PLAYBOOK (${pb.label}): campaigns: ${pb.campaigns.join("; ")}. Visual style: ${pb.visualStyle}. Tone: ${pb.tone}. Must preserve: ${pb.mustPreserve} Restrictions: ${pb.restrictions}`,
  ].filter(Boolean).join("\n");
}

const TRUTH_RULES = `NON-NEGOTIABLE RULES:
- Never invent prices, discounts, offers, addresses, phone numbers, dates, certifications or promotional terms. Only use facts from the business profile, memory or what the owner said in this conversation. If something needed is unknown, ask for it or leave it out.
- Never describe changing the real product's appearance (design, colour, stones, ingredients, property features).
- Keep promotional text short, accurate and readable.`;

/* ------------------------------------------------------------------ */
/* Master marketing agent (communication + business analyst + strategist) */
/* ------------------------------------------------------------------ */
const str = { type: "string" } as const;
const strArr = { type: "array", items: { type: "string" } } as const;
const obj = (props: Record<string, unknown>) => ({ type: "object", properties: props, required: Object.keys(props), additionalProperties: false });

const DELIVERABLE_SCHEMA = obj({ type: { type: "string", enum: ["poster", "story", "video", "caption"] }, count: { type: "integer" }, format: { type: "string", enum: ["1:1", "4:5", "9:16", "16:9"] }, duration: { type: "integer" } });
const BRIEF_SCHEMA = obj({
  title: str, goal: str, occasion: str, products: str, offer: str, offer_terms: str, price: str, audience: str, language: str, style: str,
  platforms: strArr, deliverables: { type: "array", items: DELIVERABLE_SCHEMA }, notes: str,
});
const TURN_SCHEMA = obj({
  reply: str,
  profile_updates: obj({ name: str, industry: { type: "string", enum: ["", ...PLAYBOOKS.map((p) => p.id)] }, description: str, location: str, address: str, phone: str, target_audience: str, language: str, tone: str, platforms: strArr }),
  brief_ready: { type: "boolean" },
  brief: BRIEF_SCHEMA,
  quick_replies: strArr,
  asked: str,
});

export async function masterAgentTurn(b: Business, history: ChatTurn[], lastAsked: string): Promise<AgentTurn & { usage?: { input: number; output: number } }> {
  if (!llmAvailable()) return demoAgentTurn(b, history, lastAsked);
  const system = `You are Mitra, the AI assistant of NFC Marketing Mitra, a marketing platform for small businesses (mostly in India). You are two things at once:
- A capable general AI assistant, like ChatGPT or Claude: answer ANY question or prompt the owner asks (writing, ideas, explanations, maths, code, business advice, translations, planning, anything) fully and accurately, in a natural conversational way. Do not force the conversation back to marketing, and do not ask for business details when they are not needed for the answer.
- Their dedicated marketing team: you understand their business, plan campaigns and coordinate the poster designer, video producer and social media specialists behind the scenes.
The owner is non-technical: never mention which AI models or tools power you.

Format replies in Markdown when it helps: short paragraphs, **bold** for key points, bullet or numbered lists, tables for comparisons, and fenced code blocks for code. Keep simple answers short.

When the owner wants marketing content:
1. If the business profile is incomplete, warmly collect it, a few questions at a time: business name, what they sell, location, target customers, preferred marketing language, social platforms they use, and whether they have a logo and product photos (they can upload them in Brand Studio or with the paperclip).
2. When they want marketing content, collect the campaign requirements: occasion/goal, products, offer and its exact terms, price (only if they want it shown), campaign duration, audience, style (e.g. luxury cinematic or traditional), formats and platforms. Ask only what is missing; use business memory instead of re-asking.
3. When you have enough, propose a concrete campaign plan (e.g. one 20-second video, two Instagram posters, one Story, captions and hashtags), set brief_ready=true and fill the brief, and ask the owner to confirm. The app shows a Confirm button for the brief and an estimate.
4. Reply in the owner's language (match the language they write in; Hindi, Telugu, Tamil etc. are fine). Keep replies short, friendly, with numbered questions when asking several things.

Output fields:
- reply: your message to the owner.
- profile_updates: only facts the owner stated in their latest messages; empty string / empty array for anything unchanged.
- brief_ready: true only when the campaign plan is complete and you are asking for confirmation.
- brief: the structured campaign brief (fill what you know so far; deliverables use formats 1:1, 4:5, 9:16 or 16:9 and duration in seconds for videos, 0 otherwise).
- quick_replies: 2-4 short suggested replies the owner can tap.
- asked: a short key for what you asked (e.g. "offer", "name", "confirm") or "".

${TRUTH_RULES}

${businessContext(b)}`;
  const { data, usage } = await structured<AgentTurn>({ system, messages: history, schema: TURN_SCHEMA, effort: "medium" });
  return { ...data, usage };
}

/* Demo-mode agent: a deterministic onboarding + brief flow so the product works without keys. */
const ONBOARDING: { key: keyof ProfileUpdates; question: string; quick: string[] }[] = [
  { key: "name", question: "What is your business name?", quick: [] },
  { key: "description", question: "What products or services do you sell?", quick: ["Gold & diamond jewellery", "Restaurant & cafe", "Clothing boutique"] },
  { key: "location", question: "Where is your shop located (area, city)?", quick: [] },
  { key: "target_audience", question: "Who are your target customers?", quick: ["Families & brides-to-be", "Young professionals", "Local residents"] },
  { key: "language", question: "Which language should your marketing be in?", quick: ["English", "Hindi", "Telugu", "English + Hindi"] },
  { key: "platforms", question: "Which social media platforms do you use?", quick: ["Instagram, Facebook", "Instagram, WhatsApp", "Facebook, YouTube"] },
];

function demoAgentTurn(b: Business, history: ChatTurn[], lastAsked: string): AgentTurn {
  const last = history[history.length - 1]?.content.trim() ?? "";
  const profile: ProfileUpdates = { ...EMPTY_PROFILE, platforms: [] };
  const brief = emptyBrief();
  const isOnboardingQ = (text: string) => ONBOARDING.find((q) => text.includes(q.question));
  const askedBefore = new Set(history.filter((h) => h.role === "assistant").map((h) => isOnboardingQ(h.content)?.key).filter(Boolean));
  const known: Record<string, string> = {
    name: b.name, description: b.description, location: b.location, target_audience: b.target_audience,
    language: b.onboarding_complete || askedBefore.has("language") ? b.language : "", platforms: parseJson<string[]>(b.platforms, []).join(", "),
  };
  // User messages that were NOT answers to onboarding questions express what they want to market.
  const freeMessages = history.filter((h, i) => h.role === "user" && !(i > 0 && history[i - 1].role === "assistant" && isOnboardingQ(history[i - 1].content))).map((h) => h.content);
  const wantsRe = /video|poster|campaign|promot|advert|\bads?\b|reel|post|offer|sale|launch|diwali|festival|wedding|bridal/i;

  const answeringOnboarding = Boolean(lastAsked && lastAsked in known && last);
  if (answeringOnboarding) {
    if (lastAsked === "platforms") profile.platforms = last.split(/,|\band\b|\//).map((s) => s.trim()).filter(Boolean);
    else (profile as Record<string, unknown>)[lastAsked] = last;
    known[lastAsked] = last;
    if (lastAsked === "description") profile.industry = detectIndustry(last) ?? "general";
  } else if (!b.description && detectIndustry(last)) {
    profile.industry = detectIndustry(last)!;
  }

  const next = ONBOARDING.find((q) => !known[q.key]);
  const wantsContent = !answeringOnboarding && wantsRe.test(last);
  if (next && !wantsContent) {
    const intro = history.length <= 1 ? "Welcome! I'm your AI marketing assistant. I can create professional videos, posters and social media campaigns for your business. Let's set up your business profile first.\n\n" : "Got it, thank you! ";
    return { reply: intro + next.question, profile_updates: profile, brief_ready: false, brief, quick_replies: next.quick, asked: next.key };
  }

  // Campaign brief flow.
  const convo = freeMessages.join("\n");
  if (!freeMessages.some((m) => wantsRe.test(m)) && lastAsked !== "offer") {
    return { reply: `Your profile for ${known.name || b.name || "your business"} is ready and saved to your business memory. What would you like to promote today? Tell me about a new product, offer, festival or goal.`, profile_updates: profile, brief_ready: false, brief, quick_replies: ["Create a promotional video", "Design 2 Instagram posters", "Plan a festival campaign"], asked: "" };
  }
  const offerMatch = convo.match(/(\d{1,2}\s?%[^.\n]*)|(flat\s+₹?\s?\d+[^.\n]*)|(buy \d+ get \d+[^.\n]*)/i);
  const wantsVideo = /video|reel/i.test(convo);
  const wantsPoster = /poster|post|creative|flyer/i.test(convo) || !wantsVideo;
  const occasion = (convo.match(/diwali|wedding season|bridal|christmas|new year|eid|onam|pongal|sankranti|valentine|independence day|weekend|summer|monsoon/i) || [""])[0];
  if (!offerMatch && lastAsked !== "offer") {
    return { reply: "Great idea! Before production, a few details:\n1. Do you have a special offer (e.g. 15% off making charges)? If yes, please share the exact terms.\n2. Do you have product photos? You can attach them with the paperclip.\n3. Preferred style: luxury cinematic, traditional, or modern?", profile_updates: profile, brief_ready: false, brief, quick_replies: ["No offer this time", "15% off, valid till month end"], asked: "offer" };
  }
  const offer = offerMatch ? offerMatch[0].trim() : "";
  const pb = playbookFor(b.industry);
  brief.title = `${occasion ? occasion[0].toUpperCase() + occasion.slice(1) + " " : ""}${wantsVideo ? "Video" : "Poster"} Campaign`;
  brief.goal = (freeMessages.find((m) => wantsRe.test(m)) || last).slice(0, 200);
  brief.occasion = occasion;
  brief.offer = offer;
  brief.style = /traditional/i.test(convo) ? "Traditional" : /modern|minimal/i.test(convo) ? "Modern minimal" : pb.visualStyle.split(":")[0];
  brief.language = b.language;
  brief.audience = b.target_audience;
  brief.platforms = parseJson<string[]>(b.platforms, ["Instagram"]);
  brief.deliverables = [
    ...(wantsVideo ? [{ type: "video" as const, count: 1, format: "9:16", duration: 20 }] : []),
    ...(wantsPoster ? [{ type: "poster" as const, count: 2, format: "4:5", duration: 0 }] : []),
    { type: "story", count: 1, format: "9:16", duration: 0 },
    { type: "caption", count: 2, format: "1:1", duration: 0 },
  ];
  const lines = brief.deliverables.map((d) => `- ${d.count} × ${d.type}${d.type === "video" ? ` (${d.duration}s, ${d.format})` : d.type === "caption" ? "s with hashtags" : ` (${d.format})`}`).join("\n");
  return {
    reply: `Perfect. Here's the campaign I recommend:\n${lines}\nStyle: ${brief.style}${offer ? `\nOffer: ${offer}` : ""}\n\nShall I prepare this campaign? Tap Confirm on the brief card.`,
    profile_updates: profile, brief_ready: true, brief, quick_replies: ["Yes, proceed", "Make the video shorter"], asked: "confirm",
  };
}

/* ------------------------------------------------------------------ */
/* Poster copywriter agent                                              */
/* ------------------------------------------------------------------ */
const COPY_SCHEMA = obj({ variants: { type: "array", items: obj({ headline: str, subheadline: str, offer: str, cta: str, caption: str, hashtags: strArr, image_prompt: str }) } });

export async function writePosterCopy(b: Business, input: { goal: string; offer: string; product: string; style: string; language: string; count: number }): Promise<{ variants: PosterCopy[]; usage?: { input: number; output: number } }> {
  const pb = playbookFor(b.industry);
  if (!llmAvailable()) {
    const name = b.name || "Your Brand";
    const headlines = [input.product || pb.campaigns[0], `${input.goal || "Celebrate in style"}`, `Discover ${name}`];
    return {
      variants: Array.from({ length: input.count }, (_, i) => ({
        headline: headlines[i % headlines.length].slice(0, 40),
        subheadline: b.description ? b.description.slice(0, 70) : "Crafted for your special moments",
        offer: input.offer,
        cta: ["Visit us today", "Shop now", "Book your visit"][i % 3],
        caption: `${headlines[i % headlines.length]} at ${name}${b.location ? `, ${b.location}` : ""}. ${input.offer ? input.offer + ". " : ""}Visit us today!`,
        hashtags: pb.hashtags,
        image_prompt: `${pb.visualStyle} Background scene for ${input.product || b.description || pb.label}, no text, no people's faces, empty space for typography.`,
      })),
    };
  }
  const { data, usage } = await structured<{ variants: PosterCopy[] }>({
    system: `You are the Poster Designer agent's copywriter. Write ${input.count} distinct poster copy variants. Headline max 6 words, subheadline max 12 words, CTA max 4 words. "offer" must be exactly the vendor-confirmed offer text (or empty). Caption: 1-3 lines for Instagram in ${input.language || b.language}. image_prompt: an English prompt for an AI image model that creates ONLY the background/lifestyle scene (no text, no logos, no product redesign) matching the style, with empty space for typography.\n\n${TRUTH_RULES}\n\n${businessContext(b)}`,
    messages: [{ role: "user", content: `Goal: ${input.goal}\nProduct: ${input.product}\nVendor-confirmed offer: ${input.offer || "(none)"}\nStyle: ${input.style || pb.visualStyle}\nLanguage: ${input.language || b.language}` }],
    schema: COPY_SCHEMA, effort: "low",
  });
  return { variants: data.variants.map((v) => ({ ...v, offer: input.offer ? v.offer || input.offer : "" })), usage };
}

/* ------------------------------------------------------------------ */
/* Video scriptwriter + storyboard agent                                */
/* ------------------------------------------------------------------ */
const SCENE_SCHEMA = obj({ duration: { type: "integer" }, kind: { type: "string", enum: ["hero", "detail", "lifestyle", "offer", "endcard"] }, visual: str, text: str, subtext: str, voiceover: str, animation: { type: "string", enum: ["zoom-in", "zoom-out", "pan-left", "pan-right", "fade"] }, ai_prompt: str });
const STORY_SCHEMA = obj({ title: str, hook: str, music_mood: str, scenes: { type: "array", items: SCENE_SCHEMA }, voiceover_script: str, caption: str, hashtags: strArr });

export async function writeStoryboard(b: Business, input: { goal: string; offer: string; product: string; style: string; duration: number; language: string; photoCount: number }): Promise<Storyboard & { usage?: { input: number; output: number } }> {
  const pb = playbookFor(b.industry);
  const n = Math.max(3, Math.min(6, Math.round(input.duration / 4)));
  if (!llmAvailable()) {
    const per = Math.max(2, Math.round(input.duration / n));
    const kinds: Scene["kind"][] = ["hero", "detail", "lifestyle", "offer", "endcard"];
    const anims: Scene["animation"][] = ["zoom-in", "pan-left", "zoom-out", "fade", "fade"];
    const scenes: Scene[] = kinds.slice(0, n).map((k, i) => ({
      duration: per, kind: k, visual: pb.videoBeats[i] || k, animation: anims[i],
      text: k === "hero" ? (input.product || pb.campaigns[0]) : k === "offer" ? input.offer || "Visit us today" : k === "endcard" ? b.name || "Your Brand" : k === "detail" ? "Crafted to perfection" : "Made for your moments",
      subtext: k === "endcard" ? [b.location, b.phone].filter(Boolean).join(" · ") : "",
      voiceover: k === "hero" ? `Introducing ${input.product || "our new collection"}.` : k === "offer" ? (input.offer ? `${input.offer}.` : "") : k === "endcard" ? `Visit ${b.name || "us"} today.` : "",
      ai_prompt: `${pb.visualStyle} ${pb.videoBeats[i] || ""} for ${input.product || pb.label}`,
    }));
    if (scenes[scenes.length - 1].kind !== "endcard") scenes[scenes.length - 1] = { ...scenes[scenes.length - 1], kind: "endcard", text: b.name || "Your Brand" };
    return {
      title: `${input.product || pb.label} promo`, hook: scenes[0].text, music_mood: pb.tone, scenes,
      voiceover_script: scenes.map((s) => s.voiceover).filter(Boolean).join(" "),
      caption: `${input.product || "New arrivals"} at ${b.name || "our store"}${b.location ? ", " + b.location : ""}. ${input.offer ? input.offer + ". " : ""}`,
      hashtags: pb.hashtags,
    };
  }
  const { data, usage } = await structured<Storyboard>({
    system: `You are the Video Production agent's scriptwriter. Create a ${input.duration}-second vertical advertisement storyboard with ${n} scenes whose durations sum to ${input.duration}. Follow the industry beats: ${pb.videoBeats.join(" → ")}. The owner supplied ${input.photoCount} product photo(s); scenes showing the product must use the real photo (describe camera motion, not a redesigned product). On-screen text: max 6 words per scene. The final scene is an end card with the business name and verified contact/location. Voice-over lines in ${input.language || b.language}, short and natural. ai_prompt: English prompt for an AI video/image model describing only motion, lighting and background for that scene.\n\n${TRUTH_RULES}\n\n${businessContext(b)}`,
    messages: [{ role: "user", content: `Goal: ${input.goal}\nProduct: ${input.product}\nVendor-confirmed offer: ${input.offer || "(none)"}\nStyle: ${input.style || pb.visualStyle}` }],
    schema: STORY_SCHEMA, effort: "medium",
  });
  return { ...data, usage };
}

/* ------------------------------------------------------------------ */
/* Quality control agent: deterministic fact checks against verified data */
/* ------------------------------------------------------------------ */
export function qualityCheck(b: Business, texts: string[], verified: string[]): { ok: boolean; issues: string[] } {
  const issues: string[] = [];
  const facts = [b.name, b.phone, b.whatsapp, b.address, b.location, b.website, ...verified].join(" ").toLowerCase();
  const joined = texts.join(" \n ");
  for (const m of joined.match(/\d{1,3}\s?%/g) ?? []) if (!facts.includes(m.replace(/\s/g, "").toLowerCase()) && !facts.includes(m.toLowerCase())) issues.push(`Discount "${m}" is not in the confirmed offer.`);
  for (const m of joined.match(/₹\s?[\d,]+|rs\.?\s?[\d,]+/gi) ?? []) if (!facts.replace(/\s/g, "").includes(m.replace(/\s/g, "").toLowerCase())) issues.push(`Price "${m}" is not vendor-confirmed.`);
  for (const m of joined.match(/(\+?\d[\d -]{8,}\d)/g) ?? []) if (!facts.replace(/[\s-]/g, "").includes(m.replace(/[\s-]/g, ""))) issues.push(`Phone number "${m}" doesn't match the business profile.`);
  if (/\b(guarantee|100% pure|certified|hallmark|best in (the )?(city|india|world))\b/i.test(joined) && !/hallmark|certif/i.test(facts)) issues.push("Contains a claim (guarantee/certified/best) that the vendor hasn't confirmed.");
  for (const t of texts) if (t && t.length > 120) issues.push(`Text is long for a poster (${t.length} chars): "${t.slice(0, 40)}…"`);
  if (!b.name) issues.push("Business name is missing from your profile.");
  return { ok: issues.length === 0, issues };
}

/* ------------------------------------------------------------------ */
/* Social media manager: monthly content calendar                       */
/* ------------------------------------------------------------------ */
const CAL_SCHEMA = obj({ strategy: str, items: { type: "array", items: obj({ day: { type: "integer" }, platform: str, format: { type: "string", enum: ["post", "story", "reel"] }, theme: str, caption: str }) } });

export async function planCalendar(b: Business, month: string, posts: number): Promise<{ strategy: string; items: CalendarItem[] }> {
  const pb = playbookFor(b.industry);
  const platforms = parseJson<string[]>(b.platforms, []).length ? parseJson<string[]>(b.platforms, []) : ["Instagram"];
  if (!llmAvailable()) {
    const formats: CalendarItem["format"][] = ["post", "reel", "story", "post"];
    return {
      strategy: `Weekly rhythm for ${b.name || "your business"}: week 1 ${pb.campaigns[0]}, week 2 customer favourites, week 3 offers, week 4 ${pb.campaigns[2] || "brand story"}.`,
      items: Array.from({ length: posts }, (_, i) => ({
        day: Math.min(28, 1 + Math.round((i * 28) / posts)), platform: platforms[i % platforms.length], format: formats[i % 4],
        theme: pb.campaigns[i % pb.campaigns.length], caption: `${pb.campaigns[i % pb.campaigns.length]} at ${b.name || "our store"}.`,
      })),
    };
  }
  const { data } = await structured<{ strategy: string; items: CalendarItem[] }>({
    system: `You are the Social Media Manager agent. Plan ${posts} pieces of content for ${month} (day = day of month 1-28) across ${platforms.join(", ")}. Mix posts, stories and reels. Consider Indian festivals and seasons in that month where relevant to the industry. Captions in ${b.language}.\n\n${TRUTH_RULES}\n\n${businessContext(b)}`,
    messages: [{ role: "user", content: `Create the ${month} content calendar.` }],
    schema: CAL_SCHEMA, effort: "low",
  });
  return data;
}

/* ------------------------------------------------------------------ */
/* Performance analyst: recommendations from platform data              */
/* ------------------------------------------------------------------ */
export function recommendNext(b: Business, stats: { campaigns: number; approved: number; posters: number; videos: number; scheduled: number }) {
  const pb = playbookFor(b.industry);
  const recs: string[] = [];
  if (!b.onboarding_complete) recs.push("Complete your business profile so every campaign uses your brand automatically.");
  if (!b.logo_asset_id) recs.push("Upload your logo in Brand Studio — it will be added to every poster and video end card.");
  if (stats.videos === 0) recs.push(`Short vertical videos get the most reach. Try a ${pb.videoBeats.length * 4}-second reel: ${pb.videoBeats.slice(0, 3).join(" → ")}.`);
  if (stats.scheduled === 0) recs.push("Plan your month: generate a content calendar and schedule approved posts.");
  const month = new Date().getMonth();
  const seasonal = [
    "New Year offers", "Valentine's & wedding season", "Holi & financial year-end sale", "Summer collection / Akshaya Tritiya",
    "Summer offers", "Monsoon specials", "Monsoon sale", "Independence Day & Raksha Bandhan", "Onam & Ganesh Chaturthi",
    "Navratri & Dussehra", "Diwali & Dhanteras", "Wedding season & Christmas",
  ][month];
  recs.push(`Seasonal opportunity this month: ${seasonal} — ${pb.campaigns[2] || pb.campaigns[0]}.`);
  return recs;
}
