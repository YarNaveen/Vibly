"use client";
import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState, type ComponentType } from "react";
import Link from "next/link";
import { ArrowUpRight, ChevronLeft, ChevronRight } from "lucide-react";
import { FRAME, Notch } from "./notch";

export type SlideProps = { active: boolean };

const loading = () => <div className="size-full bg-[#0d1420]" />;
/* Each slide is its own lazily loaded component; only the visible one (plus the one fading out) is mounted. */
const SLIDES: { name: string; kind: string; cta: string; C: ComponentType<SlideProps> }[] = [
  { name: "AERIS", kind: "Real estate", cta: "Build my website", C: dynamic(() => import("./slides/aeris").then((m) => m.AerisSlide), { ssr: false, loading }) },
  { name: "Video ads", kind: "AI video", cta: "Make my video", C: dynamic(() => import("./slides/video").then((m) => m.VideoSlide), { ssr: false, loading }) },
  { name: "Record Wall", kind: "Music store", cta: "Launch my store", C: dynamic(() => import("./slides/records").then((m) => m.RecordsSlide), { ssr: false, loading }) },
  { name: "VELL studio", kind: "Fashion", cta: "Style my brand", C: dynamic(() => import("./slides/vell").then((m) => m.VellSlide), { ssr: false, loading }) },
];
const AUTOPLAY = 12000;
const NAV: [string, string][] = [["#services", "Services"], ["#work", "Our work"], ["#posters", "Posters"], ["#reels", "Videos"], ["#pricing", "Pricing"]];
const EASE = "cubic-bezier(.77,0,.18,1)";

