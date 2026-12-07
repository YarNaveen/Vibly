"use client";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useMemo, useState } from "react";
import { Check, ExternalLink, Globe, ImagePlus, Loader2, Palette, Plus, RefreshCw, Sparkles, Trash2, Type } from "lucide-react";
import { api, useApi } from "@/lib/client";
import { Button, Card, Field, Input, PageHeader, Select, Tabs, Textarea, cx, useToast } from "@/components/ui";
import { SiteView } from "@/components/site-view";
import { FOCUS_MODE } from "@/lib/focus";
import type { SiteContent, SiteRenderData, SiteTheme } from "@/lib/websites";

type Media = { id: string; url: string; title: string; kind: string };
type Site = { id: string; slug: string; theme: SiteTheme; status: "draft" | "published"; updated_at: string; content: SiteContent };
type Data = { site: Site | null; render: SiteRenderData | null; media: Media[]; themes: { id: SiteTheme; name: string }[]; ready: boolean };

export default function WebsitePage() {
  return <Suspense><WebsiteInner /></Suspense>;
}

function WebsiteInner() {
  const d = useApi<Data>("/api/website");
  const toast = useToast();
  const welcome = useSearchParams().get("welcome") === "1";
  const [building, setBuilding] = useState(false);

  const build = async () => {
    setBuilding(true);
    try {
      d.setData(await api<Data>("/api/website", { method: "POST" }));
      toast("Website draft ready. Review it and publish when you're happy.", "ok");
    } catch (e) {
      toast(e instanceof Error ? e.message : "Couldn't build the website", "error");
    } finally {
      setBuilding(false);
    }
  };

  return (
    <div className="mx-auto max-w-[1500px]">
      <PageHeader title="Website" subtitle="A one-page website for your business, written by AI from your details" icon={<Globe className="size-5" />} />
      {welcome && (
        <div className="page-in mb-5 flex flex-wrap items-center gap-4 rounded-3xl bg-[#232825] p-5 text-white">
          <div className="flex-1">
            <p className="text-[18px] font-medium">Welcome! Your workspace is ready 🎉</p>
            <p className="mt-1 text-sm text-white/70">Next: add your logo and real product photos. They appear on your website, posters and videos.</p>
          </div>
          <Link href="/brand" className="rounded-full bg-white px-5 py-2.5 text-sm font-medium text-[#232825]">Add logo & photos</Link>
          {!FOCUS_MODE && <Link href="/create/poster" className="rounded-full bg-white/15 px-5 py-2.5 text-sm font-medium">Make my first poster</Link>}
        </div>
      )}
      {!d.data ? (
        <div className="grid h-[50vh] place-items-center"><Loader2 className="size-6 animate-spin text-muted" /></div>
      ) : !d.data.site ? (
        <Card className="flex flex-col items-center px-6 py-20 text-center">
          <span className="grid size-16 place-items-center rounded-full bg-[#232825] text-white"><Globe className="size-7" /></span>
          <p className="mt-5 text-[26px] font-medium tracking-[-0.02em]">Build your website in one click</p>
          <p className="mt-2 max-w-md text-[15px] text-muted">AI writes it from your business profile, products and photos. It only uses facts you gave us, and you can edit everything before publishing.</p>
          {d.data.ready ? (
            <Button size="lg" className="mt-7" loading={building} icon={<Sparkles className="size-4" />} onClick={() => void build()}>Build my website</Button>
          ) : (
            <Link href="/brand" className="mt-7 rounded-full bg-brand px-6 py-3 text-sm font-medium text-white">Add your business details first</Link>
          )}
        </Card>
      ) : (
        <Editor key={d.data.site.updated_at} data={d.data as Data & { site: Site; render: SiteRenderData }} onSaved={(x) => d.setData(x)} onRebuild={() => void build()} rebuilding={building} />
      )}
    </div>
  );
}

