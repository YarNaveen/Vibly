"use client";
/* eslint-disable @next/next/no-img-element */
/*
 * Aarav Mehta, photographer, Mumbai.
 * A dark "darkroom" portfolio: safelight-red accent, oversized condensed type, full-bleed hero,
 * a scroll-driven horizontal film strip, a project index with a cursor-follow preview,
 * a filterable archive with a lightbox, AI motion clips, rates and a booking form.
 */
import { useEffect, useRef, useState, type CSSProperties, type FormEvent } from "react";
import { Anton, Inter_Tight, JetBrains_Mono, Newsreader } from "next/font/google";
import { ArrowDown, ArrowUpRight, ChevronLeft, ChevronRight, Menu, Play, X } from "lucide-react";
import { px, type WorkSite } from "@/content/work";
import { BASE_PATH } from "@/lib/base-path";
import { Marquee, Reveal, SampleBadge, ScrollWords, useClock, useInView } from "../kit";

const anton = Anton({ subsets: ["latin"], weight: "400" });
const serif = Newsreader({ subsets: ["latin"], weight: ["300", "400"], style: ["normal", "italic"] });
const mono = JetBrains_Mono({ subsets: ["latin"], weight: ["400", "500"] });
const body = Inter_Tight({ subsets: ["latin"], weight: ["300", "400", "500", "600"] });

const D = anton.style.fontFamily;
const SR = serif.style.fontFamily;
const M = mono.style.fontFamily;
const BG = "#0b0b0a";
const INK = "#ece7df";
const RED = "#ff3d24"; // darkroom safelight

/* Pexels photo ids, grouped by what they show. */
const PH = {
  // from the work.ts entry
  bwGirl: "27665348", blackDress: "34921744", maroon: "31743090", neon: "15649980", stool: "32794666", suit: "37148308", vintageCar: "17065356", aarav: "39283772",
  // fashion editorials
  plaidSaree: "2723623", fedora: "11988141", redSaree: "36951188", forestSaree: "33048507", redOnYellow: "7516554", redBackdrop: "32815515", blueDrift: "36951476",
  // weddings
  embrace: "38922738", mandap: "19613670", ritual: "4128977", pheras: "8804917", garden: "35069916", bride: "25489380",
  // Mumbai streets
  train: "22724145", vendor: "36817299", lane: "22034314", rain: "12221672", fort: "19764951", oldTimer: "18358269",
  // behind the scenes
  bts: "33447890", btsBw: "11388583",
} as const;
type Id = (typeof PH)[keyof typeof PH];
const ph = (id: Id, w = 1400) => px(id, w);

const HERO: { id: Id; t: string; exif: string; pos?: string }[] = [
  { id: PH.redBackdrop, t: "Kalki skincare · campaign", exif: "50mm · f/4 · 1/160 · ISO 100", pos: "50% 45%" },
  { id: PH.mandap, t: "Ira & Kabir · Udaipur", exif: "35mm · f/2 · 1/250 · ISO 800", pos: "50% 35%" },
  { id: PH.train, t: "Bombay B&W · Churchgate", exif: "28mm · f/8 · 1/500 · ISO 400", pos: "50% 50%" },
  { id: PH.ritual, t: "Heirloom · wedding rituals", exif: "85mm · f/1.8 · 1/200 · ISO 640", pos: "50% 30%" },
];

const STRIP: { id: Id; c: string; exif: string; wide?: boolean }[] = [
  { id: PH.plaidSaree, c: "Madras check, Bandra", exif: "85mm f/2" },
  { id: PH.train, c: "Dabbawalas, Churchgate", exif: "28mm f/8", wide: true },
  { id: PH.fedora, c: "Night shift, cover", exif: "105mm f/4" },
  { id: PH.bwGirl, c: "Studio 4, natural light", exif: "85mm f/1.8" },
  { id: PH.mandap, c: "Ira & Kabir, Udaipur", exif: "35mm f/2", wide: true },
  { id: PH.forestSaree, c: "Monsoon, Aarey forest", exif: "50mm f/1.4" },
  { id: PH.redOnYellow, c: "Kalki skincare", exif: "70mm f/5.6" },
  { id: PH.vendor, c: "Crawford Market", exif: "35mm f/4" },
  { id: PH.neon, c: "After hours, Lower Parel", exif: "50mm f/1.2" },
  { id: PH.bride, c: "Heirloom, Kolkata", exif: "85mm f/2" },
];

const PROJECTS: { n: string; c: string; y: string; place: string; ids: Id[] }[] = [
  { n: "Monsoon", c: "Fashion editorial", y: "2026", place: "Aarey forest", ids: [PH.forestSaree, PH.blueDrift, PH.plaidSaree] },
  { n: "Bombay B&W", c: "Personal series", y: "2026", place: "South Mumbai", ids: [PH.train, PH.vendor, PH.lane, PH.rain] },
  { n: "Kalki — Glow", c: "Brand campaign", y: "2025", place: "Studio 4", ids: [PH.redOnYellow, PH.redBackdrop, PH.blackDress] },
  { n: "Ira & Kabir", c: "Wedding", y: "2025", place: "Udaipur", ids: [PH.embrace, PH.mandap, PH.ritual, PH.pheras] },
  { n: "Founders", c: "Portrait series", y: "2025", place: "Studio 4", ids: [PH.suit, PH.bwGirl, PH.neon] },
  { n: "Night Shift", c: "Magazine cover", y: "2024", place: "Lower Parel", ids: [PH.fedora, PH.maroon, PH.stool] },
  { n: "Heirloom", c: "Bridal portraits", y: "2024", place: "Kolkata", ids: [PH.bride, PH.redSaree, PH.garden] },
];

const ARCHIVE: Record<string, Id[]> = {
  Portraits: [PH.bwGirl, PH.suit, PH.neon, PH.fedora, PH.bride, PH.blackDress],
  Fashion: [PH.plaidSaree, PH.forestSaree, PH.redOnYellow, PH.redBackdrop, PH.blueDrift, PH.maroon, PH.stool, PH.vintageCar],
  Weddings: [PH.embrace, PH.mandap, PH.ritual, PH.pheras, PH.garden, PH.redSaree],
  Streets: [PH.train, PH.vendor, PH.lane, PH.rain, PH.fort, PH.oldTimer],
};

const RATES: [string, string, string, Id][] = [
  ["Portrait session", "Studio or location · 2 hours · 12 retouched frames", "from ₹6,500", PH.bwGirl],
  ["Personal branding", "Founders, doctors, creators · headshots + 30 frames", "from ₹18,000", PH.suit],
  ["Fashion & lookbooks", "Casting, styling and art direction · half or full day", "from ₹45,000", PH.plaidSaree],
  ["Brand campaigns", "People + product · usage rights for India", "from ₹60,000", PH.redOnYellow],
  ["Weddings", "Two shooters · candid + traditional · 5-minute film", "from ₹1,80,000", PH.embrace],
];

