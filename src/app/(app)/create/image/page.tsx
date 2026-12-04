"use client";
import { useState } from "react";
import Link from "next/link";
import { Image as ImageIcon, Sparkles, Download, Palette } from "lucide-react";
import { api, useApi, waitForJob, download, type AssetView, type JobView } from "@/lib/client";
import { useMe } from "@/components/shell";
import { AssetThumb } from "@/components/assets";
import { Button, Card, Textarea, PageHeader, Spinner, cx, useToast } from "@/components/ui";

const ASPECTS = ["1:1", "4:5", "9:16", "16:9"];
const IDEAS = [
  "Dark velvet jewellery display with warm golden bokeh lights, luxury, empty space for text",
  "Steaming biryani pot on rustic wooden table, warm restaurant ambience, top light",
  "Modern apartment living room at golden hour, floor-to-ceiling windows, city view",
  "Festive Diwali background with glowing diyas, marigold flowers and soft purple light",
];

export default function ImagePage() {
  const { refresh } = useMe();
  const toast = useToast();
  const [prompt, setPrompt] = useState("");
  const [aspect, setAspect] = useState("1:1");
  const [job, setJob] = useState<JobView | null>(null);
  const [busy, setBusy] = useState(false);
  const gallery = useApi<{ assets: AssetView[] }>("/api/assets?kind=image");

  const generate = async () => {
    if (!prompt.trim()) return;
    setBusy(true);
    try {
      const r = await api<{ job: JobView }>("/api/generate/image", { body: { prompt, aspect, title: prompt.slice(0, 60) } });
      setJob(r.job);
      const done = r.job.status === "succeeded" || r.job.status === "failed" ? r.job : await waitForJob(r.job.id, setJob);
      if (done.status === "failed") throw new Error(done.error || "Generation failed");
      setJob(done);
      void gallery.reload();
      void refresh();
    } catch (e) {
      toast(e instanceof Error ? e.message : "Failed", "error");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl">
      <PageHeader title="Image Generator" subtitle="Backgrounds, lifestyle scenes and campaign visuals" icon={<ImageIcon className="size-5 text-indigo-500" />} />
      <Card className="p-5">
        <Textarea value={prompt} onChange={(e) => setPrompt(e.target.value)} placeholder="Describe the scene… (keep text out of images — add text in Poster Designer for perfect spelling)" className="min-h-[100px] text-[15px]" />
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex gap-1.5">{ASPECTS.map((a) => <button key={a} onClick={() => setAspect(a)} className={cx("rounded-lg border px-3 py-1.5 text-sm", a === aspect ? "border-brand text-brand" : "border-line text-muted")}>{a}</button>)}</div>
          <Button icon={<Sparkles className="size-4" />} loading={busy} onClick={() => void generate()}>Generate</Button>
        </div>
        <div className="mt-4 flex flex-wrap gap-2">{IDEAS.map((i) => <button key={i} onClick={() => setPrompt(i)} className="rounded-full bg-panel-2 px-3 py-1 text-xs text-muted hover:text-ink">{i.slice(0, 48)}…</button>)}</div>
      </Card>
      {busy && <Card className="mt-5 grid h-64 place-items-center"><div className="flex items-center gap-2 text-muted"><Spinner /> {job?.status === "running" ? "Creating your image…" : "Starting…"}</div></Card>}
      {job?.asset && !busy && (
        <Card className="mt-5 flex flex-col items-center gap-4 p-5 md:flex-row md:items-start">
          <div className="w-full max-w-md overflow-hidden rounded-xl"><AssetThumb asset={job.asset} /></div>
          <div className="space-y-2">
            <p className="font-medium">Ready</p>
            <p className="text-sm text-muted">{String(job.input.prompt)}</p>
            <div className="flex gap-2">
              <Button variant="secondary" icon={<Download className="size-4" />} onClick={() => download(job.asset!.url, "ai-image")}>Download</Button>
              <Link href="/create/poster"><Button icon={<Palette className="size-4" />}>Use in a poster</Button></Link>
            </div>
          </div>
        </Card>
      )}
      <h2 className="mb-3 mt-8 text-sm font-semibold">Your AI images</h2>
      <div className="masonry">
        {gallery.data?.assets.map((a) => <div key={a.id} className="overflow-hidden rounded-xl"><AssetThumb asset={a} /></div>)}
      </div>
    </div>
  );
}
