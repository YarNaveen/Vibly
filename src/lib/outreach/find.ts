import crypto from "node:crypto";
import { env } from "../config";
import { detectIndustry } from "../playbooks";

/**
 * Lead discovery. Real mode uses the official Google Places API (New) Text Search; we never
 * scrape Google Maps or directories. Emails are only taken from the business's own public
 * website. Demo mode returns clearly-labelled sample businesses with .test emails so the full
 * pipeline can be tried without keys and without contacting anyone real.
 */

export type FoundBusiness = {
  place_id: string; name: string; category: string; industry: string; address: string; area: string; phone: string;
  website: string; maps_url: string; rating: number | null; reviews: number | null; demo: boolean;
};
export type Enrichment = { email: string; socials: Record<string, string>; gaps: string[]; score: number };

const FIELDS = [
  "places.id", "places.displayName", "places.formattedAddress", "places.shortFormattedAddress", "places.nationalPhoneNumber",
  "places.internationalPhoneNumber", "places.websiteUri", "places.googleMapsUri", "places.rating", "places.userRatingCount",
  "places.primaryTypeDisplayName", "places.businessStatus", "nextPageToken",
].join(",");

type Place = {
  id: string; displayName?: { text: string }; formattedAddress?: string; shortFormattedAddress?: string; nationalPhoneNumber?: string;
  internationalPhoneNumber?: string; websiteUri?: string; googleMapsUri?: string; rating?: number; userRatingCount?: number;
  primaryTypeDisplayName?: { text: string }; businessStatus?: string;
};

export async function findBusinesses(query: string, location: string, limit: number): Promise<FoundBusiness[]> {
  limit = Math.max(1, Math.min(60, limit));
  if (!env.placesKey) return demoBusinesses(query, location, limit);
  const out: FoundBusiness[] = [];
  let pageToken: string | undefined;
  do {
    const res = await fetch("https://places.googleapis.com/v1/places:searchText", {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-Goog-Api-Key": env.placesKey, "X-Goog-FieldMask": FIELDS },
      body: JSON.stringify({ textQuery: `${query} in ${location}`, pageSize: Math.min(20, limit - out.length), ...(pageToken ? { pageToken } : {}) }),
    });
    const json = (await res.json().catch(() => ({}))) as { places?: Place[]; nextPageToken?: string; error?: { message?: string } };
    if (!res.ok) throw new Error(`Google Places: ${json.error?.message || res.status}`);
    for (const p of json.places || []) {
      if (p.businessStatus && p.businessStatus !== "OPERATIONAL") continue;
      const name = p.displayName?.text || "";
      const category = p.primaryTypeDisplayName?.text || query;
      out.push({
        place_id: p.id, name, category, industry: detectIndustry(`${category} ${name} ${query}`) || "general",
        address: p.formattedAddress || "", area: p.shortFormattedAddress || location, phone: p.internationalPhoneNumber || p.nationalPhoneNumber || "",
        website: p.websiteUri || "", maps_url: p.googleMapsUri || "", rating: p.rating ?? null, reviews: p.userRatingCount ?? null, demo: false,
      });
    }
    pageToken = json.nextPageToken;
  } while (pageToken && out.length < limit);
  return out.slice(0, limit);
}

/* ------------------------------- Enrichment ------------------------------- */

const EMAIL_RE = /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi;
const BAD_EMAIL = /\.(png|jpe?g|gif|webp|svg)$|example\.|sentry|wixpress|domain\.com|email\.com|@2x|godaddy|yourdomain/i;

/** Blocks obvious internal targets: the website URL comes from a third party. */
function safeUrl(raw: string): URL | null {
  try {
    const u = new URL(raw);
    if (!/^https?:$/.test(u.protocol) || (u.port && !["80", "443"].includes(u.port))) return null;
    const h = u.hostname.toLowerCase();
    if (h === "localhost" || h.endsWith(".local") || h.endsWith(".internal") || /^\[|^(10|127|0)\.|^192\.168\.|^169\.254\.|^172\.(1[6-9]|2\d|3[01])\./.test(h)) return null;
    return u;
  } catch {
    return null;
  }
}

async function fetchPage(url: URL): Promise<string> {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), 8000);
  try {
    const res = await fetch(url, { signal: ctrl.signal, redirect: "follow", headers: { "User-Agent": "Mozilla/5.0 (compatible; NFCMarketingMitraBot/1.0)", Accept: "text/html" } });
    if (!res.ok || !(res.headers.get("content-type") || "").includes("text/html")) return "";
    const text = await res.text();
    return text.slice(0, 600_000);
  } catch {
    return "";
  } finally {
    clearTimeout(t);
  }
}