const QUOTES = (site: WorkSite) => [
  { t: site.quote.text, w: site.quote.who },
  { t: "We forgot he was there, and then the album made our parents cry. Every single frame feels like us.", w: "Ira & Kabir · Udaipur wedding" },
  { t: "He casts, lights and directs like a cinematographer. Our lookbook sold out the first drop in four days.", w: "Founder · Mumbai fashion label" },
];

const CLIENTS = ["Kalki Skincare", "Nykaa Fashion", "Rhythm Magazine", "Bombay Shirt Co.", "Taj Lands End", "Saffron Table", "Vastra Studio", "Oak & Ember"];

const pad = (n: number) => String(n).padStart(2, "0");
const finePointer = () => typeof window !== "undefined" && window.matchMedia("(hover: hover) and (pointer: fine)").matches;

export function PortfolioSite({ site }: { site: WorkSite }) {
  const { hm } = useClock();
  const [menu, setMenu] = useState(false);
  const [box, setBox] = useState<{ ids: Id[]; i: number; title: string } | null>(null);
  const open = (ids: Id[], i: number, title: string) => setBox({ ids, i, title });

  // Custom cursor (desktop only): a small dot that grows into a "View" disc over photos.
  const dot = useRef<HTMLDivElement>(null);
  const [cursorLabel, setCursorLabel] = useState("");
  useEffect(() => {
    if (!finePointer()) return;
    const el = dot.current;
    if (!el) return;
    let x = -100, y = -100, tx = -100, ty = -100, raf = 0;
    const move = (e: MouseEvent) => { tx = e.clientX; ty = e.clientY; };
    const loop = () => { x += (tx - x) * 0.2; y += (ty - y) * 0.2; el.style.transform = `translate(${x}px, ${y}px)`; raf = requestAnimationFrame(loop); };
    window.addEventListener("mousemove", move);
    raf = requestAnimationFrame(loop);
    el.style.opacity = "1";
    return () => { window.removeEventListener("mousemove", move); cancelAnimationFrame(raf); };
  }, []);
  const view = (label = "View") => ({ onMouseEnter: () => setCursorLabel(label), onMouseLeave: () => setCursorLabel("") });

  const nav: [string, string][] = [["Work", "#work"], ["Index", "#index"], ["Archive", "#archive"], ["Films", "#films"], ["About", "#about"], ["Rates", "#rates"]];

  return (
    <div className={`${body.className} min-h-screen overflow-x-clip antialiased`} style={{ background: BG, color: INK }}>
      <style>{`
        @keyframes pf-kb { from { transform: scale(1.14) translate(1%, 1%); } to { transform: scale(1) translate(0, 0); } }
        @keyframes pf-rise { from { transform: translateY(105%); } to { transform: none; } }
        @keyframes pf-fade { from { opacity: 0; transform: translateY(14px); } to { opacity: 1; transform: none; } }
        @keyframes pf-curtain { 0%, 55% { transform: none; } 100% { transform: translateY(-100%); } }
        @keyframes pf-count { from { --pf-n: 0; } to { --pf-n: 100; } }
        @keyframes pf-bar { from { transform: scaleX(0); } to { transform: scaleX(1); } }
        @keyframes pf-blink { 50% { opacity: .2; } }
        @keyframes pf-bob { 50% { transform: translateY(6px); } }
        @property --pf-n { syntax: "<integer>"; inherits: false; initial-value: 0; }
        .pf-count { animation: pf-count 1.2s cubic-bezier(.6,0,.2,1) forwards; counter-reset: n var(--pf-n); }
        .pf-count::after { content: counter(n); }
        .pf-rise { animation: pf-rise 1.1s cubic-bezier(.2,.8,.2,1) both; }
        .pf-fade { animation: pf-fade 1s cubic-bezier(.2,.8,.2,1) both; }
        .pf-link { background: linear-gradient(currentColor, currentColor) 0 100% / 0 1px no-repeat; transition: background-size .45s cubic-bezier(.2,.8,.2,1), color .3s; }
        .pf-link:hover { background-size: 100% 1px; }
        .pf-outline { color: transparent; -webkit-text-stroke: 1px rgba(236,231,223,.35); }
        @media (prefers-reduced-motion: reduce) { .pf-rise, .pf-fade, .pf-count, .pf-curtain { animation: none !important; } }
      `}</style>

      {/* Intro curtain: a frame counter that lifts away */}
      <div aria-hidden className="pf-curtain pointer-events-none fixed inset-0 z-[90] flex flex-col justify-end p-6 md:p-10" style={{ background: "#050505", animation: "pf-curtain 1.9s cubic-bezier(.7,0,.2,1) forwards" }}>
        <div className="flex items-end justify-between" style={{ fontFamily: M }}>
          <span className="text-[12px] uppercase tracking-[.2em] text-white/50">Developing · Aarav Mehta</span>
          <span className="pf-count text-[clamp(64px,12vw,180px)] leading-none" style={{ fontFamily: D, color: RED }} />
        </div>
        <div className="mt-4 h-px origin-left bg-white/40" style={{ animation: "pf-bar 1.2s cubic-bezier(.6,0,.2,1) both" }} />
      </div>

      {/* Cursor */}
      <div ref={dot} aria-hidden className="pointer-events-none fixed left-0 top-0 z-[85] opacity-0" style={{ fontFamily: M }}>
        <div className="grid -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full text-[11px] uppercase tracking-[.15em] text-black transition-[width,height,background-color] duration-300"
          style={{ width: cursorLabel ? 84 : 10, height: cursorLabel ? 84 : 10, background: cursorLabel ? INK : RED }}>
          <span className="transition-opacity duration-200" style={{ opacity: cursorLabel ? 1 : 0 }}>{cursorLabel}</span>
        </div>
      </div>

      {/* Header */}
      <header className="fixed inset-x-0 top-0 z-50 grid grid-cols-[1fr_auto] items-center gap-4 px-5 py-4 text-[13px] text-white mix-blend-difference md:grid-cols-[1fr_auto_1fr] md:px-10 md:py-6" style={{ fontFamily: M }}>
        <a href="#top" className="uppercase tracking-[.18em]">Aarav Mehta<span style={{ color: RED }}>●</span></a>
        <span className="hidden items-center gap-2 uppercase tracking-[.15em] text-white/70 md:flex">Mumbai <span className="tabular-nums text-white">{hm}</span> IST</span>
        <nav className="hidden items-center justify-end gap-6 uppercase tracking-[.12em] lg:flex">
          {nav.map(([l, h]) => <a key={l} href={h} className="pf-link pb-0.5 text-white/80 hover:text-white">{l}</a>)}
          <a href="#contact" className="rounded-full border border-white px-4 py-2 transition hover:bg-white hover:text-black">Book a shoot</a>
        </nav>
        <button onClick={() => setMenu(true)} className="flex items-center gap-2 justify-self-end uppercase tracking-[.15em] lg:hidden" aria-label="Open menu"><Menu className="size-4" /> Menu</button>
      </header>

      {/* Mobile menu */}
      <div className={`fixed inset-0 z-[60] flex flex-col p-5 transition-[clip-path] duration-700 lg:hidden ${menu ? "" : "pointer-events-none"}`} style={{ background: RED, color: "#0b0b0a", clipPath: menu ? "inset(0 0 0 0)" : "inset(0 0 100% 0)", transitionTimingFunction: "cubic-bezier(.7,0,.2,1)" }}>
        <div className="flex items-center justify-between text-[13px] uppercase tracking-[.18em]" style={{ fontFamily: M }}>
          <span>Aarav Mehta</span>
          <button onClick={() => setMenu(false)} className="flex items-center gap-2 uppercase" aria-label="Close menu"><X className="size-4" /> Close</button>
        </div>
        <nav className="mt-auto flex flex-col">
          {[...nav, ["Contact", "#contact"] as [string, string]].map(([l, h], i) => (
            <a key={l} href={h} onClick={() => setMenu(false)} className="flex items-baseline justify-between border-t border-black/20 py-2 text-[56px] uppercase leading-[1.05]" style={{ fontFamily: D }}>
              {l}<span className="text-[12px]" style={{ fontFamily: M }}>{pad(i + 1)}</span>
            </a>
          ))}
        </nav>
        <p className="mt-6 text-[13px]" style={{ fontFamily: M }}>{site.contact.phone} · naveenymsd@gmail.com</p>
      </div>

      <main id="top">
        <Hero />
        <Statement site={site} />
        <Strip onOpen={open} view={view} />
        <ProjectIndex onOpen={open} />
        <Archive onOpen={open} view={view} />
        <Films />
        <About site={site} />
        <Rates />
        <Quotes site={site} />
        <Contact site={site} />
      </main>
      <Footer site={site} />

      {box && <Lightbox box={box} setBox={setBox} />}
      <SampleBadge site={site} dark={false} />
    </div>
  );
}

