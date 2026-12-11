"use client";
import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState, type ComponentType } from "react";
import Link from "next/link";
import { ArrowUpRight, ChevronLeft, ChevronRight } from "lucide-react";
import { FRAME, Notch } from "./notch";
import { ClipSlide } from "./slides/video";
import { BASE_PATH } from "@/lib/base-path";

export type SlideProps = { active: boolean };

const loading = () => <div className="size-full bg-[#0d1420]" />;
export type HeroSlide = { name: string; kind: string; cta: string; ms: number; C: ComponentType<SlideProps> };

/* A full-bleed video that plays from the start each time its slide comes in. `src` is a path under /videos. */
const clip = (src: string, pos = "50% 50%", from = 0): ComponentType<SlideProps> => {
  const C = ({ active }: SlideProps) => <ClipSlide src={`${BASE_PATH}/videos/${src}.mp4`} pos={pos} active={active} from={from} />;
  C.displayName = `Clip(${src})`;
  return C;
};

/** Hero 1: videos first — the main thing Vibly makes. */
export const VIDEO_SLIDES: HeroSlide[] = [
  { name: "Jewellery", kind: "Bridal showroom", cta: "Make my jewellery ad", ms: 9000, C: clip("demo/jeweller-showroom", "50% 40%") },
  { name: "Sarees", kind: "Festive sale", cta: "Make my saree ad", ms: 9000, C: clip("demo/saree-sale", "50% 35%", 3) },
  { name: "Restaurant", kind: "Combo offer", cta: "Make my restaurant ad", ms: 9000, C: clip("demo/biryani-offer", "50% 50%", 3) },
  { name: "Interiors", kind: "Living room", cta: "Make my interiors ad", ms: 9000, C: clip("demo/living-room-family") },
  { name: "Café", kind: "Friends hangout", cta: "Make my café ad", ms: 9000, C: clip("demo/friends-cafe", "50% 45%") },
  { name: "Mehendi", kind: "Bridal reel", cta: "Make my bridal reel", ms: 9000, C: clip("hero/bridal-mehendi", "50% 35%") },
];

/** Hero 2: the websites we build, each a live, interactive demo. */
export const SITE_SLIDES: HeroSlide[] = [
  { name: "AERIS", kind: "Real estate", cta: "Build my website", ms: 14000, C: dynamic(() => import("./slides/aeris").then((m) => m.AerisSlide), { ssr: false, loading }) },
  { name: "Nocturne", kind: "Cold brew store", cta: "Launch my store", ms: 14000, C: dynamic(() => import("./slides/nocturne").then((m) => m.NocturneSlide), { ssr: false, loading }) },
  { name: "VELL studio", kind: "Fashion label", cta: "Style my brand", ms: 11000, C: dynamic(() => import("./slides/vell").then((m) => m.VellSlide), { ssr: false, loading }) },
];
const EASE = "cubic-bezier(.77,0,.18,1)";

