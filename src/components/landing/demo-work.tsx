"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, ChevronLeft, ChevronRight, LayoutGrid, Maximize2, Sparkles, X } from "lucide-react";
import { BASE_PATH } from "@/lib/base-path";
import { BlurIn, DISPLAY } from "./editorial";

/* ------------------------------------------------------------------ */
/* Demo work: every sample reel, YouTube ad and poster, for review      */
/* ------------------------------------------------------------------ */
type Cat = "Jewellery" | "Sarees & fashion" | "Food & café" | "Home & interiors" | "Health & beauty" | "Travel & events";
export type Item = { src: string; title: string; cat: Cat; w?: number; h?: number; from?: number };

// `from`: seconds to skip in the grid preview (a few clips open on black bars).
const v = (slug: string, title: string, cat: Cat, from = 0): Item => ({ src: `${BASE_PATH}/videos/demo/${slug}.mp4`, title, cat, from });
const p = (slug: string, title: string, cat: Cat, w: number, h: number): Item => ({ src: `${BASE_PATH}/posters/demo/${slug}.jpg`, title, cat, w, h });

export const REELS: Item[] = [
  v("boutique-mirror", "Mirror outfit change", "Sarees & fashion"),
  v("butter-chicken-pov", "Butter chicken, first person", "Food & café"),
  v("kitchen-makeover", "Kitchen makeover swipe", "Home & interiors"),
  v("marigold-garland", "Marigold to wedding garland", "Travel & events"),
  v("green-saree-twirl", "Silk saree twirl", "Sarees & fashion"),
  v("barista-coffee", "Barista and filter coffee", "Food & café"),
  v("bed-furniture", "Bedroom pops into place", "Home & interiors"),
  v("doctor-care", "Hospital: a caring doctor", "Health & beauty"),
  v("sweet-shop", "Diwali sweet shop", "Food & café"),
  v("salon-blowdry", "Salon blow-dry", "Health & beauty"),
  v("chef-family", "Chef's kadai, family thali", "Food & café"),
  v("unboxing-ugc", "Product unboxing", "Sarees & fashion"),
];

export const YOUTUBE: Item[] = [
  v("jeweller-showroom", "Bridal jewellery showroom", "Jewellery"),
  v("saree-sale", "Festive saree sale", "Sarees & fashion", 3),
  v("biryani-offer", "Biryani family combo", "Food & café", 3),
  v("living-room-family", "Living room, day to night", "Home & interiors"),
  v("friends-cafe", "Friends at the café", "Food & café"),
  v("furniture-assemble", "Furniture assembles itself", "Home & interiors"),
  v("family-birthday", "Family birthday dinner", "Food & café"),
  v("silk-saree-shop", "Silk saree shop", "Sarees & fashion"),
  v("bride-jewellery", "Bridal jewellery close-up", "Jewellery"),
  v("bride-look", "Bridal look", "Jewellery"),
  v("wedding-couple", "Wedding planner", "Travel & events"),
  v("wedding-wear", "Wedding wear", "Sarees & fashion"),
  v("silk-saree-portrait", "Silk saree portrait", "Sarees & fashion"),
  v("yellow-saree", "Saree brand", "Sarees & fashion"),
  v("diwali-diya", "Diwali offer", "Travel & events"),
  v("silk-fabric", "Silk fabric detail", "Sarees & fashion"),
  v("greenscreen-presenter", "Presenter for any offer", "Travel & events"),
  v("burger-bite", "Burger joint", "Food & café"),
  v("burger-promo", "Burger promo", "Food & café"),
  v("retro-diner", "Diner", "Food & café"),
  v("skincare-portrait", "Skincare", "Health & beauty"),
  v("serum-drop", "Skincare serum", "Health & beauty"),
  v("clinic-nurse", "Clinic", "Health & beauty"),
];

