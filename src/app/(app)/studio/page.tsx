"use client";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowUpRight, Check, ChevronDown, Clapperboard, Download, Image as ImageIcon, ImagePlus, Loader2, Palette, Play, RotateCcw,
  Sparkles, Volume2, VolumeX, Wand2, Wrench, X, AlertTriangle,
} from "lucide-react";
import { api, download, timeAgo, useApi, type AssetView, type JobView } from "@/lib/client";
import { AssetPicker } from "@/components/assets";
import { useMe } from "@/components/shell";
import { useToast, cx } from "@/components/ui";
import { AgentHero } from "@/components/agent";
import { CAMERA_MOVES, LOOKS, PRESETS, STUDIO_MODELS, type StudioKind, type StudioMode, type StudioModel } from "@/lib/studio";

type StudioData = { configured: boolean; ready?: { kie: boolean; gemini: boolean; pollinations: boolean }; models: StudioModel[]; jobs: JobView[] };
const KINDS: { id: StudioKind; label: string; icon: typeof Clapperboard }[] = [
  { id: "video", label: "Video", icon: Clapperboard },
  { id: "image", label: "Image", icon: ImageIcon },
  { id: "tool", label: "Tools", icon: Wrench },
];
const ASPECT_BOX: Record<string, string> = { "9:16": "h-4 w-[9px]", "16:9": "h-[9px] w-4", "1:1": "size-3", "4:5": "h-[14px] w-[11px]", "3:4": "h-[14px] w-[10px]", "4:3": "h-[10px] w-[14px]", "2:3": "h-[15px] w-[10px]", "3:2": "h-[10px] w-[15px]", "21:9": "h-[7px] w-4" };

