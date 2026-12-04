"use client";
import { Suspense, useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Clapperboard, Wand2, ImagePlus, Play, Square, Film, Sparkles, Mic, Trash2, Plus, Download, Save, Info, ShieldCheck, AlertTriangle } from "lucide-react";
import { api, uploadFile, waitForJob, download, type AssetView, type Brief, type JobView } from "@/lib/client";
import { useMe } from "@/components/shell";
import { VideoComposer, VIDEO_FORMATS, type ComposerScene } from "@/components/video/composer";
import { AssetPicker, AssetThumb } from "@/components/assets";
import { Button, Card, Field, Input, Select, Textarea, Badge, Spinner, cx, useToast, PageHeader } from "@/components/ui";

type Scene = ComposerScene & { voiceover: string; ai_prompt: string; visual: string; jobStatus?: string };
type Storyboard = { title: string; hook: string; music_mood: string; scenes: (Omit<Scene, "mediaUrl" | "mediaType">)[]; voiceover_script: string; caption: string; hashtags: string[] };
type VFormat = keyof typeof VIDEO_FORMATS;

function VideoStudio() {
  const { me, refresh } = useMe();
  const params = useSearchParams();
  const router = useRouter();
  const toast = useToast();
  const b = me.business;
  const campaignId = params.get("campaignId");
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const composerRef = useRef<VideoComposer | null>(null);

  const [setup, setSetup] = useState({ goal: "", product: "", offer: "", style: "", duration: 20, language: b.language, music: "luxury" as "none" | "luxury" | "upbeat" | "calm", cta: "Visit us today" });
  const [format, setFormat] = useState<VFormat>((params.get("format") as VFormat) || "9:16");
  const [photos, setPhotos] = useState<AssetView[]>([]);
  const [scenes, setScenes] = useState<Scene[]>([]);
  const [voiceScript, setVoiceScript] = useState("");
  const [voiceUrl, setVoiceUrl] = useState<string | null>(null);
  const [caption, setCaption] = useState("");
  const [qc, setQc] = useState<{ ok: boolean; issues: string[] } | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [progress, setProgress] = useState(0);
  const [picker, setPicker] = useState<null | { target: "photos" } | { target: "scene"; index: number }>(null);
  const [result, setResult] = useState<AssetView | null>(null);

  useEffect(() => {
    if (!campaignId) return;
    void api<{ campaign: { brief: Brief } }>(`/api/campaigns/${campaignId}`).then(({ campaign }) => {
      const br = campaign.brief;
      const vid = br.deliverables.find((d) => d.type === "video");
      setSetup((s) => ({ ...s, goal: br.goal || br.title, product: br.products, offer: br.offer, style: br.style, language: br.language || s.language, duration: vid?.duration || s.duration }));
      if (vid?.format && vid.format in VIDEO_FORMATS) setFormat(vid.format as VFormat);
    });
  }, [campaignId]);

  const writeStoryboard = async () => {
    setBusy("script");
    try {
      const r = await api<{ storyboard: Storyboard; qc: { ok: boolean; issues: string[] } }>("/api/generate/storyboard", { body: { ...setup, photoCount: photos.length } });
      const sb = r.storyboard;
      let pi = 0;
      setScenes(sb.scenes.map((s) => {
        const usePhoto = s.kind !== "endcard" && s.kind !== "offer" && photos.length > 0;
        const photo = usePhoto ? photos[pi++ % photos.length] : null;
        return { ...s, mediaUrl: photo?.url ?? null, mediaType: photo ? "image" : null };
      }));
      setVoiceScript(sb.voiceover_script);
      setCaption(`${sb.caption}\n\n${sb.hashtags.join(" ")}`);
      if (["luxury", "upbeat", "calm"].includes(sb.music_mood?.toLowerCase())) setSetup((s) => ({ ...s, music: sb.music_mood.toLowerCase() as "luxury" }));
      setQc(r.qc);
      void refresh();
    } catch (e) {
      toast(e instanceof Error ? e.message : "Storyboard failed", "error");
    } finally {
      setBusy(null);
    }
  };

  const updateScene = (i: number, patch: Partial<Scene>) => setScenes((s) => s.map((x, j) => (j === i ? { ...x, ...patch } : x)));

  const animateScene = async (i: number, mode: "i2v" | "t2v") => {
    const sc = scenes[i];
    const photo = photos.find((p) => p.url === sc.mediaUrl);
    if (mode === "i2v" && !photo) return toast("Pick a product photo for this scene first", "error");
    updateScene(i, { jobStatus: "running" });
    try {
      const { job } = await api<{ job: JobView }>("/api/generate/video", { body: { mode, prompt: sc.ai_prompt || sc.visual, imageAssetId: photo?.id, duration: 5, aspect: format, campaignId, title: `Scene ${i + 1} clip` } });
      const done = job.status === "succeeded" || job.status === "failed" ? job : await waitForJob(job.id, (j) => updateScene(i, { jobStatus: j.status }));
      if (done.status === "failed") throw new Error(done.error || "Clip generation failed");
      if (done.asset) updateScene(i, { mediaUrl: done.asset.url, mediaType: "video", jobStatus: "succeeded" });
      else { updateScene(i, { jobStatus: "succeeded" }); toast("Demo mode: no AI video model configured — the scene uses animated camera motion on your photo.", "info"); }
      void refresh();
    } catch (e) {
      updateScene(i, { jobStatus: "failed" });
      toast(e instanceof Error ? e.message : "Clip failed", "error");
    }
  };

  const generateVoice = async () => {
    if (!voiceScript.trim()) return;
    setBusy("voice");
    try {
      const { job } = await api<{ job: JobView }>("/api/generate/tts", { body: { text: voiceScript, campaignId, title: "Ad voice-over" } });
      const done = job.status === "succeeded" || job.status === "failed" ? job : await waitForJob(job.id);
      if (done.status === "failed") throw new Error(done.error || "Voice generation failed");
      if (done.asset) { setVoiceUrl(done.asset.url); toast("AI voice-over added to the video"); }
      else {
        toast("Demo mode: playing a browser voice preview (add KIE_API_KEY for a recorded AI voice).", "info");
        const u = new SpeechSynthesisUtterance(voiceScript);
        speechSynthesis.speak(u);
      }
      void refresh();
    } catch (e) {
      toast(e instanceof Error ? e.message : "Voice failed", "error");
    } finally {
      setBusy(null);
    }
  };

  const buildComposer = async () => {
    composerRef.current?.stop();
    const f = VIDEO_FORMATS[format];
    const c = new VideoComposer(canvasRef.current!, scenes, {
      width: f.width, height: f.height, colors: b.colors?.primary ? b.colors : { primary: "#E11D74", secondary: "#1F1147", accent: "#F5C542" },
      headingFont: b.fonts?.heading || "Playfair Display", bodyFont: b.fonts?.body || "Inter", logoUrl: b.logo_url, businessName: b.name || "Your Business",
      contact: [b.location, b.phone].filter(Boolean).join(" · "), cta: setup.cta, music: setup.music, voiceUrl,
    });
    await c.load();
    composerRef.current = c;
    return c;
  };

  const preview = async () => {
    if (busy === "preview") { composerRef.current?.stop(); setBusy(null); return; }
    setBusy("preview");
    try {
      const c = await buildComposer();
      await c.play(setProgress);
    } catch (e) {
      toast(e instanceof Error ? e.message : "Preview failed", "error");
    } finally {
      setBusy(null);
    }
  };

  const render = async () => {
    setBusy("render");
    setResult(null);
    try {
      const c = await buildComposer();
      const { blob, mime } = await c.record(setProgress);
      const f = VIDEO_FORMATS[format];
      const ext = mime.includes("mp4") ? "mp4" : "webm";
      const { asset } = await uploadFile(blob, { kind: "video", title: `${scenes[0]?.text || "Promo video"} (${format})`, campaignId, width: f.width, height: f.height, duration: c.duration, filename: `video.${ext}`, meta: { scenes, format, caption, voiceUrl, music: setup.music } });
      setResult(asset);
      toast("Video rendered and saved for review");
    } catch (e) {
      toast(e instanceof Error ? e.message : "Render failed", "error");
    } finally {
      setBusy(null);
    }
  };

  const total = scenes.reduce((a, s) => a + s.duration, 0);
  const f = VIDEO_FORMATS[format];

  return (
    <div className="mx-auto max-w-[1400px]">
      <PageHeader title="Video Generator" subtitle="Script → storyboard → scenes → finished advertisement" icon={<Clapperboard className="size-5 text-emerald-500" />}
        actions={scenes.length > 0 && <>
          <Button variant="secondary" icon={busy === "preview" ? <Square className="size-4" /> : <Play className="size-4" />} disabled={busy === "render"} onClick={() => void preview()}>{busy === "preview" ? "Stop" : "Preview"}</Button>
          <Button icon={<Film className="size-4" />} loading={busy === "render"} disabled={busy === "preview"} onClick={() => void render()}>Render video</Button>
        </>} />

      <div className="grid gap-5 xl:grid-cols-[380px_1fr_340px]">
        {/* Setup */}
        <Card className="h-fit space-y-3 p-4">
          <p className="flex items-center gap-2 text-sm font-semibold"><Sparkles className="size-4 text-brand" /> 1. Brief</p>
          <Input placeholder="Goal (e.g. New bridal collection)" value={setup.goal} onChange={(e) => setSetup({ ...setup, goal: e.target.value })} />
          <Input placeholder="Product / service" value={setup.product} onChange={(e) => setSetup({ ...setup, product: e.target.value })} />
          <Input placeholder="Confirmed offer (exact)" value={setup.offer} onChange={(e) => setSetup({ ...setup, offer: e.target.value })} />
          <Input placeholder="Style (luxury cinematic, traditional…)" value={setup.style} onChange={(e) => setSetup({ ...setup, style: e.target.value })} />
          <div className="grid grid-cols-2 gap-2">
            <Field label="Duration"><Select value={setup.duration} onChange={(e) => setSetup({ ...setup, duration: Number(e.target.value) })}>{[10, 15, 20, 30, 45].map((d) => <option key={d} value={d}>{d} seconds</option>)}</Select></Field>
            <Field label="Format"><Select value={format} onChange={(e) => setFormat(e.target.value as VFormat)}>{(Object.keys(VIDEO_FORMATS) as VFormat[]).map((k) => <option key={k} value={k}>{VIDEO_FORMATS[k].label}</option>)}</Select></Field>
            <Field label="Language"><Input value={setup.language} onChange={(e) => setSetup({ ...setup, language: e.target.value })} /></Field>
            <Field label="Music"><Select value={setup.music} onChange={(e) => setSetup({ ...setup, music: e.target.value as "luxury" })}><option value="luxury">Luxury pad</option><option value="upbeat">Upbeat</option><option value="calm">Calm</option><option value="none">No music</option></Select></Field>
          </div>
          <Field label="End-card call to action"><Input value={setup.cta} onChange={(e) => setSetup({ ...setup, cta: e.target.value })} /></Field>
          <div>
            <p className="mb-1.5 text-xs font-medium text-muted">Product photos ({photos.length})</p>
            <div className="grid grid-cols-4 gap-2">
              {photos.map((p) => (
                <div key={p.id} className="group relative aspect-square overflow-hidden rounded-lg">
                  <AssetThumb asset={p} />
                  <button onClick={() => setPhotos((x) => x.filter((y) => y.id !== p.id))} className="absolute right-1 top-1 hidden rounded bg-black/60 p-0.5 text-white group-hover:block"><Trash2 className="size-3" /></button>
                </div>
              ))}
              <button onClick={() => setPicker({ target: "photos" })} className="grid aspect-square place-items-center rounded-lg border border-dashed border-line text-muted hover:border-brand"><ImagePlus className="size-5" /></button>
            </div>
          </div>
          <Button className="w-full" icon={<Wand2 className="size-4" />} loading={busy === "script"} onClick={() => void writeStoryboard()}>{scenes.length ? "Rewrite script & storyboard" : "Write script & storyboard"}</Button>
          <p className="flex gap-2 text-[11px] text-muted"><Info className="size-3.5 shrink-0" /> Real product photos are animated with camera motion — your product is never redesigned. Use “Animate with AI” only where you want generated motion.</p>
        </Card>

        {/* Storyboard */}
        <div className="min-w-0 space-y-3">
          {scenes.length === 0 ? (
            <Card className="grid h-80 place-items-center p-8 text-center">
              <div>
                <Clapperboard className="mx-auto size-10 text-muted" />
                <p className="mt-3 font-medium">Your storyboard will appear here</p>
                <p className="mt-1 text-sm text-muted">Add product photos and a brief, then let the scriptwriter plan hook, scenes, offer and end card.</p>
              </div>
            </Card>
          ) : (
            <>
              <div className="flex items-center justify-between">
                <p className="text-sm font-semibold">2. Storyboard · {scenes.length} scenes · {total}s</p>
                {qc && (qc.ok ? <Badge tone="green"><ShieldCheck className="size-3" /> QC passed</Badge> : <Badge tone="amber"><AlertTriangle className="size-3" /> {qc.issues.join(" ")}</Badge>)}
              </div>
              {scenes.map((s, i) => (
                <Card key={i} className="flex gap-3 p-3">
                  <button onClick={() => setPicker({ target: "scene", index: i })} className="relative h-28 w-20 shrink-0 overflow-hidden rounded-lg border border-line bg-panel-2" title="Change media">
                    {s.mediaUrl ? (s.mediaType === "video" ? <video src={s.mediaUrl} muted loop autoPlay playsInline className="h-full w-full object-cover" /> : /* eslint-disable-next-line @next/next/no-img-element */ <img src={s.mediaUrl} alt="" className="h-full w-full object-cover" />) : <span className="grid h-full place-items-center text-[10px] text-muted">{s.kind === "endcard" ? "Brand card" : s.kind === "offer" ? "Offer card" : "Add media"}</span>}
                    {s.jobStatus === "running" || s.jobStatus === "queued" ? <span className="absolute inset-0 grid place-items-center bg-black/50"><Spinner className="size-5 text-white" /></span> : null}
                  </button>
                  <div className="min-w-0 flex-1 space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge tone="violet">{i + 1}. {s.kind}</Badge>
                      <select value={s.animation} onChange={(e) => updateScene(i, { animation: e.target.value as Scene["animation"] })} className="rounded-lg border border-line bg-panel px-2 py-1 text-xs">
                        {["zoom-in", "zoom-out", "pan-left", "pan-right", "fade"].map((a) => <option key={a}>{a}</option>)}
                      </select>
                      <label className="flex items-center gap-1 text-xs text-muted"><input type="number" min={2} max={15} value={s.duration} onChange={(e) => updateScene(i, { duration: Math.max(2, Number(e.target.value)) })} className="w-12 rounded-lg border border-line bg-panel px-1.5 py-1" />sec</label>
                      <div className="ml-auto flex gap-1">
                        {s.kind !== "endcard" && s.kind !== "offer" && <>
                          <Button size="sm" variant="secondary" onClick={() => void animateScene(i, "i2v")} disabled={s.jobStatus === "running"}>Animate with AI</Button>
                          <Button size="sm" variant="ghost" onClick={() => void animateScene(i, "t2v")} disabled={s.jobStatus === "running"} title="Generate a scene from the prompt (no product)">AI scene</Button>
                        </>}
                        <button onClick={() => setScenes((x) => x.filter((_, j) => j !== i))} className="rounded-lg p-1.5 text-muted hover:text-red-500"><Trash2 className="size-4" /></button>
                      </div>
                    </div>
                    <Input value={s.text} onChange={(e) => updateScene(i, { text: e.target.value })} placeholder="On-screen text" className="h-9" />
                    <Input value={s.subtext} onChange={(e) => updateScene(i, { subtext: e.target.value })} placeholder="Supporting text (optional)" className="h-9" />
                    <p className="truncate text-[11px] text-muted" title={s.visual}>🎬 {s.visual}</p>
                  </div>
                </Card>
              ))}
              <Button variant="ghost" icon={<Plus className="size-4" />} onClick={() => setScenes((x) => [...x.slice(0, -1), { kind: "detail", duration: 3, text: "", subtext: "", animation: "zoom-in", mediaUrl: photos[0]?.url ?? null, mediaType: photos[0] ? "image" : null, voiceover: "", ai_prompt: "", visual: "Extra scene" }, ...x.slice(-1)])}>Add scene</Button>
              <Card className="space-y-2 p-4">
                <p className="flex items-center gap-2 text-sm font-semibold"><Mic className="size-4" /> 3. Voice-over</p>
                <Textarea value={voiceScript} onChange={(e) => { setVoiceScript(e.target.value); setVoiceUrl(null); }} />
                <div className="flex items-center gap-2">
                  <Button variant="secondary" size="sm" loading={busy === "voice"} onClick={() => void generateVoice()}>Generate AI voice</Button>
                  {voiceUrl && <><audio src={voiceUrl} controls className="h-8" /><button onClick={() => setVoiceUrl(null)} className="text-xs text-muted hover:text-red-500">Remove</button></>}
                </div>
              </Card>
              <Card className="space-y-2 p-4">
                <p className="text-sm font-semibold">Caption</p>
                <Textarea value={caption} onChange={(e) => setCaption(e.target.value)} />
              </Card>
            </>
          )}
        </div>

        {/* Preview */}
        <Card className="h-fit p-4 xl:sticky xl:top-0">
          <p className="mb-3 text-sm font-semibold">Preview · {f.width}×{f.height}</p>
          <div className="overflow-hidden rounded-xl bg-black">
            <canvas ref={canvasRef} className="mx-auto block max-h-[520px] w-full object-contain" style={{ aspectRatio: `${f.width}/${f.height}` }} />
          </div>
          {(busy === "preview" || busy === "render") && (
            <div className="mt-3">
              <div className="h-1.5 overflow-hidden rounded-full bg-panel-2"><div className="h-full bg-brand transition-all" style={{ width: `${Math.round(progress * 100)}%` }} /></div>
              <p className="mt-1 text-xs text-muted">{busy === "render" ? "Rendering in real time — keep this tab open and visible." : "Playing preview"}</p>
            </div>
          )}
          {result && (
            <div className="mt-4 space-y-2 rounded-xl border border-emerald-300 bg-emerald-50 p-3 dark:border-emerald-500/30 dark:bg-emerald-500/10">
              <p className="text-sm font-medium text-emerald-700 dark:text-emerald-400">Video saved for review</p>
              <div className="flex gap-2">
                <Button size="sm" variant="secondary" icon={<Download className="size-3.5" />} onClick={() => download(result.url, `promo-video.${result.mime.includes("mp4") ? "mp4" : "webm"}`)}>Download</Button>
                {campaignId && <Button size="sm" icon={<Save className="size-3.5" />} onClick={() => router.push(`/campaigns/${campaignId}`)}>Back to campaign</Button>}
              </div>
              {!result.mime.includes("mp4") && <p className="text-[11px] text-muted">This browser recorded WebM. Instagram needs MP4 — render in Chrome/Edge (MP4 supported) or convert before publishing.</p>}
            </div>
          )}
        </Card>
      </div>

      <AssetPicker open={picker !== null} onClose={() => setPicker(null)} multiple={picker?.target === "photos"} kinds={picker?.target === "scene" ? "upload,product,image,clip" : "upload,product,image"} accept="image/*,video/*"
        title={picker?.target === "scene" ? "Media for this scene" : "Add product photos"}
        onPick={(a) => {
          if (picker?.target === "photos") setPhotos((p) => [...p, ...a.filter((x) => x.mime.startsWith("image/"))]);
          else if (picker?.target === "scene" && a[0]) {
            if (a[0].mime.startsWith("image/") && !photos.some((p) => p.id === a[0].id)) setPhotos((p) => [...p, a[0]]);
            updateScene(picker.index, { mediaUrl: a[0].url, mediaType: a[0].mime.startsWith("video/") ? "video" : "image" });
          }
        }} />
    </div>
  );
}

export default function VideoPage() {
  return <Suspense fallback={<div className="grid h-64 place-items-center"><Spinner /></div>}><VideoStudio /></Suspense>;
}