export const POSTERS: Item[] = [
  p("jewellery-offer", "December jewellery offer", "Jewellery", 1400, 1400),
  p("jewellery", "Perfect sparkle", "Jewellery", 1065, 1400),
  p("jewellery1", "Where elegance begins", "Jewellery", 1065, 1400),
  p("fashion1", "New arrivals, 30% off", "Sarees & fashion", 1400, 1400),
  p("fashion2", "Online shopping offer", "Sarees & fashion", 1400, 1400),
  p("fashion", "Fashion banner", "Sarees & fashion", 1400, 788),
  p("cafe3", "Enjoy your coffee", "Food & café", 1400, 1400),
  p("cafe1", "The best coffee", "Food & café", 1400, 1400),
  p("cafe2", "Coffee shop", "Food & café", 1400, 1400),
  p("cafe4", "Bakery menu", "Food & café", 1025, 1282),
  p("restaurant1", "Indian food restaurant", "Food & café", 1400, 1400),
  p("restaurant27", "Indian food offer", "Food & café", 1400, 1400),
  p("restaurant4", "Weekend offer", "Food & café", 1400, 1400),
  p("restaurant2", "Tasty burger", "Food & café", 1400, 1400),
  p("restaurant3", "Thanksgiving dinner", "Food & café", 1400, 1400),
  p("restaurant2menu", "Restaurant menu", "Food & café", 991, 1400),
  p("restaurantmenu2", "Indian restaurant menu", "Food & café", 1400, 980),
  p("restaurant", "Burger stories set", "Food & café", 1400, 950),
  p("fastfood", "Fast food", "Food & café", 1400, 1400),
  p("furniture", "Furniture giveaway", "Home & interiors", 1400, 1400),
  p("furniture3", "Exclusive furniture, 50% off", "Home & interiors", 875, 1400),
  p("furniture4", "Modern furniture", "Home & interiors", 1400, 1400),
  p("furniture1", "Moving-day offer", "Home & interiors", 1400, 1400),
  p("furniture2", "Interior inspiration", "Home & interiors", 933, 1400),
  p("real-estate", "Elegant home for sale", "Home & interiors", 1400, 1400),
  p("real-estate2", "Your dream home", "Home & interiors", 1311, 1400),
  p("real-estate3", "House for sale", "Home & interiors", 1400, 1400),
  p("real-estate4", "Premium property", "Home & interiors", 825, 1400),
  p("beauty3", "Beauty salon, 40% off", "Health & beauty", 1400, 1400),
  p("beauty", "Detox spa", "Health & beauty", 1400, 1400),
  p("beauty2", "Beauty forever", "Health & beauty", 1400, 1400),
  p("salon", "Hair & beard", "Health & beauty", 1400, 1400),
  p("salon1", "Get a new haircut", "Health & beauty", 1400, 1400),
  p("salon2", "Haircut & shaves", "Health & beauty", 1400, 1400),
  p("salon3", "Barber shop", "Health & beauty", 1065, 1400),
  p("dental", "Healthy smiles", "Health & beauty", 1400, 1400),
  p("dental2", "Dental care", "Health & beauty", 1400, 1400),
  p("hospitals", "Your health is our concern", "Health & beauty", 1400, 1400),
  p("hospitals1", "Your health, our priority", "Health & beauty", 1400, 1400),
  p("hospitals2", "Medical clinic", "Health & beauty", 1400, 1400),
  p("gym", "Start training today", "Health & beauty", 1357, 1400),
  p("gym3", "Wake up, train", "Health & beauty", 1357, 1400),
  p("gym2", "Choose health", "Health & beauty", 1400, 1400),
  p("gym1", "Gym banner", "Health & beauty", 1400, 788),
  p("travel", "Time to travel", "Travel & events", 1400, 1400),
  p("travel2", "Travel adventure", "Travel & events", 1357, 1400),
  p("travel3", "Vacation sale", "Travel & events", 1311, 1400),
  p("podcost", "Live podcast", "Travel & events", 1080, 1080),
  p("podcost1", "We are open", "Travel & events", 853, 1280),
  p("greetingsmerrychristmas", "Season's greetings", "Travel & events", 1080, 1080),
  p("cafe5", "Motivation post", "Travel & events", 1400, 1400),
];

const TABS = [
  { key: "reels", label: "Reels", note: "9:16 for Instagram, Shorts and WhatsApp", items: REELS },
  { key: "youtube", label: "YouTube ads", note: "16:9 for YouTube, Facebook and your website", items: YOUTUBE },
  { key: "posters", label: "Posters", note: "Offers, menus and greetings, ready to print or post", items: POSTERS },
] as const;
type TabKey = (typeof TABS)[number]["key"];

