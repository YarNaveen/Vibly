"use client";
/**
 * Demo work: two endless rows of reels, video ads and posters drifting in opposite directions.
 * Hover a piece to see it in full on the stage between the rows; click (or tap on phones and
 * tablets) to open a full-screen viewer with a Back button, arrows and swipe.
 */
import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { ArrowLeft, ArrowUpRight, ChevronLeft, ChevronRight, Play, X } from "lucide-react";
import { BASE_PATH } from "@/lib/base-path";
import { POSTERS, REELS, YOUTUBE, type Item } from "./demo-work";
import { Btn, D, EASE, Heading, OR, WA } from "./studio-ui";

type Kind = "short" | "youtube" | "poster";
type Piece = Item & { kind: Kind; ratio: number; thumb: string };

const slug = (src: string) => src.split("/").pop()!.replace(/\.(mp4|jpg)$/, "");
// clips that are not exactly 16:9 (from the files themselves)
const WIDE: Record<string, number> = { "diwali-diya": 1602 / 1080, "skincare-portrait": 1800 / 1080, "clinic-nurse": 1800 / 1080 };
const piece = (it: Item, kind: Kind): Piece => ({
  ...it, kind,
  ratio: kind === "short" ? 9 / 16 : kind === "youtube" ? WIDE[slug(it.src)] ?? 16 / 9 : (it.w ?? 1) / (it.h ?? 1),
  thumb: kind === "poster" ? it.src : `${BASE_PATH}/videos/demo/thumbs/${slug(it.src)}.jpg`,
});
const SHORTS = REELS.map((x) => piece(x, "short"));
const ADS = YOUTUBE.map((x) => piece(x, "youtube"));
const POST = POSTERS.map((x) => piece(x, "poster"));
/** Mix the three kinds so every row shows a little of everything. */
const ALL: Piece[] = (() => {
  const out: Piece[] = [];
  for (let i = 0; i < Math.max(SHORTS.length, ADS.length, POST.length); i++) {
    if (POST[i]) out.push(POST[i]);
    if (SHORTS[i]) out.push(SHORTS[i]);
    if (ADS[i]) out.push(ADS[i]);
    if (POST[i + 26]) out.push(POST[i + 26]);
  }
  return [...new Set(out)];
})();

const TABS: { id: string; label: string; list: Piece[] }[] = [
  { id: "all", label: "All", list: ALL },
  { id: "video", label: "AI videos", list: [...SHORTS, ...ADS] },
  { id: "short", label: "Shorts & reels", list: SHORTS },
  { id: "youtube", label: "YouTube ads", list: ADS },
  { id: "poster", label: "Posters", list: POST },
];
const KIND: Record<Kind, string> = { short: "Short · 9:16", youtube: "YouTube ad · 16:9", poster: "Poster" };
const HEIGHTS = [200, 250, 175, 230, 160, 215];

/* ------------------------------------------------------------------ */

function Tile({ p, n, top, onHover, onOpen }: { p: Piece; n: number; top: boolean; onHover: (p: Piece) => void; onOpen: () => void }) {
  const [hot, setHot] = useState(false);
  const h = HEIGHTS[n % HEIGHTS.length];
  const isV = p.kind !== "poster";
  const label = (
    <span className={`flex items-baseline justify-between gap-3 text-[9.5px] font-semibold uppercase tracking-[.03em] md:text-[10px] ${top ? "pb-1.5" : "pt-1.5"}`} style={{ fontFamily: D }}>
      <span className="truncate">{p.title}</span><span className="shrink-0 text-[var(--s-mut)]">({String(n + 1).padStart(2, "0")})</span>
    </span>
  );
  return (
    <button type="button" onClick={onOpen}
      onMouseEnter={() => { setHot(true); onHover(p); }} onMouseLeave={() => setHot(false)}
      className={`group relative flex shrink-0 flex-col text-left ${top ? "justify-start" : "justify-end"}`} style={{ width: `calc(var(--rh) * ${Math.round(h * p.ratio)}px)` }} aria-label={`Open ${p.title}`}>
      {top && label}
      <span className={`relative block overflow-hidden bg-[var(--s-card)] transition-transform duration-500 group-hover:z-10 group-hover:scale-[1.07] ${top ? "origin-top" : "origin-bottom"}`} style={{ height: `calc(var(--rh) * ${h}px)`, transitionTimingFunction: EASE }}>
        <img src={p.thumb} alt="" loading="lazy" draggable={false} className="size-full object-cover" />
        {isV && hot && <video src={p.src} autoPlay muted loop playsInline className="absolute inset-0 size-full object-cover" />}
        {isV && <span className="absolute bottom-2 right-2 grid size-6 place-items-center rounded-full bg-white/85 text-[#161616] transition group-hover:bg-[#ff6608] group-hover:text-white"><Play className="ml-px size-2.5 fill-current" /></span>}
      </span>
      {!top && label}
    </button>
  );
}

