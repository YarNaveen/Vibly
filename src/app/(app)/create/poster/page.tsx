"use client";
import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { Palette, Wand2, ImagePlus, Sparkles, Download, Save, ShieldCheck, AlertTriangle, RefreshCw, Layers, Type, X } from "lucide-react";
import { api, uploadFile, waitForJob, download, type AssetView, type Brief, type JobView } from "@/lib/client";
import { useMe } from "@/components/shell";
import { PosterCanvas, TEMPLATES, FORMATS, FONT_OPTIONS, exportPoster, templateById, type FormatId, type PosterData } from "@/components/poster/engine";
import { AssetPicker } from "@/components/assets";
import { Button, Card, Field, Input, Select, Textarea, Badge, Spinner, cx, useToast } from "@/components/ui";
import { IdeaChip, StepTitle } from "@/components/glass";
import { AgentHero } from "@/components/agent";
import { EnginePicker } from "@/components/engine-picker";

const POSTER_IDEAS = [
  { emoji: "🪔", label: "Festival offer", goal: "Festive season offer", style: "festive, rich colours, warm lights" },
  { emoji: "🏷️", label: "Flash sale", goal: "Weekend flash sale", style: "bold, high contrast, urgent" },
  { emoji: "✨", label: "New launch", goal: "New collection launch", style: "premium, elegant, minimal" },
  { emoji: "🎉", label: "Grand opening", goal: "Grand opening of our new store", style: "celebratory, bright" },
  { emoji: "💬", label: "Testimonial", goal: "Happy customer review", style: "clean, trustworthy" },
];

type Variant = { headline: string; subheadline: string; offer: string; cta: string; caption: string; hashtags: string[]; image_prompt: string; qc: { ok: boolean; issues: string[] } };
const INDUSTRY_TEMPLATE: Record<string, string> = { jewellery: "luxe", restaurant: "splash", fashion: "bold", real_estate: "estate", gym: "bold", salon: "minimal", general: "minimal" };