export function HeroSlider({ slides: SLIDES, id, label, tag, lazy = false }: { slides: HeroSlide[]; id?: string; label: string; tag?: [string, string]; lazy?: boolean }) {
  const [cur, setCur] = useState(0);
  const [near, setNear] = useState(!lazy); // heavy slides mount only once the hero is close to the viewport
  const bars = useRef<(HTMLSpanElement | null)[]>([]);
  const [prev, setPrev] = useState<number | null>(null);
  const [t0, setT0] = useState(0);
  const root = useRef<HTMLElement>(null);
  const acc = useRef(0); // ms the current slide has been on screen
  const seen = useRef(!lazy); // hero is in the viewport (read by the autoplay loop)
  const [vis, setVis] = useState(!lazy); // same, as state: slides pause their video / WebGL while off screen

  const go = useCallback((i: number) => {
    setCur((c) => {
      const n = (i + SLIDES.length) % SLIDES.length;
      if (n === c) return c;
      setPrev(c);
      return n;
    });
    setT0(performance.now());
  }, [SLIDES.length]);

  // Unmount the outgoing slide once the crossfade is over.
  useEffect(() => {
    if (prev === null) return;
    const id = setTimeout(() => setPrev(null), 850);
    return () => clearTimeout(id);
  }, [prev, cur]);

  // Pause the clock while the hero is scrolled out of view.
  useEffect(() => {
    const el = root.current; if (!el) return;
    const io = new IntersectionObserver(([e]) => { seen.current = e.isIntersecting; setVis(e.isIntersecting); if (e.isIntersecting) acc.current = 0; }, { threshold: 0.25 });
    const pre = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setNear(true); pre.disconnect(); } }, { rootMargin: "400px 0px" });
    io.observe(el); pre.observe(el);
    return () => { io.disconnect(); pre.disconnect(); };
  }, []);

  // Autoplay: slides advance one after another forever; touching a slide only restarts its clock.
  useEffect(() => {
    let raf = 0;
    let last = performance.now();
    acc.current = 0;
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      if (seen.current && !document.hidden) acc.current += Math.min(100, now - last);
      last = now;
      const bar = bars.current[cur];
      if (bar) bar.style.transform = `scaleX(${Math.min(1, acc.current / SLIDES[cur].ms)})`;
      if (acc.current >= SLIDES[cur].ms) { acc.current = 0; go(cur + 1); }
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [cur, go, t0, SLIDES]);

  const onKey = (e: React.KeyboardEvent) => {
    if (e.target !== root.current) return; // inner widgets keep their own keys
    if (e.key === "ArrowLeft") { e.preventDefault(); go(cur - 1); }
    if (e.key === "ArrowRight") { e.preventDefault(); go(cur + 1); }
  };

  return (
    <section ref={root} id={id} tabIndex={0} onKeyDown={onKey} aria-roledescription="carousel" aria-label={label}
      className="relative h-[100svh] min-h-[560px] scroll-mt-0 p-2.5 outline-none sm:p-3" style={{ background: FRAME, fontFamily: "var(--l-sans)" }}
      onPointerDownCapture={() => { acc.current = 0; }} onKeyDownCapture={() => { acc.current = 0; }}>
      <div className="relative size-full overflow-hidden rounded-[26px] bg-black">
        {SLIDES.map((s, i) => {
          if (!near || (i !== cur && i !== prev)) return null;
          const on = i === cur;
          return (
            <div key={s.name} aria-hidden={!on} aria-roledescription="slide" aria-label={`${i + 1} of ${SLIDES.length}: ${s.name}`}
              className="absolute inset-0" style={{ opacity: on ? 1 : 0, transform: on ? "scale(1)" : "scale(1.04)", zIndex: on ? 2 : 1, transition: `opacity .8s ${EASE}, transform .8s ${EASE}`, pointerEvents: on ? "auto" : "none", animation: on && prev !== null ? `lp-slide-in .8s ${EASE} both` : undefined }}>
              <s.C active={on && vis} />
            </div>
          );
        })}

        {/* The top-centre logo tab is held by the page frame (see landing.tsx), so it stays put while scrolling. */}

        {/* Top-left: which hero this is */}
        {tag && (
          <Notch edge="top" className="left-[clamp(20px,3vw,40px)] hidden md:block">
            <div className="flex h-[46px] items-center gap-2.5 px-4 text-white">
              <span className="text-[11px] font-semibold tabular-nums text-[#ff6608]">{tag[0]}</span>
              <span className="text-[11.5px] font-semibold uppercase tracking-[.02em]">{tag[1]}</span>
            </div>
          </Notch>
        )}

        {/* Bottom-left: the single line of copy */}
        <Notch edge="bottom-left" className="left-0">
          <Link href="/contact" className="group flex items-center gap-3 py-3.5 pl-4 pr-6 text-white sm:pl-5 sm:pr-7">
            <ArrowUpRight className="size-7 shrink-0 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            <span key={cur} className="whitespace-nowrap text-[clamp(20px,2.4vw,32px)] font-extrabold uppercase leading-none tracking-[-.035em]" style={{ animation: "lp-fade .5s ease both" }}>{SLIDES[cur].cta}</span>
          </Link>
        </Notch>

        {/* Bottom-centre: the slide tabs, the active one filling as autoplay runs */}
        <Notch edge="bottom" className="left-1/2 hidden -translate-x-1/2 min-[1440px]:block">
          <div className="flex h-[58px] items-center gap-1 px-2.5">
            {SLIDES.map((s, i) => (
              <button key={s.name} onClick={() => go(i)} aria-label={`Go to ${s.name}`} aria-current={i === cur}
                className={`relative min-w-[92px] max-w-[136px] overflow-hidden rounded-[14px] px-3.5 pb-2.5 pt-2 text-left transition ${i === cur ? "bg-white/[.09] text-white" : "text-white/50 hover:bg-white/[.05] hover:text-white"}`}>
                <span className="block truncate text-[11.5px] font-semibold uppercase tracking-[.02em]">{s.name}</span>
                <span className="block truncate text-[10.5px] font-medium uppercase text-white/45">{s.kind}</span>
                {i === cur && <span ref={(el) => { bars.current[i] = el; }} className="absolute inset-x-3 bottom-1 h-[2px] origin-left rounded-full bg-white/70" style={{ transform: "scaleX(0)" }} />}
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