function Row({ items, offset, top, reverse, onHover, onOpen }: { items: Piece[]; offset: number; top: boolean; reverse?: boolean; onHover: (p: Piece) => void; onOpen: (i: number) => void }) {
  // repeat short lists so the loop always runs wider than the screen, then double for the seamless wrap
  const base = useMemo(() => { let b = items; while (b.length && b.length < 8) b = [...b, ...items]; return b; }, [items]);
  const track = [...base, ...base];
  return (
    <div className="group/row relative overflow-hidden">
      <div className={`flex w-max gap-2.5 md:gap-3 ${top ? "items-start" : "items-end"} group-hover/row:[animation-play-state:paused]`}
        style={{ animation: `dr-loop ${Math.max(40, base.length * 6)}s linear infinite ${reverse ? "reverse" : ""}` }}>
        {track.map((p, i) => <Tile key={`${p.src}-${i}`} p={p} n={(i % base.length) * 2 + offset} top={top} onHover={onHover} onOpen={() => onOpen(items.indexOf(p))} />)}
      </div>
    </div>
  );
}

/* ---------- the full-screen viewer ---------- */

function Viewer({ list, at, setAt, close }: { list: Piece[]; at: number; setAt: (i: number) => void; close: () => void }) {
  const p = list[at];
  const go = useCallback((d: number) => setAt((at + d + list.length) % list.length), [at, list.length, setAt]);
  const touch = useRef<number | null>(null);
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (e.key === "Escape") close(); if (e.key === "ArrowRight") go(1); if (e.key === "ArrowLeft") go(-1); };
    window.addEventListener("keydown", k);
    document.documentElement.style.overflow = "hidden";
    return () => { window.removeEventListener("keydown", k); document.documentElement.style.overflow = ""; };
  }, [close, go]);
  return (
    <div className="fixed inset-0 z-[95] flex flex-col bg-[#0b0b0b] text-white" role="dialog" aria-label={p.title} style={{ animation: `dr-fade .35s ${EASE}` }}
      onTouchStart={(e) => { touch.current = e.touches[0].clientX; }}
      onTouchEnd={(e) => { if (touch.current === null) return; const dx = e.changedTouches[0].clientX - touch.current; if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1); touch.current = null; }}>
      <div className="flex items-center justify-between gap-4 px-4 py-4 sm:px-8">
        <button type="button" onClick={close} className="group inline-flex items-center gap-2 rounded-[3px] bg-white px-3.5 py-2.5 text-[11px] font-semibold uppercase tracking-[.06em] text-[#161616] transition hover:bg-[#ff6608] hover:text-white" style={{ fontFamily: D }}>
          <ArrowLeft className="size-3.5 transition-transform group-hover:-translate-x-0.5" />Back
        </button>
        <span className="text-[11px] font-semibold uppercase tabular-nums text-white/60" style={{ fontFamily: D }}>{String(at + 1).padStart(2, "0")} / {String(list.length).padStart(2, "0")}</span>
        <button type="button" onClick={close} aria-label="Close" className="grid size-10 place-items-center rounded-full border border-white/30 transition hover:bg-white hover:text-black"><X className="size-4" /></button>
      </div>
      <div className="relative flex min-h-0 flex-1 items-center justify-center px-3 sm:px-20">
        <div key={p.src} className="flex max-h-full max-w-full items-center justify-center" style={{ animation: `dr-pop .45s ${EASE}` }}>
          {p.kind === "poster"
            ? <img src={p.src} alt={p.title} className="max-h-[calc(100svh-190px)] max-w-full rounded-[4px] object-contain" />
            : <video src={p.src} autoPlay controls loop playsInline className="max-h-[calc(100svh-190px)] max-w-full rounded-[4px] bg-black" />}
        </div>
        <button type="button" onClick={() => go(-1)} aria-label="Previous" className="absolute left-2 top-1/2 hidden size-12 -translate-y-1/2 place-items-center rounded-full border border-white/25 transition hover:bg-white hover:text-black sm:grid sm:left-5"><ChevronLeft className="size-5" /></button>
        <button type="button" onClick={() => go(1)} aria-label="Next" className="absolute right-2 top-1/2 hidden size-12 -translate-y-1/2 place-items-center rounded-full border border-white/25 transition hover:bg-white hover:text-black sm:grid sm:right-5"><ChevronRight className="size-5" /></button>
      </div>
      <div className="flex flex-wrap items-end justify-between gap-4 px-4 pb-5 pt-4 sm:px-8">
        <div>
          <p className="text-[clamp(18px,2vw,26px)] font-semibold leading-tight tracking-[-.02em]" style={{ fontFamily: D }}>{p.title}</p>
          <p className="mt-1 text-[11px] font-semibold uppercase text-white/50" style={{ fontFamily: D }}>{p.cat} · {KIND[p.kind]}</p>
        </div>
        <div className="flex items-center gap-2">
          <button type="button" onClick={() => go(-1)} aria-label="Previous" className="grid size-10 place-items-center rounded-full border border-white/25 sm:hidden"><ChevronLeft className="size-4" /></button>
          <button type="button" onClick={() => go(1)} aria-label="Next" className="grid size-10 place-items-center rounded-full border border-white/25 sm:hidden"><ChevronRight className="size-4" /></button>
          <a href={WA} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-[3px] px-4 py-3 text-[11px] font-semibold uppercase tracking-[.06em] text-white transition hover:-translate-y-0.5" style={{ background: OR, fontFamily: D }}>Make one like this <ArrowUpRight className="size-3.5" /></a>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */

