import { authed, body, HttpError } from "@/lib/api";
import { all, parseJson } from "@/lib/db";
import { fileUrl } from "@/lib/storage";
import { generateSite, saveSite, siteForBusiness, siteRenderData, SITE_THEMES, type SiteContent } from "@/lib/websites";

function payload(business: Parameters<typeof siteRenderData>[0]) {
  const site = siteForBusiness(business.id);
  const media = all<{ id: string; path: string; title: string; kind: string }>(
    "SELECT id, path, title, kind FROM assets WHERE business_id = ? AND mime LIKE 'image/%' AND mime != 'image/svg+xml' ORDER BY created_at DESC LIMIT 60", business.id,
  ).map((a) => ({ id: a.id, url: fileUrl(a.path), title: a.title, kind: a.kind }));
  return {
    site: site ? { ...site, content: parseJson<SiteContent>(site.content, {} as SiteContent) } : null,
    render: site ? siteRenderData(business, site) : null,
    media, themes: SITE_THEMES,
    ready: Boolean(business.name),
  };
}

export const GET = authed(({ business }) => payload(business));

/** Create (or rewrite) the website text from the business profile. */
export const POST = authed(async ({ business }) => {
  if (!business.name) throw new HttpError(400, "Add your business name in Brand Studio first");
  await generateSite(business);
  return payload(business);
});

export const PATCH = authed(async ({ business, req }) => {
  const b = await body<{ content?: SiteContent; theme?: string; slug?: string; status?: string }>(req);
  if (b.content) {
    const c = b.content;
    if (typeof c.headline !== "string" || !Array.isArray(c.services) || !Array.isArray(c.faq) || !Array.isArray(c.highlights) || !Array.isArray(c.gallery)) throw new HttpError(400, "Invalid website content");
    const own = new Set(all<{ id: string }>("SELECT id FROM assets WHERE business_id = ?", business.id).map((a) => a.id));
    c.gallery = c.gallery.filter((id) => typeof id === "string" && own.has(id)).slice(0, 12);
  }
  try {
    saveSite(business, b);
  } catch (e) {
    throw new HttpError(400, e instanceof Error ? e.message : "Could not save");
  }
  return payload(business);
});
