import { all, get, insert, now, parseJson, run, uid, update } from "./db";
import type { Business } from "./auth";
import { fileUrl } from "./storage";
import { playbookFor } from "./playbooks";
import { llmAvailable, structured } from "./providers/llm";

/**
 * One-page business websites. Content is written by the AI strictly from facts the owner gave
 * us (profile, products, approved business memory): no invented reviews, awards or prices.
 * Published sites are served publicly at /site/<slug>.
 */

export type SiteContent = {
  headline: string; subheadline: string; about: string;
  services: { name: string; description: string; price: string }[];
  highlights: { title: string; text: string }[];
  faq: { q: string; a: string }[];
  hours: string; cta: "whatsapp" | "call"; show_map: boolean;
  seo_title: string; seo_description: string; gallery: string[];
};
export type SiteTheme = "classic" | "bold" | "elegant";
export const SITE_THEMES: { id: SiteTheme; name: string }[] = [
  { id: "classic", name: "Classic" }, { id: "bold", name: "Bold dark" }, { id: "elegant", name: "Elegant" },
];
export type Website = { id: string; business_id: string; slug: string; theme: SiteTheme; content: string; status: "draft" | "published"; published_at: string | null; created_at: string; updated_at: string };

type Product = { id: string; name: string; category: string; price: string; description: string; image_asset_id: string | null };

export const slugify = (s: string) => s.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40) || "my-business";

function uniqueSlug(base: string, selfId?: string) {
  let slug = base;
  for (let i = 2; get<{ id: string }>("SELECT id FROM websites WHERE slug = ? AND id != ?", slug, selfId || ""); i++) slug = `${base}-${i}`;
  return slug;
}

export const siteForBusiness = (businessId: string) => get<Website>("SELECT * FROM websites WHERE business_id = ?", businessId);

function facts(b: Business) {
  const products = all<Product>("SELECT * FROM products WHERE business_id = ? ORDER BY created_at", b.id);
  const memory = all<{ kind: string; key: string; value: string }>("SELECT kind, key, value FROM business_memory WHERE business_id = ? AND verified = 1", b.id);
  return { products, memory };
}

function defaultGallery(businessId: string) {
  return all<{ id: string }>(
    "SELECT id FROM assets WHERE business_id = ? AND kind IN ('product','upload','image','poster') AND mime LIKE 'image/%' AND mime != 'image/svg+xml' ORDER BY created_at DESC LIMIT 8", businessId,
  ).map((a) => a.id);
}

export async function writeSiteContent(b: Business): Promise<SiteContent> {
  const { products, memory } = facts(b);
  const gallery = defaultGallery(b.id);
  if (!llmAvailable()) return demoContent(b, products, gallery, memory);
  const { data } = await structured<Omit<SiteContent, "gallery" | "cta" | "show_map">>({
    system: `You write the text for a one-page website for a local business in India.
Use ONLY the facts provided. Never invent reviews, testimonials, ratings, awards, years in business, certifications, prices, offers, opening hours or menu items.
- services: one entry per product given (same name; price exactly as given or empty string). If there are no products, write 3 general services that follow directly from the business description, with empty price.
- highlights: 3 short reasons to choose them, based only on the description and facts (no numbers you weren't given).
- faq: 3–4 questions answerable from the facts (where are you, how to order or book, contact). No made-up policies.
- hours: only if given in the facts, else empty string.
- Write in ${b.language || "English"}, tone: ${b.tone || "friendly"}. Headline max 8 words; subheadline max 20 words; about 50–90 words.
- seo_title max 60 characters, seo_description max 155 characters.`,
    messages: [{ role: "user", content: JSON.stringify({ business: { name: b.name, industry: b.industry, description: b.description, location: b.location, address: b.address, audience: b.target_audience }, products: products.map(({ name, category, price, description }) => ({ name, category, price, description })), facts: memory }) }],
    schema: {
      type: "object", additionalProperties: false,
      required: ["headline", "subheadline", "about", "services", "highlights", "faq", "hours", "seo_title", "seo_description"],
      properties: {
        headline: { type: "string" }, subheadline: { type: "string" }, about: { type: "string" }, hours: { type: "string" },
        seo_title: { type: "string" }, seo_description: { type: "string" },
        services: { type: "array", items: { type: "object", additionalProperties: false, required: ["name", "description", "price"], properties: { name: { type: "string" }, description: { type: "string" }, price: { type: "string" } } } },
        highlights: { type: "array", items: { type: "object", additionalProperties: false, required: ["title", "text"], properties: { title: { type: "string" }, text: { type: "string" } } } },
        faq: { type: "array", items: { type: "object", additionalProperties: false, required: ["q", "a"], properties: { q: { type: "string" }, a: { type: "string" } } } },
      },
    },
    effort: "low", maxTokens: 8000,
  });
  // Prices must come from the owner's product list, never from the model.
  const priceOf = new Map(products.map((p) => [p.name.toLowerCase(), p.price]));
  data.services = data.services.slice(0, 12).map((s) => ({ ...s, price: priceOf.get(s.name.toLowerCase()) ?? "" }));
  return { ...data, gallery, cta: b.whatsapp ? "whatsapp" : "call", show_map: Boolean(b.address || b.location) };
}

