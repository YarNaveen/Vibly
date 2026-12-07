"use client";
import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState, type ComponentType } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

export type SlideProps = { active: boolean };

const loading = () => <div className="size-full bg-[#0d1420]" />;
/* Each slide is its own lazily loaded component; only the visible one (plus the one fading out) is mounted. */
const SLIDES: { name: string; kind: string; C: ComponentType<SlideProps> }[] = [
  { name: "AERIS", kind: "Real estate", C: dynamic(() => import("./slides/aeris").then((m) => m.AerisSlide), { ssr: false, loading }) },
  { name: "Video ads", kind: "AI video", C: dynamic(() => import("./slides/video").then((m) => m.VideoSlide), { ssr: false, loading }) },
  { name: "Record Wall", kind: "Music store", C: dynamic(() => import("./slides/records").then((m) => m.RecordsSlide), { ssr: false, loading }) },
  { name: "VELL studio", kind: "Fashion", C: dynamic(() => import("./slides/vell").then((m) => m.VellSlide), { ssr: false, loading }) },
];
const AUTOPLAY = 12000;
const EASE = "cubic-bezier(.77,0,.18,1)";

export function HeroSlider() {
  const [cur, setCur] = useState(0);
  const [prev, setPrev] = useState<number | null>(null);
  const [paused, setPaused] = useState(false);
  const [held, setHeld] = useState(false); // interacted with a slide: no autoplay until the visitor changes slide
  const [t0, setT0] = useState(0);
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
      className="relative flex flex-col bg-[#0b0b0f] outline-none" style={{ height: "calc(100svh - var(--nav-h, 72px))", minHeight: 560, marginTop: "var(--nav-h, 72px)" }}
      onPointerEnter={() => setPaused(true)} onPointerLeave={() => setPaused(false)} onPointerDown={() => setHeld(true)} onWheel={() => setHeld(true)} onKeyDownCapture={() => setHeld(true)}>
      <div className="relative flex-1 overflow-hidden">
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
      </div>

      {/* Controls */}
      <div className="relative z-10 flex h-[52px] shrink-0 items-center gap-3 border-t border-white/10 bg-[#0b0b0f] px-3 text-white sm:px-5" style={{ fontFamily: "var(--l-sans)" }}>
        <span className="hidden text-[12px] uppercase tracking-[.16em] text-white/45 lg:block">Websites we build</span>
        <button onClick={() => go(cur - 1)} aria-label="Previous slide" className="grid size-8 shrink-0 place-items-center rounded-full border border-white/20 transition hover:bg-white hover:text-black"><ChevronLeft className="size-4" /></button>
        <div className="flex min-w-0 flex-1 gap-2 sm:gap-3">
          {SLIDES.map((s, i) => (
            <button key={s.name} onClick={() => go(i)} aria-label={`Go to ${s.name}`} aria-current={i === cur} className="group min-w-0 flex-1 text-left">
              <span className="block h-[2px] overflow-hidden rounded-full bg-white/20"><span ref={(el) => { bars.current[i] = el; }} className="block h-full origin-left bg-white" style={{ transform: i < cur ? "scaleX(1)" : "scaleX(0)" }} /></span>
              <span className={`mt-1.5 block truncate text-[11.5px] transition ${i === cur ? "text-white" : "text-white/45 group-hover:text-white/80"}`}>{String(i + 1).padStart(2, "0")} · {s.name}<span className="hidden text-white/40 md:inline"> — {s.kind}</span></span>
            </button>
          ))}
        </div>
        <button onClick={() => go(cur + 1)} aria-label="Next slide" className="grid size-8 shrink-0 place-items-center rounded-full border border-white/20 transition hover:bg-white hover:text-black"><ChevronRight className="size-4" /></button>
      </div>
    </section>
  );
}