/* ───────────────────────── Hero ───────────────────────── */
function Hero() {
  const [i, setI] = useState(0);
  useEffect(() => { const id = setInterval(() => setI((x) => (x + 1) % HERO.length), 5000); return () => clearInterval(id); }, []);
  const name = "AARAV MEHTA";
  return (
    <section className="relative h-[100svh] min-h-[640px] overflow-hidden">
      {HERO.map((h, k) => (
        <div key={h.id} className="absolute inset-0 transition-opacity duration-[1400ms]" style={{ opacity: k === i ? 1 : 0 }}>
          <img src={ph(h.id, 2000)} alt={h.t} className={`size-full object-cover ${h.id === PH.train ? "grayscale" : ""}`}
            style={{ objectPosition: h.pos, animation: k === i ? "pf-kb 7s cubic-bezier(.2,.6,.2,1) both" : undefined }} />
        </div>
      ))}
      <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(0,0,0,.55)_0%,rgba(0,0,0,.05)_30%,rgba(0,0,0,.1)_55%,rgba(11,11,10,.95)_100%)]" />

      {/* frame info */}
      <div className="absolute inset-x-5 top-20 flex items-start justify-between whitespace-nowrap text-[10px] uppercase tracking-[.16em] text-white/80 md:inset-x-10 md:top-28 md:text-[12px]" style={{ fontFamily: M }}>
        <div className="pf-fade" style={{ animationDelay: "2s" }}>
          <p>Portrait · Fashion</p><p>Brand · Weddings</p>
        </div>
        <div className="pf-fade text-right" style={{ animationDelay: "2.1s" }}>
          <p className="flex items-center justify-end gap-2"><span className="size-1.5 rounded-full" style={{ background: RED, animation: "pf-blink 1.4s infinite" }} />Rec · Frame {pad(i + 1)}/{pad(HERO.length)}</p>
          <p key={i} className="pf-fade mt-1 hidden text-white/60 sm:block">{HERO[i].exif}</p>
        </div>
      </div>

      <div className="absolute inset-x-0 bottom-0 px-3 pb-6 md:px-6 md:pb-8">
        <div className="mb-4 flex flex-wrap items-end justify-between gap-4 px-2 md:px-4">
          <p className="pf-fade max-w-[380px] text-[15px] leading-relaxed text-white/80 md:text-[17px]" style={{ animationDelay: "2.2s" }}>
            Mumbai-based photographer for people, brands and weddings. <span className="text-white/50">Booking Jan – Mar 2027.</span>
          </p>
          <div className="pf-fade flex items-center gap-5 text-[12px] uppercase tracking-[.16em]" style={{ fontFamily: M, animationDelay: "2.3s" }}>
            <span key={i} className="pf-fade hidden text-white/70 sm:block">{HERO[i].t}</span>
            <a href="#work" className="grid size-12 place-items-center rounded-full border border-white/40 transition hover:border-white hover:bg-white hover:text-black" aria-label="Scroll to work"><ArrowDown className="size-4" style={{ animation: "pf-bob 1.8s infinite" }} /></a>
          </div>
        </div>
        <h1 className="flex justify-between overflow-hidden leading-[.82] text-white" style={{ fontFamily: D, fontSize: "clamp(48px,18.6vw,330px)" }} aria-label="Aarav Mehta">
          {name.split("").map((c, k) => (
            <span key={k} className="pf-rise inline-block" style={{ animationDelay: `${1.55 + k * 0.045}s`, width: c === " " ? "0.18em" : undefined }}>{c === " " ? " " : c}</span>
          ))}
        </h1>
        <div className="mt-3 flex gap-1.5 px-2 md:px-4">
          {HERO.map((_, k) => (
            <button key={k} onClick={() => setI(k)} aria-label={`Show frame ${k + 1}`} className="h-[3px] flex-1 overflow-hidden bg-white/20 transition hover:bg-white/40">
              <span className="block h-full origin-left" style={{ background: RED, transform: k === i ? "scaleX(1)" : k < i ? "scaleX(1)" : "scaleX(0)", opacity: k <= i ? 1 : 0, transition: k === i ? "transform 5s linear" : "none" }} />
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ───────────────────────── Statement ───────────────────────── */
function Pill({ id, delay = 0, gray = false }: { id: Id; delay?: number; gray?: boolean }) {
  const [ref, on] = useInView<HTMLSpanElement>(0.3);
  return (
    <span ref={ref} className="mx-[.08em] inline-block h-[.78em] overflow-hidden rounded-full align-[-0.06em] transition-[width] duration-1000" style={{ width: on ? "1.7em" : "0em", transitionDelay: `${delay}ms`, transitionTimingFunction: "cubic-bezier(.2,.8,.2,1)" }}>
      <img src={ph(id, 500)} alt="" className={`size-full object-cover ${gray ? "grayscale" : ""}`} />
    </span>
  );
}

function Statement({ site }: { site: WorkSite }) {
  const [a, b, c] = site.title; // "I photograph people as they ", "really", " are."
  const words = a.trim().split(" "); // I photograph people as they
  return (
    <section className="px-5 pb-24 pt-28 md:px-10 md:pb-36 md:pt-40">
      <div className="mb-10 flex items-center justify-between text-[12px] uppercase tracking-[.18em] text-white/50" style={{ fontFamily: M }}>
        <span>(01) Statement</span><span>Since 2017</span>
      </div>
      <Reveal y={40}>
        <h2 className="text-[clamp(44px,8.4vw,150px)] uppercase leading-[.92] tracking-[-0.005em]" style={{ fontFamily: D }}>
          {words[0]} {words[1]} <Pill id={PH.bwGirl} gray /> {words[2]}<br className="hidden md:block" /> {words.slice(3).join(" ")} <Pill id={PH.embrace} delay={200} />{" "}
          <span className="normal-case italic" style={{ fontFamily: SR, color: RED, fontWeight: 300 }}>{b}</span>
          {c.replace(".", "")} <Pill id={PH.train} delay={400} gray />.
        </h2>
      </Reveal>
      <div className="mt-14 grid gap-10 md:grid-cols-[1fr_1fr_1fr] md:gap-6">
        <p className="text-[12px] uppercase tracking-[.18em] text-white/40 md:pt-1" style={{ fontFamily: M }}>Mumbai · India · Worldwide</p>
        <p className="text-[17px] leading-relaxed text-white/75">{site.intro}</p>
        <div className="md:justify-self-end">
          <a href="#index" className="group inline-flex items-center gap-3 border-b border-white/30 pb-2 text-[15px] transition hover:border-white">
            See the project index <ArrowUpRight className="size-4 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5" style={{ color: RED }} />
          </a>
        </div>
      </div>
    </section>
  );
}

/* ───────────────────────── Horizontal film strip ───────────────────────── */
type ViewFn = (label?: string) => { onMouseEnter: () => void; onMouseLeave: () => void };

function Strip({ onOpen, view }: { onOpen: (ids: Id[], i: number, t: string) => void; view: ViewFn }) {
  const wrap = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const [n, setN] = useState(1);
  useEffect(() => {
    let raf = 0;
    const tick = () => {
      raf = 0;
      const el = wrap.current, tr = track.current;
      if (!el || !tr) return;
      const r = el.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - window.innerHeight)));
      tr.style.transform = `translate3d(${-p * Math.max(0, tr.scrollWidth - window.innerWidth)}px,0,0)`;
      if (bar.current) bar.current.style.transform = `scaleX(${p})`;
      setN(Math.min(STRIP.length, Math.floor(p * STRIP.length) + 1));
    };
    const on = () => { if (!raf) raf = requestAnimationFrame(tick); };
    tick();
    window.addEventListener("scroll", on, { passive: true });
    window.addEventListener("resize", on);
    return () => { window.removeEventListener("scroll", on); window.removeEventListener("resize", on); cancelAnimationFrame(raf); };
  }, []);
  const ids = STRIP.map((s) => s.id);
  return (
    <section id="work" ref={wrap} className="relative h-[420vh] scroll-mt-0">
      <div className="sticky top-0 flex h-[100svh] flex-col justify-center overflow-hidden">
        <div className="mb-6 flex items-end justify-between px-5 md:mb-10 md:px-10">
          <div>
            <p className="mb-3 text-[12px] uppercase tracking-[.18em] text-white/50" style={{ fontFamily: M }}>(02) Selected frames</p>
            <h2 className="text-[clamp(48px,8vw,140px)] uppercase leading-[.85]" style={{ fontFamily: D }}>Contact <span className="pf-outline">sheet</span></h2>
          </div>
          <span className="text-[clamp(28px,4vw,56px)] tabular-nums leading-none" style={{ fontFamily: D }}><span style={{ color: RED }}>{pad(n)}</span><span className="text-white/30">/{pad(STRIP.length)}</span></span>
        </div>
        <div ref={track} className="flex w-max items-end gap-4 px-5 will-change-transform md:gap-6 md:px-10">
          {STRIP.map((s, i) => (
            <figure key={s.id} className="group shrink-0">
              <button onClick={() => onOpen(ids, i, "Selected frames")} {...view()} className={`relative block overflow-hidden ${s.wide ? "h-[46svh] w-[72vw] md:h-[56svh] md:w-[42vw]" : "h-[46svh] w-[62vw] md:h-[56svh] md:w-[26vw]"}`} aria-label={`Open ${s.c}`}>
                <img src={ph(s.id, 1000)} alt={s.c} decoding="async" className={`size-full object-cover transition duration-[1200ms] ease-out group-hover:scale-[1.06] ${s.id === PH.train || s.id === PH.vendor ? "grayscale" : ""}`} />
                <span className="absolute left-3 top-3 text-[11px] text-white/90 mix-blend-difference" style={{ fontFamily: M }}>{pad(i + 1)}</span>
              </button>
              <figcaption className="mt-3 flex justify-between gap-6 text-[11px] uppercase tracking-[.14em]" style={{ fontFamily: M }}>
                <span className="text-white/80">{s.c}</span><span className="text-white/40">{s.exif}</span>
              </figcaption>
            </figure>
          ))}
          <a href="#index" className="group grid h-[46svh] w-[62vw] shrink-0 place-items-center border border-white/15 transition hover:border-white/50 md:h-[56svh] md:w-[24vw]">
            <span className="text-center text-[clamp(36px,4vw,60px)] uppercase leading-[.9]" style={{ fontFamily: D }}>All<br />projects<ArrowUpRight className="mx-auto mt-4 size-8 transition group-hover:-translate-y-1 group-hover:translate-x-1" style={{ color: RED }} /></span>
          </a>
        </div>
        <div className="mx-5 mt-8 h-px bg-white/10 md:mx-10"><div ref={bar} className="h-px origin-left" style={{ background: RED, transform: "scaleX(0)" }} /></div>
      </div>
    </section>
  );
}