function demoContent(b: Business, products: Product[], gallery: string[], memory: { key: string; value: string }[]): SiteContent {
  const pb = playbookFor(b.industry);
  const name = b.name || "Our business";
  const where = b.location || b.address;
  return {
    headline: name,
    subheadline: b.description ? b.description.split(/(?<=[.!?])\s/)[0].slice(0, 140) : `${pb.label}${where ? ` in ${where}` : ""}`,
    about: b.description || `${name} is a ${pb.label.toLowerCase()} business${where ? ` in ${where}` : ""}. Get in touch to learn more or place an order.`,
    services: products.length
      ? products.slice(0, 12).map((p) => ({ name: p.name, description: p.description, price: p.price }))
      : [{ name: pb.label, description: "Ask us for details and availability.", price: "" }],
    highlights: [
      { title: "Local and trusted", text: where ? `Serving customers in ${where}.` : "Serving customers near you." },
      { title: "Easy to reach", text: b.whatsapp ? "Message us on WhatsApp anytime." : "Call us for quick answers." },
      { title: "Personal service", text: "Talk directly to the owner and team." },
    ],
    faq: [
      ...(where ? [{ q: "Where are you located?", a: b.address || b.location }] : []),
      { q: "How do I order or book?", a: b.whatsapp ? "Tap the WhatsApp button and send us a message." : b.phone ? `Call us on ${b.phone}.` : "Use the contact details on this page." },
    ],
    hours: memory.find((m) => /hour|timing/i.test(m.key))?.value || "", cta: b.whatsapp ? "whatsapp" : "call", show_map: Boolean(where),
    seo_title: `${name}${where ? ` | ${where}` : ""}`.slice(0, 60), seo_description: (b.description || `${name} – ${pb.label}`).slice(0, 155), gallery,
  };
}

export async function generateSite(b: Business): Promise<Website> {
  const content = await writeSiteContent(b);
  const existing = siteForBusiness(b.id);
  if (existing) {
    const keep = parseJson<Partial<SiteContent>>(existing.content, {});
    update("websites", existing.id, { content: { ...content, gallery: keep.gallery?.length ? keep.gallery : content.gallery }, updated_at: now() });
  } else {
    const t = now();
    insert("websites", { id: uid("site_"), business_id: b.id, slug: uniqueSlug(slugify(b.name)), theme: b.industry === "jewellery" ? "elegant" : "classic", content, status: "draft", created_at: t, updated_at: t });
  }
  return siteForBusiness(b.id)!;
}

export function saveSite(b: Business, patch: { content?: SiteContent; theme?: string; slug?: string; status?: string }) {
  const site = siteForBusiness(b.id);
  if (!site) throw new Error("Create the website first");
  const data: Record<string, unknown> = { updated_at: now() };
  if (patch.content) data.content = patch.content;
  if (patch.theme && SITE_THEMES.some((t) => t.id === patch.theme)) data.theme = patch.theme;
  if (patch.slug) data.slug = uniqueSlug(slugify(patch.slug), site.id);
  if (patch.status === "published" || patch.status === "draft") {
    data.status = patch.status;
    if (patch.status === "published") data.published_at = now();
  }
  update("websites", site.id, data);
  const saved = siteForBusiness(b.id)!;
  if (saved.status === "published") publishAssets(b, parseJson<SiteContent>(saved.content, {} as SiteContent));
  return saved;
}

/** Media shown on a published site must be publicly readable. */
function publishAssets(b: Business, c: SiteContent) {
  const ids = [...(c.gallery || []), b.logo_asset_id, ...all<{ image_asset_id: string | null }>("SELECT image_asset_id FROM products WHERE business_id = ?", b.id).map((p) => p.image_asset_id)].filter(Boolean) as string[];
  for (const id of ids) run("UPDATE assets SET is_public = 1 WHERE id = ? AND business_id = ?", id, b.id);
}

/** Everything the renderer needs, with file URLs resolved. */
export function siteRenderData(b: Business, site: Website) {
  const content = parseJson<SiteContent>(site.content, {} as SiteContent);
  const url = (id: string | null) => (id ? get<{ path: string; mime: string }>("SELECT path, mime FROM assets WHERE id = ? AND business_id = ?", id, b.id) : undefined);
  const logo = url(b.logo_asset_id);
  const gallery = (content.gallery || []).map((id) => url(id)).filter((a): a is { path: string; mime: string } => Boolean(a && a.mime.startsWith("image/"))).map((a) => fileUrl(a.path));
  const productImages = Object.fromEntries(all<Product>("SELECT * FROM products WHERE business_id = ?", b.id).map((p) => [p.name.toLowerCase(), p.image_asset_id ? url(p.image_asset_id) : undefined]).filter(([, a]) => a).map(([n, a]) => [n, fileUrl((a as { path: string }).path)]));
  return {
    theme: site.theme, content, logoUrl: logo ? fileUrl(logo.path) : null, gallery, productImages,
    business: { name: b.name, industry: b.industry, phone: b.phone, whatsapp: b.whatsapp, address: b.address, location: b.location, colors: parseJson(b.colors, { primary: "#E11D48", secondary: "#1F1147", accent: "#F5C542" }) },
  };
}
export type SiteRenderData = ReturnType<typeof siteRenderData>;
