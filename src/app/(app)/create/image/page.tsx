"use client";
import { useState } from "react";
import Link from "next/link";
import { Sparkles, Download, Palette, Wand2, ImageIcon, Clapperboard, ShieldCheck } from "lucide-react";
import { api, useApi, waitForJob, download, type AssetView, type JobView } from "@/lib/client";
import { useMe } from "@/components/shell";
import { AssetThumb } from "@/components/assets";
import { Button, Card, Spinner, cx, useToast } from "@/components/ui";
import { IdeaChip, StepTitle } from "@/components/glass";
import { AgentHero } from "@/components/agent";
import { EnginePicker } from "@/components/engine-picker";

const ASPECTS = [
  { id: "1:1", label: "Square", use: "Instagram & Facebook post" },
  { id: "4:5", label: "Portrait", use: "Best for Instagram feed" },
  { id: "9:16", label: "Story", use: "Stories, Reels, WhatsApp status" },
  { id: "16:9", label: "Wide", use: "YouTube, website banners" },
];
const IDEAS = [
  { emoji: "💎", label: "Jewellery display", text: "Dark velvet jewellery display with warm golden bokeh lights, luxury, empty space for text" },
  { emoji: "🍛", label: "Restaurant dish", text: "Steaming biryani pot on rustic wooden table, warm restaurant ambience, top light" },
  { emoji: "🏙️", label: "Real estate", text: "Modern apartment living room at golden hour, floor-to-ceiling windows, city view" },
  { emoji: "🪔", label: "Diwali festive", text: "Festive Diwali background with glowing diyas, marigold flowers and soft purple light" },
  { emoji: "👗", label: "Fashion studio", text: "Minimal fashion studio backdrop, soft pastel gradient, gentle shadows, editorial lighting" },
  { emoji: "🌿", label: "Spa & salon", text: "Calm spa setting with eucalyptus leaves, white towels and soft morning light" },
];
const STYLES = ["photorealistic", "cinematic lighting", "soft pastel", "luxury gold", "bright & vibrant", "minimal clean", "top view flat lay"];

