"use client";
import { Suspense, useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Clapperboard, Wand2, ImagePlus, Play, Square, Film, Sparkles, Mic, Trash2, Plus, Download, Save, Info, ShieldCheck, AlertTriangle } from "lucide-react";
import { api, uploadFile, waitForJob, download, type AssetView, type Brief, type JobView } from "@/lib/client";
import { useMe } from "@/components/shell";
import { VideoComposer, VIDEO_FORMATS, type ComposerScene } from "@/components/video/composer";
import { AssetPicker, AssetThumb } from "@/components/assets";
import { Button, Card, Field, Input, Select, Textarea, Badge, Spinner, cx, useToast } from "@/components/ui";
import { IdeaChip, StepTitle } from "@/components/glass";
import { AgentHero } from "@/components/agent";
import { EnginePicker } from "@/components/engine-picker";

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
      else { updateScene(i, { jobStatus: "succeeded" }); toast("Motion graphics: the scene uses animated camera motion on your photo. Pick an AI video model above for generated clips.", "info"); }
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
        toast("Browser voice preview. Pick Gemini or ElevenLabs in the voice model above for a recorded AI voice.", "info");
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

  const IDEAS = [
    { emoji: "🪔", label: "Festive offer reel", v: { goal: "Festive season offer", style: "festive, warm lights, celebratory", duration: 20, cta: "Visit us this festive season" } },
    { emoji: "✨", label: "New arrival", v: { goal: "New collection launch", style: "luxury cinematic, elegant", duration: 15, cta: "Shop the new collection" } },
    { emoji: "🍛", label: "Restaurant special", v: { goal: "Weekend special dish", style: "warm, appetising, close-ups", duration: 15, cta: "Order now" } },
    { emoji: "🏡", label: "Property tour", v: { goal: "New apartments open for booking", style: "bright, premium, wide shots", duration: 30, cta: "Book a site visit" } },
    { emoji: "💪", label: "Gym membership", v: { goal: "New year membership offer", style: "energetic, bold, fast cuts", duration: 15, cta: "Join today" } },
  ];
  const ready = setup.goal.trim() || setup.product.trim();

  return (
    <div className="mx-auto max-w-[1440px]">
      <AgentHero tour="video-hero" title="Video Generator" subtitle="Turn a short brief and your product photos into a ready-to-post video ad"
        steps={["Write the brief", "AI writes the storyboard", "Preview & render"]}
        tips={["Use your real product photos. I animate them with camera motion, so the product always looks exactly right.", "Reels (9:16) get the most reach on Instagram. Keep them 15–20 seconds.", "Put the offer in the first 3 seconds. That's when most people decide to keep watching.", "Write the exact offer, like “Flat 20% off till Sunday”. I never change prices or offers."]}>
        {scenes.length > 0 ? <>
          <Button variant="secondary" icon={busy === "preview" ? <Square className="size-4" /> : <Play className="size-4" />} disabled={busy === "render"} onClick={() => void preview()}>{busy === "preview" ? "Stop" : "Preview"}</Button>
          <Button icon={<Film className="size-4" />} loading={busy === "render"} disabled={busy === "preview"} onClick={() => void render()}>Render video</Button>
        </> : <span className="flex items-center gap-1.5 rounded-full bg-white/80 px-3 py-1.5 text-[12.5px] text-muted dark:bg-white/5"><Info className="size-3.5" />About 2 credits for the script · rendering is free</span>}
      </AgentHero>

      <div className="grid gap-5 xl:grid-cols-[370px_minmax(0,1fr)_330px]">
        {/* 1. Brief */}
        <Card data-tour="video-brief" className="h-fit space-y-3 p-5">
          <div data-tour="video-models" className="grid gap-1.5 rounded-2xl bg-[#f5f7fc] p-2 dark:bg-white/5">
            <p className="px-1.5 pt-0.5 text-[11.5px] text-muted">AI models</p>
            <EnginePicker kind="text" block />
            <EnginePicker kind="video" block />
            <EnginePicker kind="voice" block />
          </div>
          <StepTitle n={1} title="Brief" hint="What is this video about?" />
          <div className="flex flex-wrap gap-1.5">
            {IDEAS.map((i) => <IdeaChip key={i.label} emoji={i.emoji} label={i.label} active={setup.goal === i.v.goal} onClick={() => setSetup((x) => ({ ...x, ...i.v }))} />)}
          </div>
          <Field label="Goal"><Input placeholder="e.g. New bridal collection" value={setup.goal} onChange={(e) => setSetup({ ...setup, goal: e.target.value })} /></Field>
          <Field label="Product or service"><Input placeholder="e.g. Gold bridal necklace sets" value={setup.product} onChange={(e) => setSetup({ ...setup, product: e.target.value })} /></Field>
          <Field label="Offer" hint="Exact wording. It is shown exactly as you type it."><Input placeholder="e.g. 15% off making charges" value={setup.offer} onChange={(e) => setSetup({ ...setup, offer: e.target.value })} /></Field>
          <Field label="Style"><Input placeholder="luxury cinematic, traditional, energetic…" value={setup.style} onChange={(e) => setSetup({ ...setup, style: e.target.value })} /></Field>
          <div>
            <p className="mb-1.5 text-[12.5px] text-muted">Format</p>
            <div className="grid grid-cols-4 gap-1.5">
              {(Object.keys(VIDEO_FORMATS) as VFormat[]).map((k) => {
                const [w, h] = k.split(":").map(Number);
                return (
                  <button key={k} onClick={() => setFormat(k)} title={VIDEO_FORMATS[k].label} className={cx("flex flex-col items-center gap-1 rounded-xl border py-2 text-[11px] transition", k === format ? "border-[#5b8def] bg-[#eef3ff] text-[#3d63c9]" : "border-[#e4e7f1] bg-white hover:border-[#b9cbf7] dark:border-white/10 dark:bg-white/5")}>
                    <span className="rounded-[4px] border-2 border-current" style={{ width: (w / Math.max(w, h)) * 22, height: (h / Math.max(w, h)) * 22 }} />{k}
                  </button>
                );
              })}
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <Field label="Duration"><Select value={setup.duration} onChange={(e) => setSetup({ ...setup, duration: Number(e.target.value) })}>{[10, 15, 20, 30, 45].map((d) => <option key={d} value={d}>{d} seconds</option>)}</Select></Field>
            <Field label="Music"><Select value={setup.music} onChange={(e) => setSetup({ ...setup, music: e.target.value as "luxury" })}><option value="luxury">Luxury pad</option><option value="upbeat">Upbeat</option><option value="calm">Calm</option><option value="none">No music</option></Select></Field>
            <Field label="Language"><Input value={setup.language} onChange={(e) => setSetup({ ...setup, language: e.target.value })} /></Field>
            <Field label="End-card button"><Input value={setup.cta} onChange={(e) => setSetup({ ...setup, cta: e.target.value })} /></Field>
          </div>
          <div data-tour="video-photos" className="rounded-2xl border border-dashed border-[#cfd8ee] bg-[#f8faff] p-3 dark:border-white/10 dark:bg-white/5">
            <p className="mb-2 flex items-center justify-between text-[12.5px]"><span>Product photos</span><span className="text-muted">{photos.length} added</span></p>
            <div className="grid grid-cols-4 gap-2">
              {photos.map((p) => (
                <div key={p.id} className="group relative aspect-square overflow-hidden rounded-xl">
                  <AssetThumb asset={p} />
                  <button onClick={() => setPhotos((x) => x.filter((y) => y.id !== p.id))} className="absolute right-1 top-1 hidden rounded-md bg-black/60 p-0.5 text-white group-hover:block" aria-label="Remove"><Trash2 className="size-3" /></button>
                </div>
              ))}
              <button onClick={() => setPicker({ target: "photos" })} className="grid aspect-square place-items-center rounded-xl border border-[#d5ddf0] bg-white text-[#5b8def] transition hover:border-[#5b8def] hover:bg-[#eef3ff] dark:border-white/10 dark:bg-white/5" title="Add photos"><ImagePlus className="size-5" /></button>
            </div>
          </div>
          <div data-tour="video-write">
            <Button className="w-full" size="lg" icon={<Wand2 className="size-4" />} loading={busy === "script"} disabled={!ready} onClick={() => void writeStoryboard()}>{scenes.length ? "Rewrite script & storyboard" : "Write script & storyboard"}</Button>
            {!ready && <p className="mt-1.5 text-center text-[11.5px] text-muted">Add a goal or product to begin, or pick an idea above</p>}
          </div>
        </Card>

        {/* 2. Storyboard */}
        <div data-tour="video-storyboard" className="min-w-0 space-y-3">
          {scenes.length === 0 ? (
            <Card className="p-6">
              <StepTitle n={2} title="Storyboard" hint="Your scenes will appear here" />
              <div className="grid gap-3 sm:grid-cols-3">
                {[
                  { icon: Sparkles, t: "Hook", d: "A strong first 3 seconds that stops the scroll" },
                  { icon: Clapperboard, t: "Scenes", d: "Your product photos with smooth camera moves" },
                  { icon: Film, t: "Offer & end card", d: "Your offer, logo, contact and call to action" },
                ].map((x, i) => (
                  <div key={x.t} className="rounded-2xl border border-[#eef0f6] bg-gradient-to-b from-[#f7f9ff] to-white p-4 dark:border-white/10 dark:from-white/5 dark:to-transparent">
                    <span className="grid size-10 place-items-center rounded-2xl bg-white text-[#5b8def] shadow-sm dark:bg-white/10"><x.icon className="size-5" /></span>
                    <p className="mt-3 text-[14px]">{i + 1}. {x.t}</p>
                    <p className="mt-0.5 text-[12.5px] leading-snug text-muted">{x.d}</p>
                  </div>
                ))}
              </div>
              <div className="mt-4 rounded-2xl bg-[#f6f8fe] p-4 text-[13px] leading-relaxed dark:bg-white/5">
                <p className="mb-1 flex items-center gap-1.5 font-medium"><ShieldCheck className="size-4 text-emerald-600" />How it works</p>
                <ol className="list-decimal space-y-0.5 pl-5 text-muted">
                  <li>Fill in the brief on the left, or tap a quick idea.</li>
                  <li>Add 2–5 real product photos.</li>
                  <li>Press <b className="font-medium text-ink">Write script & storyboard</b>. The AI plans every scene, the voice-over and the caption.</li>
                  <li>Edit anything, preview, then render. The video is saved to your Library for approval.</li>
                </ol>
              </div>
            </Card>
          ) : (
            <>
              <Card className="flex flex-wrap items-center justify-between gap-2 px-5 py-3.5">
                <StepTitle n={2} title="Storyboard" hint={`${scenes.length} scenes · ${total} seconds`} />
                {qc && (qc.ok ? <Badge tone="green"><ShieldCheck className="size-3" /> Quality check passed</Badge> : <Badge tone="amber"><AlertTriangle className="size-3" /> {qc.issues.join(" ")}</Badge>)}
              </Card>
              {scenes.map((s, i) => (
                <Card key={i} className="flex gap-3 p-3 transition hover:shadow-[0_18px_40px_-26px_rgba(56,72,130,.6)]">
                  <button onClick={() => setPicker({ target: "scene", index: i })} className="relative h-28 w-20 shrink-0 overflow-hidden rounded-xl border border-[#e4e7f1] bg-[#f3f5fb] dark:border-white/10 dark:bg-white/5" title="Change media">
                    {s.mediaUrl ? (s.mediaType === "video" ? <video src={s.mediaUrl} muted loop autoPlay playsInline className="h-full w-full object-cover" /> : /* eslint-disable-next-line @next/next/no-img-element */ <img src={s.mediaUrl} alt="" className="h-full w-full object-cover" />) : <span className="grid h-full place-items-center px-1 text-center text-[10px] text-muted">{s.kind === "endcard" ? "Brand card" : s.kind === "offer" ? "Offer card" : "Add media"}</span>}
                    {s.jobStatus === "running" || s.jobStatus === "queued" ? <span className="absolute inset-0 grid place-items-center bg-black/50"><Spinner className="size-5 text-white" /></span> : null}
                  </button>
                  <div className="min-w-0 flex-1 space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge tone="violet">{i + 1}. {s.kind}</Badge>
                      <select value={s.animation} onChange={(e) => updateScene(i, { animation: e.target.value as Scene["animation"] })} className="rounded-lg border border-[#e4e7f1] bg-white px-2 py-1 text-xs dark:border-white/10 dark:bg-white/5" title="Camera move">
                        {["zoom-in", "zoom-out", "pan-left", "pan-right", "fade"].map((a) => <option key={a}>{a}</option>)}
                      </select>
                      <label className="flex items-center gap-1 text-xs text-muted"><input type="number" min={2} max={15} value={s.duration} onChange={(e) => updateScene(i, { duration: Math.max(2, Number(e.target.value)) })} className="w-12 rounded-lg border border-[#e4e7f1] bg-white px-1.5 py-1 dark:border-white/10 dark:bg-white/5" />sec</label>
                      <div className="ml-auto flex gap-1">
                        {s.kind !== "endcard" && s.kind !== "offer" && <>
                          <Button size="sm" variant="secondary" icon={<Sparkles className="size-3.5" />} onClick={() => void animateScene(i, "i2v")} disabled={s.jobStatus === "running"}>Animate with AI</Button>
                          <Button size="sm" variant="ghost" onClick={() => void animateScene(i, "t2v")} disabled={s.jobStatus === "running"} title="Generate a scene from the prompt (no product)">AI scene</Button>
                        </>}
                        <button onClick={() => setScenes((x) => x.filter((_, j) => j !== i))} className="rounded-lg p-1.5 text-muted hover:text-red-500" aria-label="Delete scene"><Trash2 className="size-4" /></button>
                      </div>
                    </div>
                    <Input value={s.text} onChange={(e) => updateScene(i, { text: e.target.value })} placeholder="On-screen text" className="h-9" />
                    <Input value={s.subtext} onChange={(e) => updateScene(i, { subtext: e.target.value })} placeholder="Supporting text (optional)" className="h-9" />
                    <p className="truncate text-[11px] text-muted" title={s.visual}>🎬 {s.visual}</p>
                  </div>
                </Card>
              ))}
              <Button variant="secondary" icon={<Plus className="size-4" />} onClick={() => setScenes((x) => [...x.slice(0, -1), { kind: "detail", duration: 3, text: "", subtext: "", animation: "zoom-in", mediaUrl: photos[0]?.url ?? null, mediaType: photos[0] ? "image" : null, voiceover: "", ai_prompt: "", visual: "Extra scene" }, ...x.slice(-1)])}>Add scene</Button>
              <Card className="space-y-2 p-5">
                <StepTitle n={3} title="Voice-over" hint="Optional narration, generated by AI" right={<Mic className="size-4 text-muted" />} />
                <Textarea value={voiceScript} onChange={(e) => { setVoiceScript(e.target.value); setVoiceUrl(null); }} />
                <div className="flex items-center gap-2">
                  <Button variant="secondary" size="sm" loading={busy === "voice"} onClick={() => void generateVoice()}>Generate AI voice</Button>
                  {voiceUrl && <><audio src={voiceUrl} controls className="h-8" /><button onClick={() => setVoiceUrl(null)} className="text-xs text-muted hover:text-red-500">Remove</button></>}
                </div>
              </Card>
              <Card className="space-y-2 p-5">
                <StepTitle n={4} title="Caption & hashtags" hint="Ready to paste into Instagram or Facebook" />
                <Textarea value={caption} onChange={(e) => setCaption(e.target.value)} />
              </Card>
            </>
          )}
        </div>

        {/* Preview */}
        <Card data-tour="video-preview" className="h-fit p-5 xl:sticky xl:top-0">
          <StepTitle n={scenes.length ? 5 : 3} title="Preview" hint={`${f.label} · ${f.width}×${f.height}`} />
          <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#1b2340] to-[#2c2350]">
            <canvas ref={canvasRef} className="mx-auto block max-h-[460px] w-full object-contain" style={{ aspectRatio: `${f.width}/${f.height}` }} />
            {!scenes.length && <div className="absolute inset-0 grid place-items-center p-6 text-center text-white/70"><div><Film className="mx-auto size-8" /><p className="mt-2 text-[13px]">Your video plays here</p></div></div>}
          </div>
          {(busy === "preview" || busy === "render") && (
            <div className="mt-3">
              <div className="h-1.5 overflow-hidden rounded-full bg-[#eef1f8] dark:bg-white/10"><div className="h-full bg-gradient-to-r from-[#5b8def] to-[#9b7bf3] transition-all" style={{ width: `${Math.round(progress * 100)}%` }} /></div>
              <p className="mt-1 text-xs text-muted">{busy === "render" ? "Rendering in real time. Keep this tab open and visible." : "Playing preview"}</p>
            </div>
          )}
          <div data-tour="video-render" className="mt-3 grid grid-cols-2 gap-2">
            <Button variant="secondary" disabled={!scenes.length || busy === "render"} icon={busy === "preview" ? <Square className="size-4" /> : <Play className="size-4" />} onClick={() => void preview()}>{busy === "preview" ? "Stop" : "Preview"}</Button>
            <Button disabled={!scenes.length || busy === "preview"} loading={busy === "render"} icon={<Film className="size-4" />} onClick={() => void render()}>Render</Button>
          </div>
          {result && (
            <div className="mt-4 space-y-2 rounded-2xl border border-emerald-200 bg-emerald-50 p-3 dark:border-emerald-500/30 dark:bg-emerald-500/10">
              <p className="text-sm font-medium text-emerald-700 dark:text-emerald-400">Video saved for review 🎉</p>
              <div className="flex flex-wrap gap-2">
                <Button size="sm" variant="secondary" icon={<Download className="size-3.5" />} onClick={() => download(result.url, `promo-video.${result.mime.includes("mp4") ? "mp4" : "webm"}`)}>Download</Button>
                {campaignId ? <Button size="sm" icon={<Save className="size-3.5" />} onClick={() => router.push(`/campaigns/${campaignId}`)}>Back to campaign</Button> : <Button size="sm" variant="secondary" onClick={() => router.push("/calendar")}>Schedule</Button>}
              </div>
              {!result.mime.includes("mp4") && <p className="text-[11px] text-muted">This browser recorded WebM. Instagram needs MP4, so render in Chrome or Edge, or convert before publishing.</p>}
            </div>
          )}
          <div className="mt-4 space-y-1.5 border-t border-[#eef0f6] pt-3 text-[12px] text-muted dark:border-white/10">
            <p className="flex gap-2"><ShieldCheck className="size-3.5 shrink-0 text-emerald-600" />Your product is never redesigned: real photos, real offers.</p>
            <p className="flex gap-2"><Info className="size-3.5 shrink-0" />Use “Animate with AI” on a scene for generated motion (uses credits).</p>
          </div>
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