const INK = "#1d1626";
const GRAD = "linear-gradient(100deg,#ff6a3d 0%,#e8457f 45%,#8b5cf6 100%)";
const wrap = (i: number, n: number) => ((i % n) + n) % n;

/* Keyframes for this section only. */
const CSS = `
@keyframes dw-blob{0%,100%{transform:translate(0,0) scale(1)}33%{transform:translate(6%,-8%) scale(1.12)}66%{transform:translate(-7%,6%) scale(.92)}}
@keyframes dw-rise{from{opacity:0;transform:translateY(28px) scale(.96);filter:blur(8px)}to{opacity:1;transform:none;filter:none}}
@keyframes dw-pop{from{opacity:0;transform:scale(.92)}to{opacity:1;transform:none}}
@keyframes dw-marquee{to{transform:translateX(-50%)}}
@keyframes dw-shine{from{background-position:200% 0}to{background-position:-200% 0}}
@keyframes dw-bar{from{transform:scaleX(0)}to{transform:scaleX(1)}}
.dw-row:hover .dw-track{animation-play-state:paused}
@media (prefers-reduced-motion: reduce){.dw-anim,.dw-track{animation:none!important}}
`;

/* ------------------------------------------------------------------ */
/* Small media pieces                                                  */
/* ------------------------------------------------------------------ */

/** A video that loops from `from` (skipping black-bar intros) and plays only while `playing`. */
function Clip({ src, from = 0, playing, className = "", style }: { src: string; from?: number; playing: boolean; className?: string; style?: React.CSSProperties }) {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const v = ref.current; if (!v) return;
    if (playing) v.play().catch(() => {}); else v.pause();
  }, [playing]);
  return (
    <video ref={ref} src={`${src}#t=${from || 0.8}`} muted loop={!from} playsInline preload="metadata" className={className} style={style}
      onEnded={from ? (e) => { e.currentTarget.currentTime = from; e.currentTarget.play().catch(() => {}); } : undefined} />
  );
}

/** Mounts a clip only near the viewport; plays it while on screen if `auto`. */
function LazyClip({ src, from, auto = true, className = "" }: { src: string; from?: number; auto?: boolean; className?: string }) {
  const box = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);
  const [vis, setVis] = useState(false);
  useEffect(() => {
    const el = box.current; if (!el) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) setNear(true); setVis(e.intersectionRatio > 0.4); }, { rootMargin: "250px 0px", threshold: [0, 0.4] });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <div ref={box} className={`relative overflow-hidden bg-[#efe3f3] ${className}`}>
      {near && <Clip src={src} from={from} playing={auto && vis} className="absolute inset-0 size-full object-cover" />}
    </div>
  );
}

/** Puts an element (or, on iPhone, the video itself) into the browser's full screen. */
function goFullscreen(el: HTMLElement | null) {
  if (!el) return;
  if (document.fullscreenElement) { document.exitFullscreen().catch(() => {}); return; }
  if (el.requestFullscreen) { el.requestFullscreen().catch(() => {}); return; }
  const vid = el.querySelector("video") as (HTMLVideoElement & { webkitEnterFullscreen?: () => void }) | null;
  vid?.webkitEnterFullscreen?.();
}