function emailsIn(html: string): string[] {
  const found = new Set<string>();
  for (const m of html.matchAll(/mailto:([^"'?>\s]+)/gi)) found.add(decodeURIComponent(m[1]).toLowerCase());
  for (const m of html.matchAll(EMAIL_RE)) found.add(m[0].toLowerCase());
  return [...found].filter((e) => !BAD_EMAIL.test(e) && e.length < 80);
}

export async function enrich(b: FoundBusiness): Promise<Enrichment> {
  const socials: Record<string, string> = {};
  let email = "";
  let siteOk = false;
  if (b.demo) {
    email = `hello@${b.name.toLowerCase().replace(/[^a-z0-9]+/g, "")}.test`;
    siteOk = Boolean(b.website);
  } else if (b.website) {
    const url = safeUrl(b.website);
    if (url) {
      const home = await fetchPage(url);
      siteOk = home.length > 500;
      const emails = emailsIn(home);
      for (const m of home.matchAll(/https?:\/\/(?:www\.)?(instagram|facebook|youtube|wa\.me|api\.whatsapp)\.[^"'\s<>]+/gi)) {
        const k = m[1].toLowerCase().startsWith("wa") || m[1].toLowerCase().includes("whatsapp") ? "whatsapp" : m[1].toLowerCase();
        socials[k] ??= m[0];
      }
      if (!emails.length) {
        const contact = [...home.matchAll(/href=["']([^"']*contact[^"']*)["']/gi)].map((m) => m[1])[0];
        const cu = contact ? safeUrl(new URL(contact, url).toString()) : null;
        if (cu && cu.hostname === url.hostname) emails.push(...emailsIn(await fetchPage(cu)));
      }
      // Prefer an address on the business's own domain.
      const domain = url.hostname.replace(/^www\./, "");
      email = emails.find((e) => e.endsWith("@" + domain)) || emails[0] || "";
    }
  }

  // Gaps = where our services help. Score = how good a fit this business is (0-100).
  const gaps: string[] = [];
  let score = 30;
  if (!b.website) { gaps.push("No website"); score += 25; } else if (!siteOk) { gaps.push("Website not loading or outdated"); score += 15; }
  if (!socials.instagram && !b.demo) { gaps.push("No Instagram linked"); score += 10; }
  if (b.reviews != null && b.reviews < 50) { gaps.push(`Only ${b.reviews} Google reviews`); score += 10; }
  if (b.rating != null && b.rating >= 4.2) score += 10; // good businesses with weak marketing convert best
  if (email) score += 10; else gaps.push("No public email (contact manually)");
  if (b.phone) score += 5;
  return { email, socials, gaps, score: Math.min(100, score) };
}

/* ---------------------------------- Demo ---------------------------------- */

const DEMO_NAMES: Record<string, string[]> = {
  restaurant: ["Spice Route Kitchen", "Annapurna Tiffins", "Biryani Junction", "Cafe Monsoon", "Andhra Ruchulu", "The Dosa House", "Tandoor Tales", "Green Leaf Veg"],
  jewellery: ["Sri Lakshmi Jewellers", "Kalyan Gold Palace", "Rajeshwari Pearls", "Navratna Jewels", "Swarna Mahal", "Heritage Gold House"],
  salon: ["Glow Beauty Studio", "Mirror Unisex Salon", "Bliss Spa & Salon", "Naturals Hair Lounge", "Rose Bridal Studio"],
  gym: ["Iron Core Fitness", "FitZone Gym", "Pulse CrossFit", "Power House Gym"],
  fashion: ["Kanchi Silks", "Trendz Boutique", "Ethnic Threads", "Urban Closet"],
  general: ["City Mobiles", "Sai Opticals", "Bright Smile Dental", "Quick Print Hub", "Royal Furniture", "Sunrise Bakery"],
};

function demoBusinesses(query: string, location: string, limit: number): FoundBusiness[] {
  const industry = detectIndustry(query) || (/salon|spa|beauty/i.test(query) ? "salon" : /gym|fitness/i.test(query) ? "gym" : /boutique|saree|cloth|fashion/i.test(query) ? "fashion" : "general");
  const names = DEMO_NAMES[industry] || DEMO_NAMES.general;
  const n = Math.min(limit, names.length);
  return Array.from({ length: n }, (_, i) => {
    const seed = crypto.createHash("md5").update(`${names[i]}${location}`).digest();
    return {
      place_id: `demo_${crypto.createHash("md5").update(`${names[i]}|${location}`).digest("hex").slice(0, 16)}`,
      name: `${names[i]} (sample)`, category: query, industry, address: `${10 + seed[0]}, Main Road, ${location}`, area: location,
      phone: `+91 9${String(100000000 + seed.readUInt32BE(0) % 899999999).slice(0, 9)}`, website: i % 3 === 0 ? `https://${names[i].toLowerCase().replace(/[^a-z0-9]+/g, "")}.test` : "",
      maps_url: "", rating: Math.round((3.6 + (seed[1] % 14) / 10) * 10) / 10, reviews: 8 + (seed[2] % 300), demo: true,
    };
  });
}