export function DemoReel() {
  const [tab, setTab] = useState("all");
  const list = TABS.find((t) => t.id === tab)!.list;
  const [stage, setStage] = useState<Piece>(list[0]);
  const [open, setOpen] = useState<number | null>(null);
  const pushed = useRef(false);

  const rowA = useMemo(() => list.filter((_, i) => i % 2 === 0), [list]);
  const rowB = useMemo(() => list.filter((_, i) => i % 2 === 1), [list]);

  // the viewer adds a history entry, so the phone's own back button closes it too
  const show = (i: number) => { setOpen(i); try { window.history.pushState({ viewer: 1 }, ""); pushed.current = true; } catch {} };
  const close = useCallback(() => { if (pushed.current) { pushed.current = false; window.history.back(); } else setOpen(null); }, []);
  useEffect(() => {
    const pop = () => { pushed.current = false; setOpen(null); };
    window.addEventListener("popstate", pop);
    return () => window.removeEventListener("popstate", pop);
  }, []);

  const pick = (id: string) => { setTab(id); setStage(TABS.find((t) => t.id === id)!.list[0]); };
  const at = list.indexOf(stage);

  return (
    <section id="demo" className="relative mt-28 scroll-mt-16 [--rh:.62] md:mt-40 md:[--rh:.85] xl:[--rh:1]">
      <style>{`@keyframes dr-loop{from{transform:translateX(0)}to{transform:translateX(-50%)}}@keyframes dr-pop{from{opacity:0;transform:scale(.96)}to{opacity:1;transform:none}}@keyframes dr-fade{from{opacity:0}to{opacity:1}}`}</style>
      <Heading label="Demo work" n="05" title="Made with AI" intro={<>Sample reels, YouTube ads and posters for shops across India. <span className="hidden lg:inline">Hover any piece to see it in full; click to open it.</span><span className="lg:hidden">Tap any piece to see it full screen.</span></>} />

      {/* tabs */}
      <div className="mt-10 flex gap-1.5 overflow-x-auto px-5 [scrollbar-width:none] sm:px-8 lg:justify-center lg:px-0">
        {TABS.map((t) => (
          <button key={t.id} type="button" onClick={() => pick(t.id)} aria-pressed={tab === t.id}
            className={`relative shrink-0 rounded-[3px] px-4 py-2.5 text-[11px] font-semibold uppercase tracking-[.05em] transition-colors duration-300 ${tab === t.id ? "bg-[var(--s-fg)] text-[var(--s-bg)]" : "text-[var(--s-fg)] hover:bg-[var(--s-card)]"}`} style={{ fontFamily: D }}>
            {t.label} <span className={tab === t.id ? "text-[#ff6608]" : "text-[var(--s-mut)]"}>{t.list.length}</span>
          </button>
        ))}
      </div>

      <div key={tab} className="mt-10" style={{ animation: `dr-fade .6s ${EASE}` }}>
        <div className="border-t border-[var(--s-line)] pt-3"><Row items={rowA} offset={0} top onHover={setStage} onOpen={(i) => show(list.indexOf(rowA[i]))} /></div>

        {/* the stage: the hovered piece, in full */}
        <div className="hidden min-h-[46vh] items-center gap-8 px-8 py-10 lg:grid lg:grid-cols-[1fr_auto_1fr] xl:px-[calc(100%/12)]">
          <div>
            <p className="text-[11px] font-semibold uppercase" style={{ fontFamily: D, color: OR }}>({String(at + 1).padStart(2, "0")}) · {KIND[stage.kind]}</p>
            <p key={stage.src} className="mt-3 max-w-[340px] text-[clamp(26px,2.4vw,40px)] font-bold uppercase leading-[.98] tracking-[-.035em]" style={{ fontFamily: D, animation: `dr-pop .5s ${EASE}` }}>{stage.title}</p>
            <p className="mt-3 text-[11px] font-semibold uppercase text-[var(--s-mut)]" style={{ fontFamily: D }}>{stage.cat}</p>
          </div>
          <button type="button" onClick={() => show(at)} className="group relative block" aria-label={`Open ${stage.title} full screen`}>
            <span key={stage.src} className="relative block overflow-hidden rounded-[4px] bg-[var(--s-card)] shadow-[0_40px_80px_-40px_rgba(0,0,0,.5)]" style={{ height: "42vh", width: `calc(42vh * ${stage.ratio})`, maxWidth: "46vw", animation: `dr-pop .5s ${EASE}` } as CSSProperties}>
              {stage.kind === "poster" ? <img src={stage.src} alt={stage.title} className="size-full object-contain" /> : <video src={stage.src} autoPlay muted loop playsInline poster={stage.thumb} className="size-full object-cover" />}
              <span className="absolute inset-0 grid place-items-center bg-black/0 transition group-hover:bg-black/25"><span className="translate-y-2 rounded-full bg-white px-4 py-2 text-[11px] font-semibold uppercase text-[#161616] opacity-0 transition duration-300 group-hover:translate-y-0 group-hover:opacity-100" style={{ fontFamily: D }}>Full view ↗</span></span>
            </span>
          </button>
          <div className="justify-self-end text-right">
            <p className="ml-auto max-w-[240px] text-[13.5px] leading-relaxed text-[var(--s-mut)]">Every piece here was made with Vibly for a sample business. Yours would use your photos, prices and words.</p>
            <div className="mt-5 flex flex-wrap justify-end gap-2"><Btn onClick={() => show(at)} dark>Full view</Btn><Btn href={WA} ext>Make one like this</Btn></div>
          </div>
        </div>
        <div className="h-8 lg:hidden" />

        <div className="border-b border-[var(--s-line)] pb-3"><Row items={rowB} offset={1} top={false} reverse onHover={setStage} onOpen={(i) => show(list.indexOf(rowB[i]))} /></div>
      </div>

      {open !== null && <Viewer list={list} at={open} setAt={setOpen} close={close} />}
    </section>
  );
}