function PosterStudio() {
  const { me, refresh } = useMe();
  const params = useSearchParams();
  const router = useRouter();
  const toast = useToast();
  const b = me.business;
  const campaignId = params.get("campaignId");
  const canvasRef = useRef<HTMLDivElement>(null);
  const qcAcknowledged = useRef(false);

  const [template, setTemplate] = useState(params.get("template") || INDUSTRY_TEMPLATE[b.industry] || "luxe");
  const [format, setFormat] = useState<FormatId>((params.get("format") as FormatId) || "4:5");
  const [data, setData] = useState<PosterData>({
    headline: "", subheadline: "", offer: "", cta: "Visit us today", badge: "", businessName: b.name || "Your Business",
    contact: [b.location, b.phone].filter(Boolean).join(" · "), logoUrl: b.logo_url, productUrl: null, backgroundUrl: null,
    colors: b.colors?.primary ? b.colors : { primary: "#E11D74", secondary: "#1F1147", accent: "#F5C542" },
    headingFont: b.fonts?.heading || "Playfair Display", bodyFont: b.fonts?.body || "Inter",
  });
  const [brief, setBrief] = useState({ goal: "", product: "", offer: "", style: "", language: b.language });
  const [variants, setVariants] = useState<Variant[]>([]);
  const [caption, setCaption] = useState("");
  const [bgPrompt, setBgPrompt] = useState("");
  const [bgJob, setBgJob] = useState<JobView | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [picker, setPicker] = useState<null | "product" | "background">(null);
  const [qc, setQc] = useState<{ ok: boolean; issues: string[] } | null>(null);
  const [tab, setTab] = useState<"content" | "design">("content");

  const set = <K extends keyof PosterData>(k: K, v: PosterData[K]) => setData((d) => ({ ...d, [k]: v }));

  // Prefill from campaign brief or an existing poster (revision).
  useEffect(() => {
    if (campaignId) {
      void api<{ campaign: { brief: Brief } }>(`/api/campaigns/${campaignId}`).then(({ campaign }) => {
        const br = campaign.brief;
        setBrief((x) => ({ ...x, goal: br.goal || br.title, product: br.products, offer: br.offer, style: br.style, language: br.language || x.language }));
        setData((d) => ({ ...d, offer: br.offer || d.offer, badge: br.occasion || d.badge, headline: d.headline || br.title }));
      });
    }
    const assetId = params.get("asset");
    if (assetId) {
      void api<{ asset: AssetView }>(`/api/assets/${assetId}`).then(({ asset }) => {
        const m = asset.meta as { template?: string; format?: FormatId; data?: PosterData; caption?: string };
        if (m.template) setTemplate(m.template);
        if (m.format) setFormat(m.format);
        if (m.data) setData(m.data);
        if (m.caption) setCaption(m.caption);
      });
    }
  }, [campaignId, params]);

  const writeCopy = async () => {
    setBusy("copy");
    try {
      const r = await api<{ variants: Variant[] }>("/api/generate/copy", { body: { ...brief, count: 3 } });
      setVariants(r.variants);
      if (r.variants[0]) applyVariant(r.variants[0]);
      void refresh();
    } catch (e) {
      toast(e instanceof Error ? e.message : "Copy generation failed", "error");
    } finally {
      setBusy(null);
    }
  };
  const applyVariant = (v: Variant) => {
    setData((d) => ({ ...d, headline: v.headline, subheadline: v.subheadline, offer: v.offer || d.offer, cta: v.cta || d.cta }));
    setCaption(`${v.caption}\n\n${v.hashtags.join(" ")}`);
    setBgPrompt(v.image_prompt);
    setQc(v.qc);
  };

  const generateBackground = async () => {
    const prompt = bgPrompt || `${brief.style || "premium"} background for ${brief.product || b.description || "a local business"} advertisement, no text, empty space for typography`;
    setBusy("bg");
    try {
      const aspect = format === "16:9" ? "16:9" : format === "9:16" ? "9:16" : format === "4:5" ? "4:5" : "1:1";
      const { job } = await api<{ job: JobView }>("/api/generate/image", { body: { prompt, aspect, campaignId, title: "Poster background" } });
      setBgJob(job);
      const done = job.status === "succeeded" || job.status === "failed" ? job : await waitForJob(job.id, setBgJob);
      if (done.status === "failed") throw new Error(done.error || "Background generation failed");
      if (done.asset) set("backgroundUrl", done.asset.url);
      void refresh();
    } catch (e) {
      toast(e instanceof Error ? e.message : "Background failed", "error");
    } finally {
      setBusy(null);
      setBgJob(null);
    }
  };

  const runQc = async () => {
    const r = await api<{ ok: boolean; issues: string[] }>("/api/generate/qc", { body: { texts: [data.headline, data.subheadline, data.offer, data.cta, data.contact, caption], verified: [brief.offer] } });
    setQc(r);
    return r;
  };

  const exportBlob = async (type: "png" | "jpeg" = "png") => {
    if (!canvasRef.current) throw new Error("Canvas not ready");
    return exportPoster(canvasRef.current, format, type);
  };

  const save = async () => {
    setBusy("save");
    try {
      const check = await runQc();
      if (!check.ok && !qcAcknowledged.current) {
        qcAcknowledged.current = true;
        toast(`Quality check found ${check.issues.length} issue(s) — review them below, then click Save again to save anyway.`, "info");
        return;
      }
      qcAcknowledged.current = false;
      const blob = await exportBlob("png");
      const { w, h } = FORMATS[format];
      const { asset } = await uploadFile(blob, { kind: "poster", title: `${data.headline || "Poster"} (${format})`, campaignId, width: w, height: h, filename: "poster.png", meta: { template, format, data, caption } });
      toast("Poster saved for review");
      if (campaignId) router.push(`/campaigns/${campaignId}`);
      else router.replace(`/create/poster?asset=${asset.id}`);
    } catch (e) {
      toast(e instanceof Error ? e.message : "Save failed", "error");
    } finally {
      setBusy(null);
    }
  };

  const downloadNow = async (type: "png" | "jpeg") => {
    setBusy("download");
    try {
      const blob = await exportBlob(type);
      const url = URL.createObjectURL(blob);
      download(url, `${(data.headline || "poster").replace(/\W+/g, "-")}-${format.replace(":", "x")}.${type === "png" ? "png" : "jpg"}`);
      setTimeout(() => URL.revokeObjectURL(url), 5000);
    } finally {
      setBusy(null);
    }
  };

  /** Exports every social size of this design into the campaign/library. */
  const saveAllFormats = async () => {
    setBusy("all");
    const original = format;
    try {
      for (const f of Object.keys(FORMATS) as FormatId[]) {
        setFormat(f);
        await new Promise((r) => setTimeout(r, 450));
        const blob = await exportBlob("png");
        await uploadFile(blob, { kind: "poster", title: `${data.headline || "Poster"} (${f})`, campaignId, width: FORMATS[f].w, height: FORMATS[f].h, filename: `poster-${f}.png`, meta: { template, format: f, data, caption } });
      }
      toast("Saved Instagram post, portrait, story and landscape versions");
    } catch (e) {
      toast(e instanceof Error ? e.message : "Export failed", "error");
    } finally {
      setFormat(original);
      setBusy(null);
    }
  };

  const fitTemplates = useMemo(() => [...TEMPLATES].sort((a, c) => Number(c.industries.includes(b.industry)) - Number(a.industries.includes(b.industry))), [b.industry]);

  return (
    <div className="mx-auto max-w-[1440px]">
      <AgentHero tour="poster-hero" title="Poster Designer" subtitle={campaignId ? "Designing a poster for your campaign" : "Offer, festival and launch posters in every social size, in your brand style"}
        steps={["Write or generate copy", "Add photo & background", "Pick a template & save"]}
        tips={["Keep the headline under 6 words. People read posters in about 2 seconds.", "Use ‘Save all sizes’ to get Instagram post, portrait, story and landscape versions in one click.", "The quality check compares prices and offers with your brief, so mistakes never go out.", "Upload your logo in Brand Studio once. I add it to every poster automatically."]}>
        <div data-tour="poster-models" className="flex flex-wrap gap-2"><EnginePicker kind="text" /><EnginePicker kind="image" /></div>
        <div data-tour="poster-actions" className="flex flex-wrap gap-2">
          <Button variant="secondary" icon={<ShieldCheck className="size-4" />} onClick={() => void runQc()}>Quality check</Button>
          <Button variant="secondary" icon={<Download className="size-4" />} loading={busy === "download"} onClick={() => void downloadNow("png")}>PNG</Button>
          <Button variant="secondary" onClick={() => void downloadNow("jpeg")}>JPG</Button>
          <Button variant="secondary" icon={<Layers className="size-4" />} loading={busy === "all"} onClick={() => void saveAllFormats()}>Save all sizes</Button>
          <Button icon={<Save className="size-4" />} loading={busy === "save"} onClick={() => void save()}>Save poster</Button>
        </div>
      </AgentHero>

      <div className="grid gap-5 xl:grid-cols-[400px_1fr]">
        {/* Controls */}
        <Card className="h-fit p-4">
          <div data-tour="poster-tabs" className="mb-4 grid grid-cols-2 gap-1 rounded-2xl bg-[#eef1f8] p-1 dark:bg-white/5">
            {(["content", "design"] as const).map((t) => <button key={t} onClick={() => setTab(t)} className={cx("rounded-xl py-2 text-sm capitalize transition", tab === t ? "bg-white font-medium text-[#3d63c9] shadow-sm dark:bg-white/15 dark:text-white" : "text-muted hover:text-ink")}>{t === "content" ? "Content" : "Design & brand"}</button>)}
          </div>

          {tab === "content" ? (
            <div className="space-y-4">
              <div data-tour="poster-copy" className="rounded-2xl border border-[#e3e9fb] bg-gradient-to-b from-[#f5f8ff] to-white p-3.5 dark:border-white/10 dark:from-white/5 dark:to-transparent">
                <StepTitle n={1} title="AI copywriter" hint="I write the headline, offer line and caption" right={<Sparkles className="size-4 text-[#5b8def]" />} />
                <div className="mb-2 flex flex-wrap gap-1.5">{POSTER_IDEAS.map((i) => <IdeaChip key={i.label} emoji={i.emoji} label={i.label} active={brief.goal === i.goal} onClick={() => setBrief({ ...brief, goal: i.goal, style: i.style })} />)}</div>
                <div className="space-y-2">
                  <Input placeholder="Goal (e.g. Bridal collection launch)" value={brief.goal} onChange={(e) => setBrief({ ...brief, goal: e.target.value })} />
                  <Input placeholder="Product / service" value={brief.product} onChange={(e) => setBrief({ ...brief, product: e.target.value })} />
                  <Input placeholder="Confirmed offer (exact wording)" value={brief.offer} onChange={(e) => setBrief({ ...brief, offer: e.target.value })} />
                  <div className="grid grid-cols-2 gap-2">
                    <Input placeholder="Style" value={brief.style} onChange={(e) => setBrief({ ...brief, style: e.target.value })} />
                    <Input placeholder="Language" value={brief.language} onChange={(e) => setBrief({ ...brief, language: e.target.value })} />
                  </div>
                  <Button className="w-full" icon={<Wand2 className="size-4" />} loading={busy === "copy"} onClick={() => void writeCopy()}>Write 3 variations</Button>
                </div>
                {variants.length > 0 && (
                  <div className="mt-3 space-y-2">
                    {variants.map((v, i) => (
                      <button key={i} onClick={() => applyVariant(v)} className="w-full rounded-xl border border-line p-2.5 text-left hover:border-brand">
                        <p className="text-sm font-semibold">{v.headline}</p>
                        <p className="text-xs text-muted">{v.subheadline}</p>
                        {!v.qc.ok && <p className="mt-1 flex items-center gap-1 text-[11px] text-amber-600"><AlertTriangle className="size-3" /> {v.qc.issues.length} QC note(s)</p>}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <StepTitle n={2} title="Poster text" hint="Edit anything. The poster updates live" />
              <Field label="Headline"><Input value={data.headline} onChange={(e) => set("headline", e.target.value)} /></Field>
              <Field label="Sub-headline"><Input value={data.subheadline} onChange={(e) => set("subheadline", e.target.value)} /></Field>
              <div className="grid grid-cols-2 gap-2">
                <Field label="Offer (vendor-confirmed)"><Input value={data.offer} onChange={(e) => set("offer", e.target.value)} /></Field>
                <Field label="Badge / occasion"><Input value={data.badge} onChange={(e) => set("badge", e.target.value)} /></Field>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <Field label="Call to action"><Input value={data.cta} onChange={(e) => set("cta", e.target.value)} /></Field>
                <Field label="Business name"><Input value={data.businessName} onChange={(e) => set("businessName", e.target.value)} /></Field>
              </div>
              <Field label="Contact / location line"><Input value={data.contact} onChange={(e) => set("contact", e.target.value)} /></Field>

              <StepTitle n={3} title="Photo & background" hint="Your real product, on a beautiful scene" />
              <div data-tour="poster-media" className="grid grid-cols-2 gap-2">
                <button onClick={() => setPicker("product")} className="relative flex h-24 flex-col items-center justify-center gap-1 overflow-hidden rounded-2xl border border-dashed border-[#cfd8ee] bg-[#f8faff] text-xs text-muted transition hover:border-[#5b8def] hover:text-[#3d63c9] dark:border-white/10 dark:bg-white/5">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  {data.productUrl ? <img src={data.productUrl} alt="" className="absolute inset-0 h-full w-full object-cover" /> : <><ImagePlus className="size-5" /> Product photo</>}
                </button>
                <button onClick={() => setPicker("background")} className="relative flex h-24 flex-col items-center justify-center gap-1 overflow-hidden rounded-2xl border border-dashed border-[#cfd8ee] bg-[#f8faff] text-xs text-muted transition hover:border-[#5b8def] hover:text-[#3d63c9] dark:border-white/10 dark:bg-white/5">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  {data.backgroundUrl ? <img src={data.backgroundUrl} alt="" className="absolute inset-0 h-full w-full object-cover" /> : <><ImagePlus className="size-5" /> Background</>}
                </button>
              </div>
              <div className="flex gap-2 text-xs">
                {data.productUrl && <button onClick={() => set("productUrl", null)} className="flex items-center gap-1 text-muted hover:text-red-500"><X className="size-3" /> Remove product</button>}
                {data.backgroundUrl && <button onClick={() => set("backgroundUrl", null)} className="flex items-center gap-1 text-muted hover:text-red-500"><X className="size-3" /> Remove background</button>}
              </div>
              <Field label="AI background prompt" hint="AI creates only the scene. Your text and product are placed precisely on top.">
                <Textarea value={bgPrompt} onChange={(e) => setBgPrompt(e.target.value)} placeholder="Dark velvet backdrop with warm golden bokeh, luxury jewellery store mood" className="min-h-[70px]" />
              </Field>
              <Button variant="dark" className="w-full" icon={<RefreshCw className="size-4" />} loading={busy === "bg"} onClick={() => void generateBackground()}>
                {busy === "bg" ? (bgJob?.status === "running" ? "Generating…" : "Starting…") : "Generate AI background"}
              </Button>
              <Field label="Caption & hashtags"><Textarea value={caption} onChange={(e) => setCaption(e.target.value)} className="min-h-[90px]" /></Field>
            </div>
          ) : (
            <div className="space-y-4">
              <Field label="Format">
                <div className="grid grid-cols-2 gap-2">
                  {(Object.keys(FORMATS) as FormatId[]).map((f) => (
                    <button key={f} onClick={() => setFormat(f)} className={cx("rounded-xl border px-3 py-2 text-left text-xs", f === format ? "border-ink bg-bg" : "border-line hover:bg-panel-2")}>
                      <span className="block text-sm font-semibold">{f}</span>{FORMATS[f].label}
                    </button>
                  ))}
                </div>
              </Field>
              <Field label="Brand colours">
                <div className="grid grid-cols-3 gap-2">
                  {(["primary", "secondary", "accent"] as const).map((k) => (
                    <label key={k} className="flex items-center gap-2 rounded-xl border border-line px-2 py-1.5 text-xs capitalize">
                      <input type="color" value={data.colors[k]} onChange={(e) => set("colors", { ...data.colors, [k]: e.target.value })} className="size-6 cursor-pointer rounded border-0 bg-transparent" />{k}
                    </label>
                  ))}
                </div>
              </Field>
              <div className="grid grid-cols-2 gap-2">
                <Field label="Heading font"><Select value={data.headingFont} onChange={(e) => set("headingFont", e.target.value)}>{FONT_OPTIONS.map((f) => <option key={f}>{f}</option>)}</Select></Field>
                <Field label="Body font"><Select value={data.bodyFont} onChange={(e) => set("bodyFont", e.target.value)}>{FONT_OPTIONS.map((f) => <option key={f}>{f}</option>)}</Select></Field>
              </div>
              <label className="flex items-center justify-between rounded-xl border border-line px-3 py-2 text-sm">
                <span className="flex items-center gap-2"><Type className="size-4" /> Show logo</span>
                <input type="checkbox" checked={Boolean(data.logoUrl)} onChange={(e) => set("logoUrl", e.target.checked ? b.logo_url : null)} disabled={!b.logo_url} />
              </label>
              {!b.logo_url && <p className="text-xs text-muted">Upload your logo in <Link href="/brand" className="text-brand">Brand Studio</Link> to add it to every poster.</p>}
            </div>
          )}
        </Card>

        {/* Preview */}
        <div className="min-w-0">
          <Card data-tour="poster-canvas" className="p-5">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2"><Badge tone="violet">{templateById(template).name}</Badge><Badge>{FORMATS[format].w}×{FORMATS[format].h}</Badge></div>
              {qc && (qc.ok ? <Badge tone="green"><ShieldCheck className="size-3" /> Quality check passed</Badge> : <Badge tone="amber"><AlertTriangle className="size-3" /> {qc.issues.length} issue(s)</Badge>)}
            </div>
            <div className="relative">
              <PosterCanvas ref={canvasRef} template={template} format={format} data={data} maxHeight={640} />
              {busy === "bg" && <div className="absolute inset-0 grid place-items-center rounded-xl bg-black/30 text-white"><div className="flex items-center gap-2 rounded-xl bg-black/70 px-4 py-2 text-sm"><Spinner className="size-4 text-white" /> Generating background…</div></div>}
            </div>
            {qc && !qc.ok && <ul className="mt-4 space-y-1 rounded-xl bg-amber-50 p-3 text-sm text-amber-800 dark:bg-amber-500/10 dark:text-amber-300">{qc.issues.map((i) => <li key={i}>• {i}</li>)}</ul>}
          </Card>
          <p className="mb-2 mt-5 flex items-center gap-2 text-[13px]"><Palette className="size-4 text-[#8e6fee]" />Templates <span className="text-muted">· best for your industry first</span></p>
          <div data-tour="poster-templates" className="grid grid-cols-4 gap-3 md:grid-cols-8">
            {fitTemplates.map((t) => (
              <button key={t.id} onClick={() => setTemplate(t.id)} className={cx("overflow-hidden rounded-2xl border-2 bg-white p-1 text-left shadow-sm transition hover:-translate-y-0.5 dark:bg-white/5", template === t.id ? "border-[#5b8def] ring-4 ring-[#5b8def]/15" : "border-transparent hover:border-[#cfd8ee]")} title={t.description}>
                <div className="pointer-events-none"><PosterCanvas template={t.id} format="1:1" data={data} /></div>
                <p className="truncate px-1 pt-1 text-[11px] font-medium">{t.name}</p>
              </button>
            ))}
          </div>
        </div>
      </div>
      <AssetPicker open={picker !== null} onClose={() => setPicker(null)} kinds={picker === "background" ? "image,upload,product" : "upload,product,image"} title={picker === "background" ? "Choose background" : "Choose product photo"}
        onPick={(a) => a[0] && set(picker === "background" ? "backgroundUrl" : "productUrl", a[0].url)} />
    </div>
  );
}

export default function PosterPage() {
  return <Suspense fallback={<div className="grid h-64 place-items-center"><Spinner /></div>}><PosterStudio /></Suspense>;
}
