import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { get, parseJson } from "@/lib/db";
import type { Business } from "@/lib/auth";
import { siteRenderData, type SiteContent, type Website } from "@/lib/websites";
import { SiteView } from "@/components/site-view";

export const dynamic = "force-dynamic";

function load(slug: string) {
  const site = get<Website>("SELECT * FROM websites WHERE slug = ? AND status = 'published'", slug);
  const business = site ? get<Business>("SELECT * FROM businesses WHERE id = ?", site.business_id) : undefined;
  return site && business ? { site, business } : null;
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const found = load((await params).slug);
  if (!found) return { title: "Not found" };
  const c = parseJson<SiteContent>(found.site.content, {} as SiteContent);
  return { title: c.seo_title || found.business.name, description: c.seo_description };
}

export default async function PublicSite({ params }: { params: Promise<{ slug: string }> }) {
  const found = load((await params).slug);
  if (!found) notFound();
  return <SiteView data={siteRenderData(found.business, found.site)} />;
}