export default function ImagePage() {
  const { refresh } = useMe();
  const toast = useToast();
  const [prompt, setPrompt] = useState("");
  const [aspect, setAspect] = useState("1:1");
  const [job, setJob] = useState<JobView | null>(null);
  const [busy, setBusy] = useState(false);
  const gallery = useApi<{ assets: AssetView[] }>("/api/assets?kind=image");

  const generate = async () => {
    if (!prompt.trim()) return toast("Describe the image first, or pick an idea", "info");
    setBusy(true);
    try {
      const r = await api<{ job: JobView }>("/api/generate/image", { body: { prompt, aspect, title: prompt.slice(0, 60) } });
      setJob(r.job);
      const done = r.job.status === "succeeded" || r.job.status === "failed" ? r.job : await waitForJob(r.job.id, setJob);
      if (done.status === "failed") throw new Error(done.error || "Generation failed");
      setJob(done);
      toast("Your image is ready");
      void gallery.reload();
      void refresh();
    } catch (e) {
      toast(e instanceof Error ? e.message : "Failed", "error");
    } finally {
      setBusy(false);
    }
  };
  const addStyle = (t: string) => setPrompt((p) => (p.trim() ? `${p.trim().replace(/[.,]?$/, ",")} ${t}` : t));

  return (
    <div className="mx-auto max-w-[1300px]">
      <AgentHero tour="image-hero" title="Image Generator" subtitle="Backgrounds, lifestyle scenes and campaign visuals made by AI"
        steps={["Describe the scene", "Choose a size", "Generate & use"]}
        tips={["Leave space for text in your description, like “empty space at the top”.", "Don't put words inside AI images. Add text in Poster Designer so the spelling is always right.", "Mention light and mood: “warm golden hour”, “soft studio light”, “festive glow”.", "Every image is saved to your Library and can become a poster in one click."]}>
        <Link href="/studio"><Button variant="secondary" icon={<Sparkles className="size-4" />}>Premium models in AI Studio</Button></Link>
      </AgentHero>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_380px]">
        <Card className="p-5">
          <StepTitle n={1} title="Describe the scene" hint="Subject, setting, light and mood" />
          <div data-tour="image-prompt" className="rounded-2xl border border-[#e4e7f1] bg-white p-3 focus-within:border-[#5b8def] focus-within:ring-4 focus-within:ring-[#5b8def]/10 dark:border-white/10 dark:bg-white/5">
            <textarea value={prompt} onChange={(e) => setPrompt(e.target.value)} rows={4} placeholder="e.g. Gold necklace on dark velvet with warm bokeh lights, luxury mood, empty space on the right for text"
              className="w-full resize-none bg-transparent text-[15px] leading-relaxed outline-none placeholder:text-muted" />
            <div className="flex flex-wrap items-center gap-1.5 border-t border-[#eef0f6] pt-2.5 dark:border-white/10">
              <span className="mr-1 text-[11.5px] text-muted">Add a style:</span>
              {STYLES.map((t) => <button key={t} onClick={() => addStyle(t)} className="rounded-full bg-[#f3f5fb] px-2.5 py-1 text-[11.5px] text-[#525a70] transition hover:bg-[#e6edff] hover:text-[#3d63c9] dark:bg-white/10 dark:text-white/80">+ {t}</button>)}
              <span className="ml-auto text-[11px] text-muted">{prompt.length} characters</span>
            </div>
          </div>

          <div data-tour="image-ideas" className="mt-4">
            <p className="mb-2 flex items-center gap-1.5 text-[12.5px] text-muted"><Wand2 className="size-3.5" />Quick ideas</p>
            <div className="flex flex-wrap gap-1.5">{IDEAS.map((i) => <IdeaChip key={i.label} emoji={i.emoji} label={i.label} active={prompt === i.text} onClick={() => setPrompt(i.text)} />)}</div>
          </div>

          <div className="mt-5"><StepTitle n={2} title="Choose a size" /></div>
          <div data-tour="image-aspect" className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {ASPECTS.map((a) => {
              const [w, h] = a.id.split(":").map(Number);
              return (
                <button key={a.id} onClick={() => setAspect(a.id)} className={cx("flex items-center gap-3 rounded-2xl border p-3 text-left transition", a.id === aspect ? "border-[#5b8def] bg-[#eef3ff]" : "border-[#e4e7f1] bg-white hover:border-[#b9cbf7] dark:border-white/10 dark:bg-white/5")}>
                  <span className={cx("shrink-0 rounded-[5px] border-2", a.id === aspect ? "border-[#5b8def]" : "border-[#9aa3bd]")} style={{ width: (w / Math.max(w, h)) * 26, height: (h / Math.max(w, h)) * 26 }} />
                  <span className="min-w-0"><span className="block text-[13.5px]">{a.label} <span className="text-muted">{a.id}</span></span><span className="block truncate text-[11px] text-muted">{a.use}</span></span>
                </button>
              );
            })}
          </div>

          <div data-tour="image-generate" className="mt-5 flex flex-wrap items-center gap-3">
            <EnginePicker kind="image" />
            <Button size="lg" icon={<Sparkles className="size-4" />} loading={busy} onClick={() => void generate()}>Generate image</Button>
            <span className="flex items-center gap-1.5 text-[12px] text-muted"><ShieldCheck className="size-3.5 text-emerald-600" />Saved to your Library automatically</span>
          </div>
        </Card>

        {/* Result */}
        <Card className="h-fit p-5">
          <StepTitle n={3} title="Result" hint="Download it or turn it into a poster" />
          <div className="relative grid min-h-[260px] place-items-center overflow-hidden rounded-2xl bg-gradient-to-br from-[#eef3ff] to-[#f5efff] dark:from-white/5 dark:to-white/[0.02]">
            {busy ? (
              <div className="flex flex-col items-center gap-2 text-[13px] text-muted"><Spinner className="size-6" />{job?.status === "running" ? "Creating your image…" : "Starting…"}</div>
            ) : job?.asset ? (
              <AssetThumb asset={job.asset} />
            ) : (
              <div className="p-6 text-center text-muted"><ImageIcon className="mx-auto size-9 text-[#9fb4ea]" /><p className="mt-2 text-[13px]">Your image will appear here</p></div>
            )}
          </div>
          {job?.asset && !busy && (
            <div className="mt-3 grid grid-cols-2 gap-2">
              <Button variant="secondary" icon={<Download className="size-4" />} onClick={() => download(job.asset!.url, "ai-image")}>Download</Button>
              <Link href={`/create/poster?asset=${job.asset.id}`}><Button className="w-full" icon={<Palette className="size-4" />}>Make poster</Button></Link>
              <Link href="/create/video" className="col-span-2"><Button variant="ghost" className="w-full" icon={<Clapperboard className="size-4" />}>Use in a video</Button></Link>
            </div>
          )}
        </Card>
      </div>

      <div data-tour="image-gallery" className="mt-6">
        <p className="mb-3 flex items-center justify-between text-[15px]"><span>Your AI images</span><Link href="/library" className="text-[12.5px] text-[#4c74d9] hover:underline">Open Library →</Link></p>
        {gallery.data?.assets.length ? (
          <div className="masonry">
            {gallery.data.assets.map((a) => <div key={a.id} className="overflow-hidden rounded-2xl border border-white bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-lg dark:border-white/10"><AssetThumb asset={a} /></div>)}
          </div>
        ) : <Card className="p-6 text-center text-[13px] text-muted">No images yet. Your first one is a click away.</Card>}
      </div>
    </div>
  );
}