export function HeroSlider() {
  const [cur, setCur] = useState(0);
  const [prev, setPrev] = useState<number | null>(null);
  const [paused, setPaused] = useState(false);
  const [held, setHeld] = useState(false); // interacted with a slide: no autoplay until the visitor changes slide
  const [t0, setT0] = useState(0);
  const [open, setOpen] = useState(false); // logo tab expanded into the menu
  const root = useRef<HTMLElement>(null);
  const bars = useRef<(HTMLSpanElement | null)[]>([]);

  const go = useCallback((i: number) => {
    setCur((c) => {
      const n = (i + SLIDES.length) % SLIDES.length;
      if (n === c) return c;
      setPrev(c);
      return n;
    });
    setT0(performance.now());
    setHeld(false);
  }, []);

  // Unmount the outgoing slide once the crossfade is over.
  useEffect(() => {
    if (prev === null) return;
    const id = setTimeout(() => setPrev(null), 850);
    return () => clearTimeout(id);
  }, [prev, cur]);

  // Autoplay with a progress fill on the active bar.
  useEffect(() => {
    let raf = 0;
    let acc = 0;
    let last = performance.now();
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      const stopped = paused || held || document.hidden;
      if (!stopped) acc += now - last;
      last = now;
      const p = Math.min(1, acc / AUTOPLAY);
      const bar = bars.current[cur];
      if (bar) bar.style.transform = `scaleX(${p})`;
      if (p >= 1) { acc = 0; go(cur + 1); }
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [cur, paused, held, go, t0]);

  const onKey = (e: React.KeyboardEvent) => {
    if (e.target !== root.current) return; // inner widgets keep their own keys
    if (e.key === "ArrowLeft") { e.preventDefault(); go(cur - 1); }
    if (e.key === "ArrowRight") { e.preventDefault(); go(cur + 1); }
  };

  return (
    <section ref={root} tabIndex={0} onKeyDown={onKey} aria-roledescription="carousel" aria-label="Websites we can build"
      className="relative h-[100svh] min-h-[560px] p-2.5 outline-none sm:p-3" style={{ background: FRAME, fontFamily: "var(--l-sans)" }}
      onPointerEnter={() => setPaused(true)} onPointerLeave={() => setPaused(false)} onPointerDown={() => setHeld(true)} onWheel={() => setHeld(true)} onKeyDownCapture={() => setHeld(true)}>
      <div className="relative size-full overflow-hidden rounded-[26px] bg-black">
        {SLIDES.map((s, i) => {
          if (i !== cur && i !== prev) return null;
          const on = i === cur;
          return (
            <div key={s.name} aria-hidden={!on} aria-roledescription="slide" aria-label={`${i + 1} of ${SLIDES.length}: ${s.name}`}
              className="absolute inset-0" style={{ opacity: on ? 1 : 0, transform: on ? "scale(1)" : "scale(1.04)", zIndex: on ? 2 : 1, transition: `opacity .8s ${EASE}, transform .8s ${EASE}`, pointerEvents: on ? "auto" : "none", animation: on && prev !== null ? `lp-slide-in .8s ${EASE} both` : undefined }}>
              <s.C active={on} />
            </div>
          );
        })}

        {/* Top-centre logo tab: expands into the Vibly menu on hover / focus */}
        <Notch edge="top" className="left-1/2 -translate-x-1/2" onMouseEnter={() => setOpen(true)} onMouseLeave={() => setOpen(false)}
          onFocus={() => setOpen(true)} onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node)) setOpen(false); }}>
          <div className="flex h-[54px] items-center px-3 text-white">
            <Link href="/" aria-label="Vibly home" className="flex items-center gap-2 rounded-full px-2 py-1.5">
              <span className="grid size-8 place-items-center rounded-[10px] text-[15px] font-bold text-white shadow-[0_6px_18px_-6px_rgba(236,72,153,.8)]" style={{ background: "linear-gradient(135deg,#f97316,#ec4899 55%,#8b5cf6)" }}>v</span>
              <span className="text-[17px] font-semibold tracking-[-.02em]">vibly</span>
            </Link>
            <nav className="grid overflow-hidden transition-[grid-template-columns,opacity] duration-500" style={{ gridTemplateColumns: open ? "1fr" : "0fr", opacity: open ? 1 : 0, transitionTimingFunction: EASE }}>
              <div className="flex min-w-0 items-center gap-0.5 overflow-hidden whitespace-nowrap pl-2">
                <span className="mx-1.5 h-5 w-px bg-white/15" />
                {NAV.map(([h, l]) => <a key={h} href={h} tabIndex={open ? 0 : -1} className="rounded-full px-3 py-1.5 text-[13.5px] text-white/70 transition hover:bg-white/10 hover:text-white">{l}</a>)}
                <Link href="/login" tabIndex={open ? 0 : -1} className="rounded-full px-3 py-1.5 text-[13.5px] text-white/70 transition hover:bg-white/10 hover:text-white">Sign in</Link>
                <Link href="/signup" tabIndex={open ? 0 : -1} className="ml-1.5 rounded-full bg-white px-4 py-1.5 text-[13px] font-medium text-black transition hover:bg-white/85">Start free</Link>
              </div>
            </nav>
          </div>
        </Notch>

        {/* Bottom-left: the single line of copy */}
        <Notch edge="bottom-left" className="left-0">
          <Link href="/signup" className="group flex items-center gap-3 py-3.5 pl-4 pr-6 text-white sm:pl-5 sm:pr-7">
            <ArrowUpRight className="size-7 shrink-0 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            <span key={cur} className="whitespace-nowrap text-[clamp(20px,2.4vw,30px)] font-medium leading-none tracking-[-.03em]" style={{ animation: "lp-fade .5s ease both" }}>{SLIDES[cur].cta}</span>
          </Link>
        </Notch>

        {/* Bottom-centre: the four slide tabs with autoplay progress */}
        <Notch edge="bottom" className="left-1/2 hidden -translate-x-1/2 lg:block">
          <div className="flex h-[58px] items-center gap-1 px-2.5">
            {SLIDES.map((s, i) => (
              <button key={s.name} onClick={() => go(i)} aria-label={`Go to ${s.name}`} aria-current={i === cur}
                className={`relative w-[132px] overflow-hidden rounded-[14px] px-3.5 pb-2.5 pt-2 text-left transition ${i === cur ? "bg-white/[.09] text-white" : "text-white/50 hover:bg-white/[.05] hover:text-white"}`}>
                <span className="block truncate text-[13px] font-medium">{s.name}</span>
                <span className="block truncate text-[11px] text-white/40">{s.kind}</span>
                <span className="absolute inset-x-3.5 bottom-1.5 h-[2px] overflow-hidden rounded-full bg-white/10"><span ref={(el) => { bars.current[i] = el; }} className="block h-full origin-left bg-white" style={{ transform: i < cur ? "scaleX(1)" : "scaleX(0)" }} /></span>
              </button>
            ))}
          </div>
        </Notch>

        {/* Bottom-right: previous / next */}
        <Notch edge="bottom-right" className="right-0">
          <div className="flex items-center gap-1.5 p-2.5">
            <button onClick={() => go(cur - 1)} aria-label="Previous slide" className="grid size-[42px] place-items-center rounded-[14px] bg-white/[.08] text-white transition hover:bg-white hover:text-black"><ChevronLeft className="size-5" /></button>
            <span className="hidden w-10 text-center text-[12px] tabular-nums text-white/60 sm:block">{cur + 1} / {SLIDES.length}</span>
            <button onClick={() => go(cur + 1)} aria-label="Next slide" className="grid size-[42px] place-items-center rounded-[14px] bg-white/[.08] text-white transition hover:bg-white hover:text-black"><ChevronRight className="size-5" /></button>
          </div>
        </Notch>
      </div>
    </section>
  );
}