function Editor({ data, onSaved, onRebuild, rebuilding }: { data: Data & { site: Site; render: SiteRenderData }; onSaved: (d: Data) => void; onRebuild: () => void; rebuilding: boolean }) {
  const toast = useToast();
  const [tab, setTab] = useState<"content" | "design" | "photos">("content");
  const [c, setC] = useState<SiteContent>(data.site.content);
  const [theme, setTheme] = useState<SiteTheme>(data.site.theme);
  const [slug, setSlug] = useState(data.site.slug);
  const [saving, setSaving] = useState<"save" | "publish" | null>(null);
  const dirty = JSON.stringify(c) !== JSON.stringify(data.site.content) || theme !== data.site.theme || slug !== data.site.slug;
  const published = data.site.status === "published";
  const liveUrl = `/site/${data.site.slug}`;

  const preview = useMemo<SiteRenderData>(() => {
    const byId = new Map(data.media.map((m) => [m.id, m.url]));
    return { ...data.render, theme, content: c, gallery: c.gallery.map((id) => byId.get(id)).filter((u): u is string => Boolean(u)) };
  }, [data, c, theme]);

  const save = async (status?: "published" | "draft") => {
    setSaving(status ? "publish" : "save");
    try {
      const r = await api<Data>("/api/website", { method: "PATCH", body: { content: c, theme, slug, ...(status ? { status } : {}) } });
      onSaved(r);
      toast(status === "published" ? "Your website is live!" : status === "draft" ? "Website unpublished" : "Saved", "ok");
    } catch (e) {
      toast(e instanceof Error ? e.message : "Couldn't save", "error");
    } finally {
      setSaving(null);
    }
  };

  const upd = <K extends keyof SiteContent>(k: K, v: SiteContent[K]) => setC({ ...c, [k]: v });
  const listUpd = <K extends "services" | "highlights" | "faq">(k: K, i: number, patch: Partial<SiteContent[K][number]>) =>
    upd(k, c[k].map((x, j) => (j === i ? { ...x, ...patch } : x)) as SiteContent[K]);
  const listDel = (k: "services" | "highlights" | "faq", i: number) => upd(k, c[k].filter((_, j) => j !== i) as never);

  return (
    <div className="grid gap-4 xl:grid-cols-[430px_1fr]">
      <div className="space-y-4">
        <Card className="p-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className={cx("flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium", published ? "bg-emerald-100 text-emerald-800" : "bg-panel-2 text-muted")}>
              <span className={cx("size-1.5 rounded-full", published ? "bg-emerald-500" : "bg-muted")} />{published ? "Live" : "Draft"}
            </span>
            {published && <a href={liveUrl} target="_blank" rel="noreferrer" className="flex items-center gap-1 truncate text-sm font-medium hover:underline">{liveUrl}<ExternalLink className="size-3.5" /></a>}
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            <Button variant="dark" loading={saving === "publish"} icon={<Check className="size-4" />} onClick={() => void save("published")}>{published ? (dirty ? "Save & update live site" : "Published") : "Publish website"}</Button>
            {dirty && <Button variant="secondary" loading={saving === "save"} onClick={() => void save()}>Save draft</Button>}
            {published && !dirty && <Button variant="ghost" onClick={() => void save("draft")}>Unpublish</Button>}
          </div>
        </Card>

        <Tabs value={tab} onChange={setTab} items={[{ value: "content", label: <span className="flex items-center gap-1.5"><Type className="size-4" />Text</span> }, { value: "design", label: <span className="flex items-center gap-1.5"><Palette className="size-4" />Design</span> }, { value: "photos", label: <span className="flex items-center gap-1.5"><ImagePlus className="size-4" />Photos</span> }]} />

        {tab === "content" && (
          <Card className="space-y-4 p-5">
            <Field label="Headline"><Input value={c.headline} onChange={(e) => upd("headline", e.target.value)} /></Field>
            <Field label="Subheadline"><Textarea value={c.subheadline} onChange={(e) => upd("subheadline", e.target.value)} className="min-h-[70px]" /></Field>
            <Field label="About"><Textarea value={c.about} onChange={(e) => upd("about", e.target.value)} className="min-h-[120px]" /></Field>
            <Group title="Products & services" onAdd={() => upd("services", [...c.services, { name: "", description: "", price: "" }])}>
              {c.services.map((s, i) => (
                <Row key={i} onDelete={() => listDel("services", i)}>
                  <div className="flex gap-2"><Input placeholder="Name" value={s.name} onChange={(e) => listUpd("services", i, { name: e.target.value })} /><Input placeholder="Price" className="w-28" value={s.price} onChange={(e) => listUpd("services", i, { price: e.target.value })} /></div>
                  <Input placeholder="Description" value={s.description} onChange={(e) => listUpd("services", i, { description: e.target.value })} />
                </Row>
              ))}
            </Group>
            <Group title="Why choose us" onAdd={c.highlights.length < 3 ? () => upd("highlights", [...c.highlights, { title: "", text: "" }]) : undefined}>
              {c.highlights.map((h, i) => (
                <Row key={i} onDelete={() => listDel("highlights", i)}>
                  <Input placeholder="Title" value={h.title} onChange={(e) => listUpd("highlights", i, { title: e.target.value })} />
                  <Input placeholder="Text" value={h.text} onChange={(e) => listUpd("highlights", i, { text: e.target.value })} />
                </Row>
              ))}
            </Group>
            <Group title="Questions" onAdd={() => upd("faq", [...c.faq, { q: "", a: "" }])}>
              {c.faq.map((f, i) => (
                <Row key={i} onDelete={() => listDel("faq", i)}>
                  <Input placeholder="Question" value={f.q} onChange={(e) => listUpd("faq", i, { q: e.target.value })} />
                  <Textarea placeholder="Answer" value={f.a} onChange={(e) => listUpd("faq", i, { a: e.target.value })} className="min-h-[60px]" />
                </Row>
              ))}
            </Group>
            <Field label="Opening hours"><Input value={c.hours} placeholder="Mon–Sat, 10am–9pm" onChange={(e) => upd("hours", e.target.value)} /></Field>
            <Button variant="secondary" loading={rebuilding} icon={<RefreshCw className="size-4" />} onClick={onRebuild} className="w-full">Rewrite all text with AI</Button>
          </Card>
        )}

        {tab === "design" && (
          <Card className="space-y-5 p-5">
            <div>
              <p className="mb-2 text-[13px] font-medium">Style</p>
              <div className="grid grid-cols-3 gap-2">
                {data.themes.map((t) => (
                  <button key={t.id} onClick={() => setTheme(t.id)} className={cx("rounded-2xl border p-3 text-left text-sm transition", theme === t.id ? "border-ink bg-panel-2" : "border-line hover:border-ink/30")}>
                    <span className={cx("mb-2 block h-12 rounded-xl", t.id === "classic" ? "bg-[#faf8f4] ring-1 ring-line" : t.id === "bold" ? "bg-[#0f1110]" : "bg-[#f6f1e7] ring-1 ring-line")} />{t.name}
                  </button>
                ))}
              </div>
            </div>
            <Field label="Main button">
              <Select value={c.cta} onChange={(e) => upd("cta", e.target.value as SiteContent["cta"])}>
                <option value="whatsapp">Chat on WhatsApp</option><option value="call">Call now</option>
              </Select>
            </Field>
            <label className="flex items-center gap-3 text-sm"><input type="checkbox" className="size-4 accent-[#232825]" checked={c.show_map} onChange={(e) => upd("show_map", e.target.checked)} />Show Google Map</label>
            <Field label="Website address" hint="Lowercase letters, numbers and dashes">
              <div className="flex items-center gap-2"><span className="text-sm text-muted">/site/</span><Input value={slug} onChange={(e) => setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "-"))} /></div>
            </Field>
            <Field label="Google search title"><Input value={c.seo_title} maxLength={70} onChange={(e) => upd("seo_title", e.target.value)} /></Field>
            <Field label="Google search description"><Textarea value={c.seo_description} maxLength={160} onChange={(e) => upd("seo_description", e.target.value)} className="min-h-[70px]" /></Field>
            <p className="text-xs text-muted">Colours and logo come from <Link href="/brand" className="underline">Brand Studio</Link>.</p>
          </Card>
        )}

        {tab === "photos" && (
          <Card className="p-5">
            <p className="text-sm text-muted">Pick the photos to show. The first one is the large photo at the top.</p>
            {data.media.length === 0 ? (
              <p className="mt-4 rounded-2xl bg-panel-2 p-4 text-sm">No photos yet. <Link href="/brand" className="font-medium underline">Upload product photos</Link>{!FOCUS_MODE && <> or <Link href="/studio" className="font-medium underline">create images in AI Studio</Link></>}.</p>
            ) : (
              <div className="mt-4 grid grid-cols-3 gap-2">
                {data.media.map((m) => {
                  const idx = c.gallery.indexOf(m.id);
                  return (
                    <button key={m.id} onClick={() => upd("gallery", idx >= 0 ? c.gallery.filter((x) => x !== m.id) : [...c.gallery, m.id].slice(0, 12))} className={cx("relative aspect-square overflow-hidden rounded-xl ring-2 transition", idx >= 0 ? "ring-ink" : "ring-transparent hover:ring-line")}>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={m.url} alt={m.title} className="size-full object-cover" />
                      {idx >= 0 && <span className="absolute right-1.5 top-1.5 grid size-6 place-items-center rounded-full bg-[#232825] text-xs font-semibold text-white">{idx + 1}</span>}
                    </button>
                  );
                })}
              </div>
            )}
          </Card>
        )}
      </div>

      <div className="overflow-hidden rounded-3xl border border-line bg-panel">
        <div className="flex items-center gap-2 border-b border-line px-4 py-3">
          <span className="flex gap-1.5">{[0, 1, 2].map((i) => <span key={i} className="size-3 rounded-full bg-line" />)}</span>
          <span className="mx-auto truncate rounded-full bg-panel-2 px-4 py-1 text-xs text-muted">yoursite/site/{slug}</span>
          {dirty && <span className="text-xs text-amber-600">Unsaved changes</span>}
        </div>
        <div className="h-[78vh] overflow-y-auto">
          <SiteView data={preview} preview />
        </div>
      </div>
    </div>
  );
}

function Group({ title, onAdd, children }: { title: string; onAdd?: () => void; children: React.ReactNode }) {
  return (
    <div>
      <div className="mb-2 flex items-center justify-between"><p className="text-[13px] font-medium">{title}</p>{onAdd && <button onClick={onAdd} className="flex items-center gap-1 rounded-full px-2 py-1 text-xs font-medium hover:bg-panel-2"><Plus className="size-3.5" />Add</button>}</div>
      <div className="space-y-2">{children}</div>
    </div>
  );
}
function Row({ children, onDelete }: { children: React.ReactNode; onDelete: () => void }) {
  return (
    <div className="group relative space-y-2 rounded-2xl bg-panel-2 p-3 pr-10">
      {children}
      <button onClick={onDelete} className="absolute right-2 top-3 grid size-7 place-items-center rounded-full text-muted hover:bg-panel hover:text-red-600" aria-label="Remove"><Trash2 className="size-3.5" /></button>
    </div>
  );
}