/* ------------------------------------------------------------------ */
/* Lightbox: one item at a time, with full screen                      */
/* ------------------------------------------------------------------ */
function Lightbox({ items, index, kind, onIndex, onClose }: { items: Item[]; index: number; kind: TabKey; onIndex: (i: number) => void; onClose: () => void }) {
  const stage = useRef<HTMLDivElement>(null);
  const it = items[index];
  const step = useCallback((d: number) => onIndex(wrap(index + d, items.length)), [index, items.length, onIndex]);
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (e.key === "ArrowRight") step(1); if (e.key === "ArrowLeft") step(-1); if (e.key === "Escape" && !document.fullscreenElement) onClose(); };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [step, onClose]);
  const btn = "grid size-11 place-items-center rounded-full bg-white/15 text-white backdrop-blur transition hover:bg-white hover:text-[#1d1626]";
  return (
    <div role="dialog" aria-modal="true" aria-label={it.title} className="fixed inset-0 z-[95] flex flex-col items-center justify-center p-4" onClick={onClose}
      style={{ background: "radial-gradient(90% 70% at 20% 10%, rgba(255,106,61,.35), transparent 60%), radial-gradient(80% 70% at 90% 90%, rgba(139,92,246,.4), transparent 60%), rgba(29,22,38,.92)", backdropFilter: "blur(10px)" }}>
      <div ref={stage} className="relative flex max-h-full max-w-full items-center justify-center" onClick={(e) => e.stopPropagation()}>
        <div key={it.src} className="dw-anim" style={{ animation: "dw-pop .45s cubic-bezier(.2,.8,.2,1) both" }}>
          {kind === "posters"
            ? <img src={it.src} alt={`${it.title} poster`} className="max-h-[80svh] max-w-[92vw] rounded-[14px] object-contain shadow-2xl" />
            : <video src={it.src} controls autoPlay loop playsInline className={`max-h-[80svh] rounded-[18px] bg-black shadow-2xl ${kind === "reels" ? "w-auto" : "w-[min(92vw,1280px)]"}`} />}
        </div>
      </div>
      <div className="mt-4 flex items-center gap-3 text-white" onClick={(e) => e.stopPropagation()}>
        <button onClick={() => step(-1)} aria-label="Previous" className={btn}><ChevronLeft className="size-5" /></button>
        <p className="min-w-0 text-center text-[14px]"><span className="font-medium">{it.title}</span> <span className="text-white/55">· {it.cat} · {index + 1}/{items.length}</span></p>
        <button onClick={() => step(1)} aria-label="Next" className={btn}><ChevronRight className="size-5" /></button>
        <button onClick={() => goFullscreen(stage.current)} aria-label="Full screen" title="Full screen" className={btn}><Maximize2 className="size-[18px]" /></button>
      </div>
      <button onClick={onClose} aria-label="Close" className={`absolute right-4 top-4 ${btn}`}><X className="size-5" /></button>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* The grid: cards rise in a staggered wave as they scroll into view    */
/* ------------------------------------------------------------------ */
function useSeen<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = ref.current; if (!el) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setSeen(true); io.disconnect(); } }, { rootMargin: "0px 0px -8% 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return [ref, seen] as const;
}

function Card({ it, i, kind, onOpen }: { it: Item; i: number; kind: TabKey; onOpen: () => void }) {
  const [ref, seen] = useSeen<HTMLButtonElement>();
  const delay = (i % 6) * 70;
  const poster = kind === "posters";
  return (
    <button ref={ref} onClick={onOpen} aria-label={`Open ${it.title}`}
      className={`group block w-full text-left ${poster ? "mb-4 break-inside-avoid sm:mb-5" : ""}`}
      style={{ opacity: seen ? 1 : 0, transform: seen ? "none" : "translateY(36px) scale(.97)", filter: seen ? "none" : "blur(6px)", transition: `opacity .7s ${delay}ms, transform .8s cubic-bezier(.2,.8,.2,1) ${delay}ms, filter .7s ${delay}ms` }}>
      <span className="relative block rounded-[20px] p-[3px] transition duration-500 group-hover:-translate-y-1.5" style={{ background: "#fff" }}>
        {/* gradient ring that lights up on hover */}
        <span aria-hidden className="absolute -inset-px rounded-[21px] opacity-0 transition duration-500 group-hover:opacity-100" style={{ background: GRAD }} />
        <span className="relative block overflow-hidden rounded-[17px] bg-[#efe3f3] shadow-[0_18px_40px_-22px_rgba(80,30,90,.55)] transition-shadow duration-500 group-hover:shadow-[0_30px_60px_-20px_rgba(232,69,127,.55)]">
          {poster
            ? <img src={it.src} alt={`${it.title} poster`} width={it.w} height={it.h} loading="lazy" className="block w-full transition duration-700 group-hover:scale-[1.05]" />
            : <span className="block transition duration-700 group-hover:scale-[1.05]"><LazyClip src={it.src} from={it.from} className={kind === "reels" ? "aspect-[9/16]" : "aspect-video"} /></span>}
          {/* sheen sweep on hover */}
          <span aria-hidden className="pointer-events-none absolute inset-0 -translate-x-full bg-[linear-gradient(105deg,transparent_35%,rgba(255,255,255,.45)_50%,transparent_65%)] transition duration-1000 group-hover:translate-x-full" />
          <span className="absolute right-2.5 top-2.5 grid size-9 scale-75 place-items-center rounded-full bg-white/90 text-[#1d1626] opacity-0 shadow transition duration-300 group-hover:scale-100 group-hover:opacity-100"><Maximize2 className="size-4" /></span>
        </span>
      </span>
      <span className="mt-2.5 block truncate px-0.5 text-[14px] font-medium text-[#1d1626] transition-colors group-hover:text-[#e8457f]">{it.title}</span>
      <span className="block px-0.5 text-[12px] text-[#1d1626]/50">{it.cat}</span>
    </button>
  );
}