export default function StudioPage() {
  const { refresh } = useMe();
  const toast = useToast();
  const d = useApi<StudioData>("/api/studio");
  const [kind, setKind] = useState<StudioKind>("video");
  const [modelId, setModelId] = useState("seedance-2");
  const [pickerOpen, setPickerOpen] = useState(false);
  const [mode, setMode] = useState<StudioMode>("text");
  const [prompt, setPrompt] = useState("");
  const [aspect, setAspect] = useState("");
  const [duration, setDuration] = useState(0);
  const [resolution, setResolution] = useState("");
  const [audio, setAudio] = useState(true);
  const [refs, setRefs] = useState<AssetView[]>([]);
  const [assetPicker, setAssetPicker] = useState(false);
  const [busy, setBusy] = useState<"gen" | "enhance" | null>(null);
  const [jobs, setJobs] = useState<JobView[] | null>(null);

  const models = d.data?.models || [];
  const model = models.find((m) => m.id === modelId);
  const list = jobs ?? d.data?.jobs ?? [];

  // Settings fall back to the model's defaults whenever the chosen value isn't supported.
  const eff = useMemo(() => {
    if (!model) return null;
    return {
      mode: model.modes.includes(mode) ? mode : model.modes[0],
      aspect: model.aspects.includes(aspect) ? aspect : model.aspects[0] || "",
      duration: model.durations.includes(duration) ? duration : model.durations[0] || 0,
      resolution: model.resolutions.some((r) => r.value === resolution) ? resolution : model.resolutions[0]?.value || "",
      audio: model.audio === "always" ? true : model.audio ? audio : false,
    };
  }, [model, mode, aspect, duration, resolution, audio]);
  const cost = model && eff ? STUDIO_MODELS.find((x) => x.id === model.id)?.credits(eff) ?? 0 : 0;
  const prov = model?.provider || "kie";
  const modelReady = prov === "pollinations" || (prov === "gemini" ? d.data?.ready?.gemini : d.data?.configured);
  const modelLabel = modelReady ? (cost ? `${cost} credits` : "Free") : prov === "gemini" ? "Needs Gemini key" : model?.kind === "image" ? "Free demo" : "Needs kie.ai key";

  const chooseKind = (k: StudioKind) => {
    setKind(k);
    const first = models.find((m) => m.kind === k);
    if (first) setModelId(first.id);
    setMode(k === "tool" ? "image" : "text");
  };

  // Poll running generations until they finish.
  const running = list.filter((j) => j.status === "queued" || j.status === "running").map((j) => j.id).join(",");
  const listRef = useRef(list);
  useEffect(() => { listRef.current = list; });
  useEffect(() => {
    if (!running) return;
    const t = setInterval(async () => {
      const ids = running.split(",");
      const updated = await Promise.all(ids.map((id) => api<{ job: JobView }>(`/api/jobs/${id}`).then((r) => r.job).catch(() => null)));
      const byId = new Map(updated.filter(Boolean).map((j) => [j!.id, j!]));
      setJobs(listRef.current.map((j) => byId.get(j.id) || j));
      if (updated.some((j) => j && (j.status === "succeeded" || j.status === "failed"))) void refresh();
    }, 5000);
    return () => clearInterval(t);
  }, [running, refresh]);

  const addChip = (text: string) => setPrompt((p) => (p.trim() ? `${p.trim().replace(/[.,]?$/, ",")} ${text}` : text));

  const enhance = async () => {
    if (!prompt.trim()) return toast("Write a short idea first", "error");
    setBusy("enhance");
    try {
      const r = await api<{ prompt: string }>("/api/studio/enhance", { body: { prompt, kind: kind === "image" ? "image" : "video" } });
      setPrompt(r.prompt);
    } catch (e) {
      toast(e instanceof Error ? e.message : "Couldn't enhance", "error");
    } finally {
      setBusy(null);
    }
  };

  const generate = async () => {
    if (!model || !eff) return;
    if (eff.mode === "image" && !refs.length) return toast("Add a reference photo first", "error");
    if (model.promptMax && !prompt.trim()) return toast("Describe what you want to create", "error");
    setBusy("gen");
    try {
      const r = await api<{ job: JobView }>("/api/studio", { body: { modelId: model.id, prompt, ...eff, imageAssetIds: eff.mode === "image" ? refs.map((a) => a.id) : [] } });
      setJobs([r.job, ...list]);
      void refresh();
      toast(r.job.provider === "demo" ? "Demo image created. Add a kie.ai key for real AI images." : `${model.name} is generating. This usually takes 1–5 minutes.`, r.job.provider === "demo" ? "info" : "ok");
    } catch (e) {
      toast(e instanceof Error ? e.message : "Generation failed", "error");
    } finally {
      setBusy(null);
    }
  };

  const reuse = (j: JobView) => {
    const i = j.input as Record<string, unknown>;
    const m = models.find((x) => x.id === i.modelId);
    if (!m) return;
    setKind(m.kind); setModelId(m.id); setPrompt(String(i.prompt || "")); setMode((i.mode as StudioMode) || m.modes[0]);
    setAspect(String(i.aspect || "")); setDuration(Number(i.duration) || 0); setResolution(String(i.resolution || ""));
    document.getElementById("studio-prompt")?.focus();
  };

  if (!d.data) return <div className="grid h-[70vh] place-items-center"><Loader2 className="size-6 animate-spin text-muted" /></div>;

  return (
    <div className="mx-auto max-w-[1500px]">
      <AgentHero tour="studio-hero" title="AI Studio" subtitle="Premium AI video and image models for your marketing"
        steps={["Pick a model", "Describe or add a photo", "Generate"]}
        tips={["Start from your real product photo (“Animate a photo”) so the product stays exactly the same.", "Press Enhance prompt. I turn a short idea into a detailed, professional prompt.", "Short clips (5–8s) are cheaper and perfect for Reels. Join them in the Video Generator.", "You can leave the page while it generates. Results are saved to your Library."]}>
        <div data-tour="studio-kinds" className="flex rounded-2xl bg-white/80 p-1 shadow-sm dark:bg-white/5">
          {KINDS.map((k) => (
            <button key={k.id} onClick={() => chooseKind(k.id)} className={cx("flex items-center gap-2 rounded-xl px-4 py-2 text-sm transition", kind === k.id ? "btn-blue" : "text-muted hover:text-ink")}>
              <k.icon className="size-4" />{k.label}
            </button>
          ))}
        </div>
        {d.data.ready?.gemini && <span className="flex items-center gap-2 rounded-full bg-white/80 px-3.5 py-2 text-[13px] shadow-sm dark:bg-white/5"><span className="size-2 rounded-full bg-[#36a379]" />Google Gemini connected</span>}
        <span className="flex items-center gap-2 rounded-full bg-white/80 px-3.5 py-2 text-[13px] shadow-sm dark:bg-white/5"><span className="size-2 rounded-full bg-[#36a379]" />Free models on</span>
        {d.data.configured ? (
          <span className="flex items-center gap-2 rounded-full bg-white/80 px-3.5 py-2 text-[13px] shadow-sm dark:bg-white/5"><span className="size-2 rounded-full bg-[#36a379]" />kie.ai connected</span>
        ) : (
          <Link href="#setup" className="flex items-center gap-2 rounded-full bg-amber-50 px-3.5 py-2 text-[13px] text-amber-800 ring-1 ring-amber-200"><AlertTriangle className="size-3.5" />Demo mode: add a kie.ai key</Link>
        )}
      </AgentHero>

      <div className="grid gap-4 lg:grid-cols-[420px_minmax(0,1fr)]">
        {/* ---------------- Controls ---------------- */}
        <div className="space-y-3">
          {/* Model */}
          <div data-tour="studio-model" className="glass relative rounded-3xl p-2">
            <button onClick={() => setPickerOpen((o) => !o)} className="flex w-full items-center gap-3 rounded-2xl p-3 text-left transition hover:bg-[#f3f6fd] dark:hover:bg-white/5">
              <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-[#5b8def] to-[#8e6fee] text-[15px] font-semibold text-white">{model?.maker[0]}</span>
              <span className="min-w-0 flex-1">
                <span className="flex items-center gap-2 text-[16px] font-medium">{model?.name}{model?.badge && <span className="rounded-full bg-[#ff5d7a] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-white">{model.badge}</span>}</span>
                <span className="block truncate text-[13px] text-muted">{model?.maker} · {model?.blurb}</span>
              </span>
              <ChevronDown className={cx("size-5 shrink-0 text-muted transition", pickerOpen && "rotate-180")} />
            </button>
            {pickerOpen && (
              <div className="page-in absolute inset-x-0 top-full z-30 mt-2 max-h-[60vh] overflow-y-auto rounded-3xl solid-pop p-2 scrollbar-thin">
                {models.filter((m) => m.kind === kind).map((m) => (
                  <button key={m.id} onClick={() => { setModelId(m.id); setPickerOpen(false); }} className={cx("flex w-full items-start gap-3 rounded-2xl p-3 text-left transition hover:bg-[#f3f6fd] dark:hover:bg-white/5", m.id === modelId && "bg-[#eef3ff] dark:bg-white/10")}>
                    <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-[#eef3ff] text-sm font-semibold text-[#3d63c9]">{m.maker[0]}</span>
                    <span className="min-w-0 flex-1">
                      <span className="flex flex-wrap items-center gap-2 text-[15px] font-medium">{m.name}<span className="text-[12px] font-normal text-muted">{m.maker}</span>{m.badge && <span className="rounded-full bg-[#f4efff] px-2 py-0.5 text-[10px] uppercase tracking-wide text-[#7c5ce0]">{m.badge}</span>}</span>
                      <span className="mt-0.5 block text-[13px] leading-snug text-muted">{m.blurb}</span>
                      <span className="mt-1.5 flex flex-wrap gap-1.5 text-[11px] text-muted">
                        {m.modes.includes("text") && m.kind !== "tool" && <span>Text → {m.kind}</span>}{m.modes.includes("image") && m.kind !== "tool" && <span>· Photo → {m.kind}</span>}
                        {m.durations.length > 0 && <span>· {Math.min(...m.durations)}–{Math.max(...m.durations)}s</span>}
                        {m.audio && <span>· {m.audio === "always" ? "with sound" : "optional sound"}</span>}
                      </span>
                    </span>
                    {m.id === modelId && <Check className="mt-1 size-4 shrink-0" />}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Mode + references */}
          {model && model.kind !== "tool" && model.modes.length > 1 && (
            <div className="grid grid-cols-2 gap-1 rounded-2xl bg-white/80 p-1 shadow-sm dark:bg-white/5">
              {model.modes.map((m) => (
                <button key={m} onClick={() => setMode(m)} className={cx("rounded-xl py-2 text-sm transition", eff?.mode === m ? "btn-blue" : "text-muted hover:text-ink")}>
                  {m === "text" ? `Text to ${model.kind}` : model.kind === "video" ? "Animate a photo" : "Edit / use photos"}
                </button>
              ))}
            </div>
          )}
          {eff?.mode === "image" && model && (
            <div className="glass rounded-3xl p-4">
              <p className="mb-3 text-[13px] text-muted">{model.kind === "video" ? "Start frame: your real product photo" : model.kind === "tool" ? "Photo to process" : `Reference photos (up to ${model.maxImages})`}</p>
              <div className="flex flex-wrap gap-2">
                {refs.slice(0, Math.max(1, model.maxImages)).map((a) => (
                  <div key={a.id} className="group relative size-20 overflow-hidden rounded-2xl bg-[#eef1f8]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={a.url} alt={a.title} className="size-full object-cover" />
                    <button onClick={() => setRefs(refs.filter((r) => r.id !== a.id))} className="absolute right-1 top-1 grid size-6 place-items-center rounded-full bg-black/60 text-white opacity-0 transition group-hover:opacity-100" aria-label="Remove"><X className="size-3.5" /></button>
                  </div>
                ))}
                {refs.length < Math.max(1, model.maxImages) && (
                  <button onClick={() => setAssetPicker(true)} className="grid size-20 place-items-center rounded-2xl border border-dashed border-[#cfd8ee] bg-[#f8faff] text-[#5b8def] transition hover:border-[#5b8def]"><ImagePlus className="size-6" /></button>
                )}
              </div>
            </div>
          )}

          {/* Prompt */}
          {model && model.promptMax > 0 && (
            <div data-tour="studio-prompt" className="glass rounded-3xl p-4">
              <textarea id="studio-prompt" value={prompt} onChange={(e) => setPrompt(e.target.value)} rows={5} maxLength={model.promptMax}
                placeholder={kind === "video" ? "Describe the shot: subject, action, setting, camera, mood…" : "Describe the image: product, setting, lighting, style…"}
                className="w-full resize-none bg-transparent text-[15px] leading-relaxed outline-none placeholder:text-muted" />
              <div className="mt-2 flex flex-wrap items-center gap-2 border-t border-[#eef0f6] pt-3 dark:border-white/10">
                <button onClick={() => void enhance()} disabled={busy === "enhance"} className="flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#eef3ff] to-[#f4efff] px-3 py-1.5 text-[13px] font-medium text-[#3d63c9] transition hover:shadow-md disabled:opacity-50">
                  {busy === "enhance" ? <Loader2 className="size-3.5 animate-spin" /> : <Wand2 className="size-3.5" />}Enhance prompt
                </button>
                {prompt && <button onClick={() => setPrompt("")} className="rounded-full px-2.5 py-1.5 text-[13px] text-muted hover:text-ink">Clear</button>}
                <span className="ml-auto text-[11px] text-muted">{prompt.length}/{model.promptMax}</span>
              </div>
              {kind === "video" && <ChipRow label="Camera" items={CAMERA_MOVES} onPick={addChip} />}
              <ChipRow label="Look" items={LOOKS} onPick={addChip} />
              <ChipRow label="Ideas" items={PRESETS.filter((p) => p.kind === (kind === "image" ? "image" : "video")).map((p) => ({ label: p.label, text: p.prompt }))} onPick={(t) => setPrompt(t)} />
            </div>
          )}

          {/* Settings */}
          {model && eff && (
            <div data-tour="studio-settings" className="glass space-y-4 rounded-3xl p-4">
              {model.aspects.length > 0 && !(model.kind === "video" && eff.mode === "image" && model.id.startsWith("kling-2")) && (
                <Setting label="Size">
                  {model.aspects.map((a) => (
                    <Pill key={a} on={eff.aspect === a} onClick={() => setAspect(a)}><span className={cx("rounded-[3px] border-[1.5px] border-current", ASPECT_BOX[a] || "size-3")} />{a}</Pill>
                  ))}
                </Setting>
              )}
              {model.durations.length > 1 && <Setting label="Length">{model.durations.map((s) => <Pill key={s} on={eff.duration === s} onClick={() => setDuration(s)}>{s}s</Pill>)}</Setting>}
              {model.resolutions.length > 1 && <Setting label={model.kind === "tool" ? "Scale" : "Quality"}>{model.resolutions.map((r) => <Pill key={r.value} on={eff.resolution === r.value} onClick={() => setResolution(r.value)}>{r.label}</Pill>)}</Setting>}
              {model.kind === "video" && (
                <Setting label="Sound">
                  {model.audio === true ? (
                    <>
                      <Pill on={eff.audio} onClick={() => setAudio(true)}><Volume2 className="size-3.5" />On</Pill>
                      <Pill on={!eff.audio} onClick={() => setAudio(false)}><VolumeX className="size-3.5" />Off</Pill>
                    </>
                  ) : <span className="py-1.5 text-[13px] text-muted">{model.audio === "always" ? "Generated with sound" : "Silent model"}</span>}
                </Setting>
              )}
            </div>
          )}

          <button data-tour="studio-generate" onClick={() => void generate()} disabled={busy === "gen"} className="btn-blue group flex h-14 w-full items-center justify-between rounded-full pl-6 pr-2 text-[16px] font-medium transition hover:-translate-y-0.5 disabled:opacity-60">
            <span className="flex items-center gap-2">{busy === "gen" ? <Loader2 className="size-5 animate-spin" /> : <Sparkles className="size-5" />}Generate</span>
            <span className="flex items-center gap-2"><span className="rounded-full bg-white/20 px-3 py-1 text-[13px]">{modelLabel}</span><span className="grid size-10 place-items-center rounded-full bg-white/25 transition duration-300 group-hover:rotate-45"><ArrowUpRight className="size-5" /></span></span>
          </button>

          {!d.data.configured && (
            <div id="setup" className="rounded-3xl border border-amber-200 bg-amber-50 p-4 text-[13px] leading-relaxed text-amber-900/85">
              <p className="font-medium text-amber-900">Turn on real AI generation</p>
              <ol className="mt-2 list-decimal space-y-1 pl-4">
                <li>Create an account at kie.ai, add credits and copy your API key.</li>
                <li>Put <code className="rounded bg-amber-100 px-1">KIE_API_KEY=your_key</code> in <code className="rounded bg-amber-100 px-1">web/.env.local</code>.</li>
                <li>Restart the server. Every model here then generates for real.</li>
              </ol>
              <p className="mt-2 text-amber-900/60">Until then, images use demo artwork and video models are unavailable.</p>
            </div>
          )}
        </div>

        {/* ---------------- Gallery ---------------- */}
        <div data-tour="studio-gallery" className="glass min-h-[60vh] rounded-3xl p-3">
          {list.length === 0 ? (
            <Empty kind={kind} />
          ) : (
            <div className="columns-1 gap-3 sm:columns-2 2xl:columns-3 [&>*]:mb-3">
              {list.map((j) => <Result key={j.id} job={j} models={models} onReuse={() => reuse(j)} />)}
            </div>
          )}
        </div>
      </div>

      <AssetPicker open={assetPicker} onClose={() => setAssetPicker(false)} multiple={(model?.maxImages || 1) > 1} kinds="upload,product,image,poster,logo" accept="image/jpeg,image/png,image/webp"
        title={kind === "video" ? "Choose the start frame" : "Choose photos"} onPick={(a) => { setRefs([...refs, ...a.filter((x) => !refs.some((r) => r.id === x.id))].slice(0, Math.max(1, model?.maxImages || 1))); setAssetPicker(false); }} />
    </div>
  );
}

function ChipRow({ label, items, onPick }: { label: string; items: { label: string; text: string }[]; onPick: (t: string) => void }) {
  return (
    <div className="mt-3 flex items-start gap-2">
      <span className="w-12 shrink-0 pt-1.5 text-[11px] uppercase tracking-wider text-muted">{label}</span>
      <div className="flex flex-wrap gap-1.5">
        {items.map((c) => <button key={c.label} onClick={() => onPick(c.text)} className="rounded-full border border-[#e4e7f1] bg-white px-2.5 py-1 text-[12px] text-[#525a70] transition hover:border-[#5b8def] hover:text-[#3d63c9] dark:border-white/10 dark:bg-white/5 dark:text-white/80">{c.label}</button>)}
      </div>
    </div>
  );
}

function Setting({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <p className="mb-2 text-[11px] uppercase tracking-wider text-muted">{label}</p>
      <div className="flex flex-wrap gap-1.5">{children}</div>
    </div>
  );
}

function Pill({ on, onClick, children }: { on: boolean; onClick: () => void; children: React.ReactNode }) {
  return <button onClick={onClick} className={cx("flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[13px] transition", on ? "btn-blue" : "border border-[#e4e7f1] bg-white text-[#525a70] hover:border-[#b9cbf7] hover:text-ink dark:border-white/10 dark:bg-white/5 dark:text-white/80")}>{children}</button>;
}

function Empty({ kind }: { kind: StudioKind }) {
  return (
    <div className="sticky top-24 flex flex-col items-center px-6 pb-16 pt-[14vh] text-center">
      <div className="grid size-16 place-items-center rounded-full bg-gradient-to-br from-[#eef3ff] to-[#f4efff] text-[#5b8def]">{kind === "image" ? <ImageIcon className="size-7" /> : kind === "tool" ? <Wrench className="size-7" /> : <Clapperboard className="size-7" />}</div>
      <p className="mt-5 text-[24px] font-medium tracking-[-0.02em]">Your creations appear here</p>
      <p className="mt-2 max-w-md text-[14px] leading-relaxed text-muted">Pick a model, describe the shot or start from your product photo, and generate. Each result is saved to your Library, ready for posters, videos and campaigns.</p>
    </div>
  );
}

function Result({ job, models, onReuse }: { job: JobView; models: StudioModel[]; onReuse: () => void }) {
  const i = job.input as Record<string, unknown>;
  const m = models.find((x) => x.id === i.modelId);
  const a = job.asset;
  const pending = job.status === "queued" || job.status === "running";
  const ratio = String(i.aspect || "1:1").split(":").map(Number);
  const pad = ratio.length === 2 && ratio[0] && ratio[1] ? `${(ratio[1] / ratio[0]) * 100}%` : "100%";
  return (
    <div className="group break-inside-avoid overflow-hidden rounded-2xl border border-white bg-white shadow-sm dark:border-white/10 dark:bg-white/5">
      <div className="relative bg-[#eef1f8] dark:bg-black/30">
        {a ? (
          a.mime.startsWith("video/") ? (
            <video src={`${a.url}#t=0.1`} preload="metadata" controls playsInline loop className="w-full" />
          ) : (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={a.url} alt={a.title} className="w-full" />
          )
        ) : (
          <div className="relative w-full" style={{ paddingBottom: pad, maxHeight: 520 }}>
            <div className={cx("absolute inset-0 grid place-items-center", pending && "skeleton opacity-20")} />
            <div className="absolute inset-0 grid place-items-center p-6 text-center">
              {pending ? (
                <div><Loader2 className="mx-auto size-7 animate-spin text-[#5b8def]" /><p className="mt-3 text-sm">Generating with {m?.name || job.model}…</p><p className="mt-1 text-xs text-muted">Usually 1–5 minutes. You can leave this page.</p></div>
              ) : job.status === "failed" ? (
                <div><AlertTriangle className="mx-auto size-6 text-rose-500" /><p className="mt-3 text-sm text-rose-600">Generation failed</p><p className="mt-1 line-clamp-3 text-xs text-muted">{job.error}</p>{job.credits_charged > 0 && <p className="mt-1 text-xs text-muted">Credits refunded</p>}</div>
              ) : (
                <p className="text-sm text-muted">No preview</p>
              )}
            </div>
          </div>
        )}
        {a?.mime.startsWith("video/") && <span className="pointer-events-none absolute left-3 top-3 flex items-center gap-1 rounded-full bg-black/50 px-2 py-0.5 text-[11px] text-white backdrop-blur"><Play className="size-3 fill-white" />{String(i.duration || "")}s</span>}
      </div>
      <div className="p-3">
        <div className="flex items-center justify-between gap-2 text-[12px] text-muted">
          <span className="truncate">{m?.name || job.model}{job.provider === "demo" ? " · demo" : ""} · {timeAgo(job.created_at)}</span>
          {job.credits_charged > 0 && <span className="shrink-0">{job.credits_charged} cr</span>}
        </div>
        {Boolean(i.prompt) && <p className="mt-1.5 line-clamp-2 text-[13px] leading-snug">{String(i.prompt)}</p>}
        <div className="mt-3 flex flex-wrap gap-1.5">
          <button onClick={onReuse} className="flex items-center gap-1.5 rounded-full bg-[#f1f4fb] px-3 py-1.5 text-[12px] transition hover:bg-[#e6edff] hover:text-[#3d63c9] dark:bg-white/10"><RotateCcw className="size-3.5" />Reuse</button>
          {a && <button onClick={() => void download(a.url, `${a.title || "creation"}`)} className="flex items-center gap-1.5 rounded-full bg-[#f1f4fb] px-3 py-1.5 text-[12px] transition hover:bg-[#e6edff] hover:text-[#3d63c9] dark:bg-white/10"><Download className="size-3.5" />Download</button>}
          {a && a.kind === "image" && <Link href={`/create/poster?asset=${a.id}`} className="flex items-center gap-1.5 rounded-full bg-[#f1f4fb] px-3 py-1.5 text-[12px] transition hover:bg-[#e6edff] hover:text-[#3d63c9] dark:bg-white/10"><Palette className="size-3.5" />Make poster</Link>}
        </div>
      </div>
    </div>
  );
}
