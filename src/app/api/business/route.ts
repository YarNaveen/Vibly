import { authed, body, str, HttpError } from "@/lib/api";
import { all, get, now, parseJson, update, insert, uid, run, audit } from "@/lib/db";
import { fileUrl, type Asset } from "@/lib/storage";
import { INDUSTRIES } from "@/lib/playbooks";

const TEXT_FIELDS = ["name", "description", "location", "address", "phone", "whatsapp", "website", "target_audience", "language", "tone"] as const;

export const GET = authed(({ business }) => {
  const products = all<{ id: string; name: string; category: string; price: string; description: string; image_asset_id: string | null }>("SELECT * FROM products WHERE business_id = ? ORDER BY created_at DESC", business.id).map((p) => {
    const a = p.image_asset_id ? get<Asset>("SELECT path FROM assets WHERE id = ?", p.image_asset_id) : undefined;
    return { ...p, image_url: a ? fileUrl(a.path) : null };
  });
  const memory = all("SELECT * FROM business_memory WHERE business_id = ? ORDER BY created_at DESC", business.id);
  const logo = business.logo_asset_id ? get<Asset>("SELECT path FROM assets WHERE id = ?", business.logo_asset_id) : undefined;
  return {
    business: { ...business, platforms: parseJson(business.platforms, []), colors: parseJson(business.colors, {}), fonts: parseJson(business.fonts, {}), logo_url: logo ? fileUrl(logo.path) : null },
    products, memory, industries: INDUSTRIES,
  };
});

export const PUT = authed(async ({ business, req, user }) => {
  const b = await body(req);
  const patch: Record<string, unknown> = {};
  for (const f of TEXT_FIELDS) if (typeof b[f] === "string") patch[f] = str(b[f], 1000);
  if (typeof b.industry === "string") {
    if (!INDUSTRIES.some((i) => i.id === b.industry)) throw new HttpError(400, "Unknown industry");
    patch.industry = b.industry;
  }
  if (Array.isArray(b.platforms)) patch.platforms = b.platforms.filter((x): x is string => typeof x === "string").slice(0, 10);
  if (b.colors && typeof b.colors === "object") {
    const c = b.colors as Record<string, unknown>;
    const hex = (v: unknown, d: string) => (typeof v === "string" && /^#[0-9a-f]{6}$/i.test(v) ? v : d);
    const cur = parseJson<Record<string, string>>(business.colors, {});
    patch.colors = { primary: hex(c.primary, cur.primary), secondary: hex(c.secondary, cur.secondary), accent: hex(c.accent, cur.accent) };
  }
  if (b.fonts && typeof b.fonts === "object") {
    const f = b.fonts as Record<string, unknown>;
    patch.fonts = { heading: str(f.heading, 60) || "Playfair Display", body: str(f.body, 60) || "Inter" };
  }
  if (typeof b.logo_asset_id === "string" || b.logo_asset_id === null) {
    if (b.logo_asset_id && !get("SELECT id FROM assets WHERE id = ? AND business_id = ?", b.logo_asset_id as string, business.id)) throw new HttpError(404, "Logo not found");
    patch.logo_asset_id = b.logo_asset_id;
  }
  if (typeof b.onboarding_complete === "boolean") patch.onboarding_complete = b.onboarding_complete;
  patch.updated_at = now();
  update("businesses", business.id, patch);
  audit("user", "business.update", user.id, business.id, Object.keys(patch));

  // Business memory: approved facts the agents may use (offers, preferences, policies).
  if (b.memory && typeof b.memory === "object") {
    const m = b.memory as Record<string, unknown>;
    if (m.delete && typeof m.delete === "string") run("DELETE FROM business_memory WHERE id = ? AND business_id = ?", m.delete, business.id);
    else if (str(m.key) && str(m.value)) insert("business_memory", { id: uid("mem_"), business_id: business.id, kind: str(m.kind, 40) || "fact", key: str(m.key, 120), value: str(m.value, 1000), verified: true, source: "owner", created_at: now() });
  }
  return { ok: true };
});