function Grid({ kind, items, onOpen }: { kind: TabKey; items: Item[]; onOpen: (i: number) => void }) {
  if (kind === "posters") return (
    <div className="columns-2 gap-4 sm:columns-3 sm:gap-5 lg:columns-4 xl:columns-5">
      {items.map((it, i) => <Card key={it.src} it={it} i={i} kind={kind} onOpen={() => onOpen(i)} />)}
    </div>
  );
  return (
    <div className={`grid gap-x-4 gap-y-7 sm:gap-x-5 ${kind === "reels" ? "grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6" : "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3"}`}>
      {items.map((it, i) => <Card key={it.src} it={it} i={i} kind={kind} onOpen={() => onOpen(i)} />)}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Full view: everything in one big grid, full screen                  */
/* ------------------------------------------------------------------ */
function FullView({ tab, setTab, cat, setCat, cats, items, onOpen, onClose }: {
  tab: TabKey; setTab: (k: TabKey) => void; cat: Cat | "All"; setCat: (c: Cat | "All") => void; cats: (Cat | "All")[]; items: Item[]; onOpen: (i: number) => void; onClose: () => void;
}) {
  const root = useRef<HTMLDivElement>(null);
  return (
    <div ref={root} role="dialog" aria-modal="true" aria-label="All demo work" className="fixed inset-0 z-[90] overflow-y-auto" style={{ background: "#fff6ef" }}>
      <Backdrop />
      <div className="sticky top-0 z-10 border-b border-[#1d1626]/10 bg-[#fff6ef]/80 px-4 py-3 backdrop-blur-xl sm:px-8">
        <div className="mx-auto flex max-w-[1500px] flex-wrap items-center gap-3">
          <p className="mr-auto text-[18px] font-medium tracking-[-.02em]" style={{ fontFamily: DISPLAY }}>All demo work</p>
          <Tabs tab={tab} setTab={setTab} small />
          <button onClick={() => goFullscreen(root.current)} className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2.5 text-[13px] font-medium shadow-sm transition hover:-translate-y-0.5"><Maximize2 className="size-4" /> Full screen</button>
          <button onClick={onClose} aria-label="Close full view" className="grid size-10 place-items-center rounded-full bg-[#1d1626] text-white transition hover:rotate-90"><X className="size-5" /></button>
        </div>
        <div className="mx-auto mt-3 max-w-[1500px]"><Chips cats={cats} cat={cat} setCat={setCat} /></div>
      </div>
      <div key={tab + cat} className="relative mx-auto max-w-[1500px] px-4 py-8 sm:px-8">
        <Grid kind={tab} items={items} onOpen={onOpen} />
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Shared bits                                                         */
/* ------------------------------------------------------------------ */
function Backdrop() {
  const blobs = [
    { c: "#ffb37d", s: "46vw", x: "-8%", y: "-10%", d: "22s" },
    { c: "#ff8fb8", s: "40vw", x: "60%", y: "-6%", d: "26s" },
    { c: "#c4a8ff", s: "44vw", x: "55%", y: "55%", d: "30s" },
    { c: "#9fe6cf", s: "34vw", x: "-6%", y: "60%", d: "24s" },
  ];
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      {blobs.map((b, i) => (
        <span key={i} className="dw-anim absolute rounded-full opacity-70 will-change-transform"
          style={{ width: b.s, height: b.s, left: b.x, top: b.y, background: `radial-gradient(circle at center, ${b.c} 0%, ${b.c}99 30%, transparent 68%)`, animation: `dw-blob ${b.d} ease-in-out ${i * -4}s infinite` }} />
      ))}
      <span className="absolute inset-0 opacity-[.35]" style={{ backgroundImage: "radial-gradient(rgba(29,22,38,.12) 1px, transparent 1px)", backgroundSize: "22px 22px", maskImage: "radial-gradient(ellipse at center, #000 30%, transparent 75%)" }} />
    </div>
  );
}

function Tabs({ tab, setTab, small = false }: { tab: TabKey; setTab: (k: TabKey) => void; small?: boolean }) {
  const idx = TABS.findIndex((t) => t.key === tab);
  return (
    <div role="tablist" aria-label="Demo work" className={`relative grid grid-cols-3 rounded-full bg-white/70 p-1 shadow-[0_10px_30px_-18px_rgba(80,30,90,.5)] backdrop-blur ${small ? "w-[min(100%,420px)]" : "w-full sm:w-[440px]"}`}>
      <span aria-hidden className="absolute inset-y-1 left-1 rounded-full shadow-md" style={{ width: "calc((100% - 8px) / 3)", transform: `translateX(${idx * 100}%)`, background: GRAD, transition: "transform .5s cubic-bezier(.2,.8,.2,1)" }} />
      {TABS.map((t) => (
        <button key={t.key} role="tab" aria-selected={tab === t.key} onClick={() => setTab(t.key)}
          className={`relative z-10 whitespace-nowrap rounded-full px-1.5 font-medium transition-colors duration-300 ${small ? "py-2 text-[12.5px] sm:text-[13px]" : "py-3 text-[13px] sm:text-[14.5px]"} ${tab === t.key ? "text-white" : "text-[#1d1626]/70 hover:text-[#1d1626]"}`}>
          {t.label} <span className={`tabular-nums ${tab === t.key ? "text-white/75" : "text-[#1d1626]/40"}`}>{t.items.length}</span>
        </button>
      ))}
    </div>
  );
}

function Chips({ cats, cat, setCat }: { cats: (Cat | "All")[]; cat: Cat | "All"; setCat: (c: Cat | "All") => void }) {
  return (
    <div className="flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none]">
      {cats.map((c) => (
        <button key={c} onClick={() => setCat(c)}
          className={`shrink-0 rounded-full px-4 py-1.5 text-[13px] font-medium transition ${cat === c ? "bg-[#1d1626] text-white" : "bg-white/70 text-[#1d1626]/70 hover:bg-white hover:text-[#1d1626]"}`}>{c}</button>
      ))}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* The section                                                         */
/* ------------------------------------------------------------------ */
export function DemoWork() {
  const [tab, setTabRaw] = useState<TabKey>("reels");
  const [cat, setCat] = useState<Cat | "All">("All");
  const [open, setOpen] = useState<number | null>(null);
  const [full, setFull] = useState(false);
  const root = useRef<HTMLElement>(null);

  const t = TABS.find((x) => x.key === tab)!;
  const cats = useMemo(() => ["All", ...Array.from(new Set(t.items.map((i) => i.cat)))] as (Cat | "All")[], [t]);
  const items = useMemo(() => (cat === "All" ? t.items : t.items.filter((i) => i.cat === cat)), [t, cat]);
  const [more, setMore] = useState(false);
  const LIMIT: Record<TabKey, number> = { reels: 12, youtube: 9, posters: 15 };
  const shown = more ? items : items.slice(0, LIMIT[tab]);
  const setTab = (k: TabKey) => { setTabRaw(k); setCat("All"); setOpen(null); setMore(false); };

  // Lock page scroll behind the full view / lightbox; Escape leaves full view.
  useEffect(() => {
    if (!full && open === null) return;
    const o = document.body.style.overflow; document.body.style.overflow = "hidden";
    const k = (e: KeyboardEvent) => { if (e.key === "Escape" && open === null && !document.fullscreenElement) setFull(false); };
    window.addEventListener("keydown", k);
    return () => { document.body.style.overflow = o; window.removeEventListener("keydown", k); };
  }, [full, open]);

  return (
    <section ref={root} id="demo" className="relative scroll-mt-16 overflow-hidden px-5 py-24 sm:px-8 sm:py-28 lg:px-12" style={{ background: "#fff6ef", color: INK }}>
      <style>{CSS}</style>
      <Backdrop />

      <div className="relative mx-auto max-w-[1320px]">
        {/* Header: heading left, tabs + full screen right */}
        <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full bg-white/80 px-4 py-1.5 text-[12px] font-medium uppercase tracking-[.16em] text-[#1d1626]/70 shadow-sm">
              <Sparkles className="size-3.5 text-[#e8457f]" /> Demo work · made with AI
            </span>
            <h2 className="mt-5 text-[clamp(42px,5.6vw,92px)] font-medium leading-[.9] tracking-[-.05em]" style={{ fontFamily: DISPLAY }}>
              <BlurIn text="See it before" className="block" />
              <span className="dw-anim block bg-clip-text pb-2 text-transparent" style={{ backgroundImage: `${GRAD}, ${GRAD}`, backgroundSize: "200% 100%", animation: "dw-shine 8s linear infinite" }}>you ask.</span>
            </h2>
            <div className="mt-4 flex flex-wrap gap-x-7 gap-y-1 text-[14px] text-[#1d1626]/60">
              <span><b className="text-[22px] font-semibold text-[#1d1626]">{REELS.length}</b> reels</span>
              <span><b className="text-[22px] font-semibold text-[#1d1626]">{YOUTUBE.length}</b> YouTube ads</span>
              <span><b className="text-[22px] font-semibold text-[#1d1626]">{POSTERS.length}</b> posters</span>
            </div>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center lg:shrink-0">
            <Tabs tab={tab} setTab={setTab} />
            <button onClick={() => setFull(true)} className="inline-flex h-[50px] shrink-0 items-center justify-center gap-2 rounded-full bg-white px-5 text-[14px] font-medium shadow-[0_10px_30px_-18px_rgba(80,30,90,.5)] transition hover:-translate-y-0.5 hover:shadow-md">
              <Maximize2 className="size-4" /> Full screen
            </button>
          </div>
        </div>

        {/* Filters */}
        <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-b border-[#1d1626]/10 pb-5">
          <div className="min-w-0 max-w-full"><Chips cats={cats} cat={cat} setCat={setCat} /></div>
          <p className="text-[13px] text-[#1d1626]/50">{t.note}</p>
        </div>

        {/* Grid */}
        <div key={tab + cat} className="mt-8">
          <Grid kind={tab} items={shown} onOpen={setOpen} />
        </div>

        <div className="mt-12 flex flex-wrap items-center justify-center gap-3">
          {shown.length < items.length && (
            <button onClick={() => setMore(true)} className="inline-flex items-center gap-2 rounded-full px-6 py-3 text-[14px] font-medium text-white shadow-[0_14px_34px_-14px_rgba(232,69,127,.8)] transition hover:-translate-y-0.5" style={{ background: GRAD }}>
              <LayoutGrid className="size-4" /> Show all {items.length} {t.label.toLowerCase()}
            </button>
          )}
          <button onClick={() => setFull(true)} className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-[14px] font-medium shadow-md transition hover:-translate-y-0.5"><Maximize2 className="size-4" /> Open full view</button>
          <Link href="/contact" className="inline-flex items-center gap-2 rounded-full bg-[#1d1626] px-6 py-3 text-[14px] font-medium text-white transition hover:-translate-y-0.5">Make mine <ArrowUpRight className="size-4" /></Link>
        </div>
      </div>

      {full && <FullView tab={tab} setTab={setTab} cat={cat} setCat={setCat} cats={cats} items={items} onOpen={setOpen} onClose={() => setFull(false)} />}
      {open !== null && items[open] && <Lightbox items={items} index={open} kind={tab} onIndex={setOpen} onClose={() => setOpen(null)} />}
    </section>
  );
}