/* ───────────────────────── Project index with cursor preview ───────────────────────── */
function ProjectIndex({ onOpen }: { onOpen: (ids: Id[], i: number, t: string) => void }) {
  const [hov, setHov] = useState(-1);
  const prev = useRef<HTMLDivElement>(null);
  const pos = useRef({ x: 0, y: 0, tx: 0, ty: 0 });
  useEffect(() => {
    if (!finePointer()) return;
    let raf = 0;
    const loop = () => {
      const p = pos.current;
      p.x += (p.tx - p.x) * 0.12; p.y += (p.ty - p.y) * 0.12;
      if (prev.current) prev.current.style.transform = `translate(${p.x}px, ${p.y}px) translate(-50%, -50%) rotate(${(p.tx - p.x) * 0.04}deg)`;
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);
  return (
    <section id="index" className="relative px-5 py-24 md:px-10 md:py-36" onMouseMove={(e) => { pos.current.tx = e.clientX; pos.current.ty = e.clientY; }} onMouseLeave={() => setHov(-1)}>
      <div className="mb-10 grid grid-cols-[1fr_auto] items-end gap-6 md:mb-14">
        <div>
          <p className="mb-3 text-[12px] uppercase tracking-[.18em] text-white/50" style={{ fontFamily: M }}>(03) Index</p>
          <h2 className="text-[clamp(48px,8vw,140px)] uppercase leading-[.85]" style={{ fontFamily: D }}>Projects</h2>
        </div>
        <p className="max-w-[260px] text-right text-[14px] text-white/55">Hover to preview. Click a project to open its frames.</p>
      </div>
      <div className="hidden grid-cols-[60px_1.6fr_1fr_1fr_60px] border-b border-white/15 pb-3 text-[11px] uppercase tracking-[.16em] text-white/40 md:grid" style={{ fontFamily: M }}>
        <span>No.</span><span>Project</span><span>Type</span><span>Location</span><span className="text-right">Year</span>
      </div>
      <ul>
        {PROJECTS.map((p, i) => (
          <li key={p.n}>
            <button onClick={() => onOpen(p.ids, 0, p.n)} onMouseEnter={() => setHov(i)} onFocus={() => setHov(i)}
              className="group relative grid w-full grid-cols-[72px_1fr_auto] items-center gap-4 border-b border-white/15 py-4 text-left md:grid-cols-[60px_1.6fr_1fr_1fr_60px] md:py-6"
              style={{ color: hov === -1 || hov === i ? INK : "rgba(236,231,223,.28)", transition: "color .35s" }}>
              <span className="h-[72px] w-[60px] overflow-hidden md:hidden"><img src={ph(p.ids[0], 300)} alt="" className="size-full object-cover" /></span>
              <span className="hidden text-[12px] md:block" style={{ fontFamily: M }}>{pad(i + 1)}</span>
              <span className="min-w-0">
                <span className="block text-[clamp(34px,5.6vw,96px)] uppercase leading-[.9] transition-transform duration-500 md:group-hover:translate-x-4" style={{ fontFamily: D }}>{p.n}</span>
                <span className="mt-1 block text-[11px] uppercase tracking-[.14em] text-white/50 md:hidden" style={{ fontFamily: M }}>{p.c} · {p.place}</span>
              </span>
              <span className="hidden text-[14px] md:block">{p.c}</span>
              <span className="hidden text-[14px] md:block">{p.place}</span>
              <span className="text-right text-[12px] tabular-nums" style={{ fontFamily: M }}>{p.y}</span>
              <span className="absolute inset-x-0 bottom-[-1px] h-px origin-left scale-x-0 transition-transform duration-700 group-hover:scale-x-100" style={{ background: RED }} />
            </button>
          </li>
        ))}
      </ul>
      <div ref={prev} aria-hidden className="pointer-events-none fixed left-0 top-0 z-40 hidden h-[340px] w-[260px] overflow-hidden md:block" style={{ opacity: hov >= 0 ? 1 : 0, transition: "opacity .35s" }}>
        {PROJECTS.map((p, i) => (
          <img key={p.n} src={ph(p.ids[0], 600)} alt="" className="absolute inset-0 size-full object-cover" style={{ opacity: hov === i ? 1 : 0, transform: hov === i ? "scale(1)" : "scale(1.15)", transition: "opacity .45s, transform .8s cubic-bezier(.2,.8,.2,1)" }} />
        ))}
        <span className="absolute bottom-2 left-2 text-[10px] uppercase tracking-[.15em] text-white mix-blend-difference" style={{ fontFamily: M }}>{hov >= 0 ? `${PROJECTS[hov].ids.length} frames` : ""}</span>
      </div>
    </section>
  );
}

/* ───────────────────────── Archive (filterable grid) ───────────────────────── */
function Archive({ onOpen, view }: { onOpen: (ids: Id[], i: number, t: string) => void; view: ViewFn }) {
  const tabs = Object.keys(ARCHIVE);
  const [tab, setTab] = useState(tabs[0]);
  const ids = ARCHIVE[tab];
  return (
    <section id="archive" className="px-5 py-24 md:px-10 md:py-32" style={{ background: INK, color: BG }}>
      <div className="flex flex-wrap items-end justify-between gap-8">
        <div>
          <p className="mb-3 text-[12px] uppercase tracking-[.18em] text-black/50" style={{ fontFamily: M }}>(04) Archive</p>
          <h2 className="text-[clamp(48px,8vw,140px)] uppercase leading-[.85]" style={{ fontFamily: D }}>Every <span className="normal-case italic" style={{ fontFamily: SR, fontWeight: 300, color: RED }}>kind</span> of light</h2>
        </div>
        <div className="flex flex-wrap gap-2" role="tablist">
          {tabs.map((t) => (
            <button key={t} role="tab" aria-selected={tab === t} onClick={() => setTab(t)}
              className={`rounded-full border px-4 py-2 text-[12px] uppercase tracking-[.14em] transition ${tab === t ? "border-black bg-black text-white" : "border-black/25 hover:border-black"}`} style={{ fontFamily: M }}>
              {t} <span className="opacity-50">{pad(ARCHIVE[t].length)}</span>
            </button>
          ))}
        </div>
      </div>
      <div key={tab} className="mt-12 columns-2 gap-3 md:columns-3 md:gap-5">
        {ids.map((id, i) => (
          <button key={id} onClick={() => onOpen(ids, i, tab)} {...view()} aria-label={`Open ${tab} frame ${i + 1}`}
            className="pf-fade group relative mb-3 block w-full overflow-hidden md:mb-5" style={{ animationDelay: `${i * 70}ms` }}>
            <img src={ph(id, 900)} alt={`${tab} frame ${i + 1}`} loading="lazy" className={`w-full object-cover transition duration-700 group-hover:scale-[1.04] ${tab === "Streets" ? "grayscale" : ""}`} style={{ aspectRatio: i % 3 === 1 ? "4/5" : i % 3 === 2 ? "1/1" : "3/4" }} />
            <span className="absolute inset-x-0 bottom-0 flex justify-between bg-gradient-to-t from-black/60 to-transparent p-3 text-[11px] uppercase tracking-[.14em] text-white opacity-0 transition group-hover:opacity-100" style={{ fontFamily: M }}>
              <span>{tab}</span><span>{pad(i + 1)}</span>
            </span>
          </button>
        ))}
      </div>
    </section>
  );
}

/* ───────────────────────── Films (AI clips) ───────────────────────── */
function Films() {
  const clips = [
    { f: "india-woman", t: "Golden hour", d: "Kerala kasavu · river light", n: "00:08" },
    { f: "saree", t: "Silk & smile", d: "Bridal portrait in motion", n: "00:06" },
  ];
  return (
    <section id="films" className="relative overflow-hidden px-5 py-24 md:px-10 md:py-36">
      <div className="grid gap-12 lg:grid-cols-[1fr_1.25fr] lg:gap-16">
        <div className="flex flex-col">
          <p className="mb-3 text-[12px] uppercase tracking-[.18em] text-white/50" style={{ fontFamily: M }}>(05) Motion</p>
          <h2 className="text-[clamp(48px,8vw,140px)] uppercase leading-[.85]" style={{ fontFamily: D }}>Stills<br />that <span className="normal-case italic" style={{ fontFamily: SR, fontWeight: 300, color: RED }}>move</span></h2>
          <p className="mt-8 max-w-[420px] text-[17px] leading-relaxed text-white/70">Every wedding and campaign can include short vertical films, cut for Reels and Stories, from the same set and the same light as the stills.</p>
          <ul className="mt-10 max-w-[420px] border-t border-white/15 text-[14px]">
            {[["Reels & Stories", "9:16 · 15–30 s"], ["Wedding film", "5 min · licensed music"], ["Campaign cut-downs", "6 s · 15 s · 30 s"]].map(([a, b]) => (
              <li key={a} className="flex justify-between border-b border-white/15 py-3"><span>{a}</span><span className="text-white/50" style={{ fontFamily: M }}>{b}</span></li>
            ))}
          </ul>
          <p className="mt-auto pt-10 text-[11px] uppercase tracking-[.14em] text-white/35" style={{ fontFamily: M }}>Sample clips are AI-generated</p>
        </div>
        <div className="grid grid-cols-2 gap-3 md:gap-5">
          {clips.map((c, i) => (
            <Reveal key={c.f} delay={i * 150} y={60} className={i === 1 ? "mt-16 md:mt-28" : ""}>
              <figure className="group relative overflow-hidden" style={{ aspectRatio: "9/16" }}>
                <video src={`${BASE_PATH}/videos/ai/${c.f}.mp4`} autoPlay muted loop playsInline preload="metadata" className="size-full object-cover transition duration-1000 group-hover:scale-[1.04]" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-black/20" />
                <span className="absolute left-3 top-3 flex items-center gap-1.5 rounded-full bg-black/45 px-2.5 py-1 text-[10px] uppercase tracking-[.14em] backdrop-blur" style={{ fontFamily: M }}><Play className="size-3 fill-current" style={{ color: RED }} /> AI clip · {c.n}</span>
                <figcaption className="absolute inset-x-3 bottom-3">
                  <p className="text-[clamp(22px,2.6vw,36px)] uppercase leading-none" style={{ fontFamily: D }}>{c.t}</p>
                  <p className="mt-1 text-[12px] text-white/70">{c.d}</p>
                </figcaption>
              </figure>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ───────────────────────── About ───────────────────────── */
function About({ site }: { site: WorkSite }) {
  const [ref, on] = useInView(0.2);
  return (
    <section id="about" className="border-t border-white/10 px-5 py-24 md:px-10 md:py-36">
      <div className="grid gap-12 md:grid-cols-[.9fr_1.1fr] md:gap-16">
        <div ref={ref} className="relative">
          <div className="relative overflow-hidden" style={{ aspectRatio: "4/5", clipPath: on ? "inset(0 0 0 0)" : "inset(100% 0 0 0)", transition: "clip-path 1.4s cubic-bezier(.7,0,.2,1)" }}>
            <img src={ph(PH.aarav, 1100)} alt="Aarav Mehta with his camera" className="size-full object-cover" style={{ transform: on ? "scale(1)" : "scale(1.25)", transition: "transform 1.8s cubic-bezier(.2,.8,.2,1)" }} />
          </div>
          <div className="absolute -bottom-6 right-4 w-[42%] overflow-hidden border-4 md:-right-8" style={{ borderColor: BG, aspectRatio: "3/4" }}>
            <img src={ph(PH.btsBw, 600)} alt="Behind the scenes at Studio 4" className="size-full object-cover grayscale" />
          </div>
          <p className="mt-10 text-[11px] uppercase tracking-[.14em] text-white/40" style={{ fontFamily: M }}>Aarav, Studio 4 · Bandra West</p>
        </div>
        <div>
          <p className="mb-3 text-[12px] uppercase tracking-[.18em] text-white/50" style={{ fontFamily: M }}>(06) About</p>
          <h2 className="text-[clamp(44px,6vw,100px)] uppercase leading-[.88]" style={{ fontFamily: D }}>{site.about.title.split(", ")[0]},<br /><span className="normal-case italic" style={{ fontFamily: SR, fontWeight: 300, color: RED }}>{site.about.title.split(", ")[1]}</span></h2>
          <ScrollWords from={0.18} className="mt-10 text-[clamp(20px,2vw,28px)] leading-[1.35]" style={{ fontFamily: SR }}
            text={`${site.about.text} I grew up in Dadar, learned on my father's film camera and assisted fashion photographers for four years before opening Studio 4 in Bandra.`} />
          <div className="mt-12 grid grid-cols-3 gap-4 border-t border-white/15 pt-6">
            {site.about.stats.map(([n, l]) => (
              <div key={l}><p className="text-[clamp(40px,5vw,72px)] uppercase leading-none" style={{ fontFamily: D }}>{n}</p><p className="mt-2 text-[12px] uppercase tracking-[.12em] text-white/50" style={{ fontFamily: M }}>{l}</p></div>
            ))}
          </div>
          <div className="mt-10 grid gap-3 text-[13px] sm:grid-cols-2" style={{ fontFamily: M }}>
            <p className="text-white/40">In the bag</p>
            <p className="text-white/75">Sony A1 · Leica Q3 · 35 / 50 / 85 mm primes · Profoto B10</p>
          </div>
        </div>
      </div>
      <div className="mt-24 border-y border-white/10 py-6">
        <Marquee seconds={36}>
          {CLIENTS.map((c) => <span key={c} className="flex items-center gap-10 pr-10 text-[clamp(28px,3.6vw,52px)] uppercase text-white/35 transition hover:text-white" style={{ fontFamily: D }}>{c}<span className="text-[18px]" style={{ color: RED }}>✦</span></span>)}
        </Marquee>
      </div>
    </section>
  );
}

/* ───────────────────────── Rates ───────────────────────── */
function Rates() {
  const [h, setH] = useState(-1);
  return (
    <section id="rates" className="px-5 pb-24 md:px-10 md:pb-36">
      <div className="mb-10 flex flex-wrap items-end justify-between gap-6 md:mb-14">
        <div>
          <p className="mb-3 text-[12px] uppercase tracking-[.18em] text-white/50" style={{ fontFamily: M }}>(07) Services & rates</p>
          <h2 className="text-[clamp(48px,8vw,140px)] uppercase leading-[.85]" style={{ fontFamily: D }}>What I shoot</h2>
        </div>
        <p className="max-w-[300px] text-[14px] text-white/55">Prices include GST-ready invoices, retouching and an online gallery. Travel outside Mumbai is billed at cost.</p>
      </div>
      <ul className="border-t border-white/15" onMouseLeave={() => setH(-1)}>
        {RATES.map(([t, d, p, id], i) => (
          <li key={t} onMouseEnter={() => setH(i)}>
            <a href="#contact" className="group relative grid grid-cols-[1fr_auto] items-center gap-x-6 gap-y-1 overflow-hidden border-b border-white/15 px-0 py-6 transition-[padding,background-color,color] duration-500 md:grid-cols-[60px_1.3fr_1.4fr_160px_120px] md:hover:px-6"
              style={{ background: h === i ? INK : "transparent", color: h === i ? BG : INK }}>
              <span className="hidden text-[12px] md:block" style={{ fontFamily: M }}>{pad(i + 1)}</span>
              <span className="text-[clamp(28px,3.4vw,52px)] uppercase leading-none" style={{ fontFamily: D }}>{t}</span>
              <span className="col-span-2 row-start-2 text-[14px] opacity-70 md:col-span-1 md:row-start-auto">{d}</span>
              <span className="text-right text-[14px] md:text-left" style={{ fontFamily: M }}>{p}</span>
              <span className="hidden h-[70px] justify-self-end overflow-hidden md:block" style={{ width: h === i ? 100 : 0, transition: "width .5s cubic-bezier(.2,.8,.2,1)" }}>
                <img src={ph(id, 300)} alt="" className="h-full w-[100px] object-cover" />
              </span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}

/* ───────────────────────── Quotes ───────────────────────── */
function Quotes({ site }: { site: WorkSite }) {
  const qs = QUOTES(site);
  const [i, setI] = useState(0);
  useEffect(() => { const id = setInterval(() => setI((x) => (x + 1) % qs.length), 6500); return () => clearInterval(id); }, [qs.length]);
  return (
    <section className="relative overflow-hidden px-5 py-24 md:px-10 md:py-36" style={{ background: RED, color: BG }}>
      <p className="mb-10 text-[12px] uppercase tracking-[.18em]" style={{ fontFamily: M }}>(08) Kind words</p>
      <div className="relative min-h-[300px] md:min-h-[280px]">
        {qs.map((q, k) => (
          <blockquote key={k} className="absolute inset-0 transition-all duration-700" style={{ opacity: k === i ? 1 : 0, transform: k === i ? "none" : "translateY(20px)", pointerEvents: k === i ? "auto" : "none" }}>
            <p className="max-w-[1150px] text-[clamp(28px,4.2vw,64px)] leading-[1.08]" style={{ fontFamily: SR, fontWeight: 300 }}>“{q.t}”</p>
            <footer className="mt-8 text-[12px] uppercase tracking-[.16em]" style={{ fontFamily: M }}>— {q.w}</footer>
          </blockquote>
        ))}
      </div>
      <div className="mt-8 flex items-center gap-3">
        <button onClick={() => setI((i - 1 + qs.length) % qs.length)} className="grid size-11 place-items-center rounded-full border border-black/40 transition hover:bg-black hover:text-white" aria-label="Previous quote"><ChevronLeft className="size-4" /></button>
        <button onClick={() => setI((i + 1) % qs.length)} className="grid size-11 place-items-center rounded-full border border-black/40 transition hover:bg-black hover:text-white" aria-label="Next quote"><ChevronRight className="size-4" /></button>
        <span className="ml-3 text-[12px] tabular-nums" style={{ fontFamily: M }}>{pad(i + 1)} / {pad(qs.length)}</span>
      </div>
    </section>
  );
}

/* ───────────────────────── Contact / booking ───────────────────────── */
function Contact({ site }: { site: WorkSite }) {
  const [sent, setSent] = useState(false);
  const [kind, setKind] = useState("Portrait session");
  const submit = (e: FormEvent) => { e.preventDefault(); setSent(true); };
  const field = "w-full border-b border-white/25 bg-transparent py-3 text-[16px] outline-none transition placeholder:text-white/35 focus:border-white";
  const label: CSSProperties = { fontFamily: M };
  return (
    <section id="contact" className="relative overflow-hidden pt-24 md:pt-36">
      <Marquee seconds={22} className="border-y border-white/10 py-4">
        {["Let's shoot", "Booking Jan – Mar 2027", "Let's shoot", "Mumbai · Worldwide"].map((t, k) => (
          <span key={k} className="flex items-center gap-8 pr-8 text-[clamp(56px,10vw,170px)] uppercase leading-none" style={{ fontFamily: D }}>
            <span className={k % 2 ? "pf-outline" : ""}>{t}</span><span className="text-[0.4em]" style={{ color: RED }}>●</span>
          </span>
        ))}
      </Marquee>
      <div className="grid gap-14 px-5 py-20 md:grid-cols-[1fr_1.2fr] md:px-10 md:py-28">
        <div>
          <p className="mb-3 text-[12px] uppercase tracking-[.18em] text-white/50" style={label}>(09) Contact</p>
          <h2 className="text-[clamp(40px,5vw,80px)] uppercase leading-[.9]" style={{ fontFamily: D }}>Tell me about<br />your <span className="normal-case italic" style={{ fontFamily: SR, fontWeight: 300, color: RED }}>shoot</span></h2>
          <div className="mt-10 space-y-4 text-[15px]">
            <a href="mailto:naveenymsd@gmail.com" className="group flex items-center gap-2 text-[clamp(20px,2.2vw,30px)]"><span className="pf-link">naveenymsd@gmail.com</span><ArrowUpRight className="size-5 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5" style={{ color: RED }} /></a>
            <div className="flex flex-wrap gap-3 pt-2">
              <a href={`https://wa.me/${site.contact.phone.replace(/\D/g, "")}`} target="_blank" rel="noreferrer" className="rounded-full px-5 py-3 text-[13px] font-medium text-black transition hover:brightness-110" style={{ background: "#25d366" }}>WhatsApp</a>
              <a href={`tel:${site.contact.phone.replace(/\s/g, "")}`} className="rounded-full border border-white/30 px-5 py-3 text-[13px] transition hover:border-white hover:bg-white hover:text-black">Call {site.contact.phone}</a>
            </div>
            <dl className="grid grid-cols-[90px_1fr] gap-y-2 pt-6 text-[13px]" style={label}>
              <dt className="text-white/40">Studio</dt><dd className="text-white/80">{site.contact.address}</dd>
              <dt className="text-white/40">Hours</dt><dd className="text-white/80">{site.contact.hours} · Mon – Sat</dd>
              <dt className="text-white/40">Replies</dt><dd className="text-white/80">Within 24 hours</dd>
            </dl>
          </div>
        </div>

        <form onSubmit={submit} className="relative">
          {sent ? (
            <div className="pf-fade flex h-full min-h-[380px] flex-col justify-center border border-white/15 p-8">
              <p className="text-[clamp(36px,4vw,64px)] uppercase leading-none" style={{ fontFamily: D }}>Thank <span style={{ color: RED }}>you</span>.</p>
              <p className="mt-4 max-w-[380px] text-white/70">This is a sample site, so nothing was sent. On your own Vibly site, enquiries land straight in your inbox and WhatsApp.</p>
              <button type="button" onClick={() => setSent(false)} className="mt-8 self-start text-[12px] uppercase tracking-[.16em] underline underline-offset-4 hover:text-white/70" style={label}>Send another</button>
            </div>
          ) : (
            <>
              <p className="mb-3 text-[11px] uppercase tracking-[.16em] text-white/45" style={label}>What are we shooting?</p>
              <div className="flex flex-wrap gap-2">
                {RATES.map(([t]) => (
                  <button key={t} type="button" onClick={() => setKind(t)} className={`rounded-full border px-4 py-2 text-[13px] transition ${kind === t ? "border-transparent text-black" : "border-white/25 text-white/80 hover:border-white"}`} style={kind === t ? { background: RED } : undefined}>{t}</button>
                ))}
              </div>
              <div className="mt-8 grid gap-6 sm:grid-cols-2">
                <input required name="name" placeholder="Your name" className={field} />
                <input required name="phone" type="tel" placeholder="Phone / WhatsApp" className={field} />
                <input name="date" placeholder="Date or month (e.g. Feb 2027)" className={field} />
                <input name="city" placeholder="City" defaultValue="Mumbai" className={field} />
              </div>
              <textarea name="msg" rows={3} placeholder="A line or two about the idea, brand or wedding…" className={`${field} mt-6 resize-none`} />
              <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
                <button type="submit" className="group inline-flex items-center gap-3 rounded-full bg-white px-7 py-4 text-[14px] font-medium text-black transition hover:bg-[var(--pf-red)] hover:text-black" style={{ ["--pf-red" as string]: RED }}>
                  Check availability <ArrowUpRight className="size-4 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                </button>
                <span className="text-[11px] uppercase tracking-[.14em] text-white/35" style={label}>Sample form · nothing is sent</span>
              </div>
            </>
          )}
        </form>
      </div>
    </section>
  );
}

/* ───────────────────────── Footer ───────────────────────── */
function Footer({ site }: { site: WorkSite }) {
  return (
    <footer className="border-t border-white/10 px-5 pb-24 pt-14 md:px-10 md:pb-10">
      <div className="grid gap-10 text-[13px] sm:grid-cols-2 md:grid-cols-4" style={{ fontFamily: M }}>
        <div>
          <p className="mb-3 uppercase tracking-[.16em] text-white/40">Studio 4</p>
          <p className="text-white/75">{site.contact.address}</p>
        </div>
        <div>
          <p className="mb-3 uppercase tracking-[.16em] text-white/40">Explore</p>
          <ul className="space-y-1.5">{[["Work", "#work"], ["Index", "#index"], ["Films", "#films"], ["Rates", "#rates"]].map(([l, h]) => <li key={l}><a href={h} className="pf-link text-white/75 hover:text-white">{l}</a></li>)}</ul>
        </div>
        <div>
          <p className="mb-3 uppercase tracking-[.16em] text-white/40">Follow</p>
          <ul className="space-y-1.5">
            <li><a href="https://www.instagram.com/" target="_blank" rel="noreferrer" className="pf-link text-white/75 hover:text-white">Instagram ↗</a></li>
            <li><a href="https://www.behance.net/" target="_blank" rel="noreferrer" className="pf-link text-white/75 hover:text-white">Behance ↗</a></li>
            <li><a href="mailto:naveenymsd@gmail.com" className="pf-link text-white/75 hover:text-white">Email ↗</a></li>
          </ul>
        </div>
        <div className="md:text-right">
          <a href="#top" className="inline-flex items-center gap-2 rounded-full border border-white/25 px-4 py-2 uppercase tracking-[.14em] text-white/80 transition hover:border-white hover:bg-white hover:text-black">Back to top ↑</a>
        </div>
      </div>
      <p className="mt-14 select-none whitespace-nowrap text-center uppercase leading-[.8]" style={{ fontFamily: D, fontSize: "clamp(40px,16.6vw,300px)" }}>
        <span className="pf-outline">Aarav</span> <span style={{ color: RED }}>Mehta</span>
      </p>
      <div className="mt-8 flex flex-wrap justify-between gap-3 text-[11px] uppercase tracking-[.14em] text-white/35" style={{ fontFamily: M }}>
        <span>© 2026 Aarav Mehta Photography</span>
        <span>Sample website made with Vibly · Photos: Pexels · Clips: AI-generated</span>
      </div>
    </footer>
  );
}

/* ───────────────────────── Lightbox ───────────────────────── */
function Lightbox({ box, setBox }: { box: { ids: Id[]; i: number; title: string }; setBox: (b: { ids: Id[]; i: number; title: string } | null) => void }) {
  const go = (d: number) => setBox({ ...box, i: (box.i + d + box.ids.length) % box.ids.length });
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") setBox(null);
      if (e.key === "ArrowRight") setBox({ ...box, i: (box.i + 1) % box.ids.length });
      if (e.key === "ArrowLeft") setBox({ ...box, i: (box.i - 1 + box.ids.length) % box.ids.length });
    };
    window.addEventListener("keydown", key);
    const o = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { window.removeEventListener("keydown", key); document.body.style.overflow = o; };
  }, [box, setBox]);
  const id = box.ids[box.i];
  return (
    <div className="pf-fade fixed inset-0 z-[95] flex flex-col bg-black/95 p-4 backdrop-blur md:p-8" role="dialog" aria-modal aria-label={box.title} onClick={() => setBox(null)} style={{ animationDuration: ".4s" }}>
      <div className="flex items-center justify-between text-[12px] uppercase tracking-[.16em] text-white/80" style={{ fontFamily: M }}>
        <span>{box.title} · {pad(box.i + 1)}/{pad(box.ids.length)}</span>
        <button onClick={() => setBox(null)} className="flex items-center gap-2 rounded-full border border-white/25 px-4 py-2 transition hover:bg-white hover:text-black" aria-label="Close"><X className="size-4" /> Close</button>
      </div>
      <div className="relative flex min-h-0 flex-1 items-center justify-center py-4" onClick={(e) => e.stopPropagation()}>
        <img key={id} src={ph(id, 1800)} alt={`${box.title} frame ${box.i + 1}`} className={`pf-fade max-h-full max-w-full object-contain ${box.title === "Streets" || box.title === "Bombay B&W" || id === PH.train || id === PH.vendor ? "grayscale" : ""}`} style={{ animationDuration: ".5s" }} />
        {box.ids.length > 1 && <>
          <button onClick={() => go(-1)} className="absolute left-0 grid size-12 place-items-center rounded-full bg-white/10 text-white transition hover:bg-white hover:text-black" aria-label="Previous"><ChevronLeft className="size-5" /></button>
          <button onClick={() => go(1)} className="absolute right-0 grid size-12 place-items-center rounded-full bg-white/10 text-white transition hover:bg-white hover:text-black" aria-label="Next"><ChevronRight className="size-5" /></button>
        </>}
      </div>
      <div className="flex justify-center gap-2" onClick={(e) => e.stopPropagation()}>
        {box.ids.map((t, k) => (
          <button key={t} onClick={() => setBox({ ...box, i: k })} className={`h-14 w-11 overflow-hidden transition ${k === box.i ? "opacity-100 ring-1 ring-white" : "opacity-40 hover:opacity-80"}`} aria-label={`Frame ${k + 1}`}>
            <img src={ph(t, 200)} alt="" className="size-full object-cover" />
          </button>
        ))}
      </div>
    </div>
  );
}
