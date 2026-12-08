"use client";
/* eslint-disable @next/next/no-img-element */
/**
 * Pinned, scroll-driven intro under the hero slider:
 * 1. eight tilted tiles orbit a hanging "pendant" video while the category pills on the right follow the turn;
 * 2. the pendant blurs away and one tile grows, untilting, until it fills the screen;
 * 3. the full-bleed video carries the next headline, then the page scrolls on.
 * Every frame is computed from the scroll position in one rAF loop that writes styles directly.
 */
import { useEffect, useRef, useState } from "react";
import { PICK } from "./picks";
import { ArrowRight } from "lucide-react";
import { WORK, px } from "@/content/work";
import { BASE_PATH } from "@/lib/base-path";

const PAPER = "#f3efe7";
const INK = "#171512";
const SANS = "var(--l-sans)";
const TILES = [
  { img: px(PICK.fashion, 500), tilt: -16 },
  { img: px(PICK.restaurant, 500), tilt: 12 },
  { img: px(PICK.cafe, 500), tilt: -6 },
  { img: px(PICK["home-interiors"], 500), tilt: 18 },
  { img: px(PICK.portfolio, 500), tilt: -12 },
  { img: px(PICK.furniture, 500), tilt: 8 },
  { img: px(PICK.sareeGreen, 500), tilt: -20 },
  { img: px(PICK.latteArt, 500), tilt: 14 },
];
const CATS = ["Videos", "Posters", "Websites", "Social posts", "Captions"];
const BAND = "ai/india-woman";
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const span = (p: number, a: number, b: number) => clamp01((p - a) / (b - a));

export function Orbit() {
  const sec = useRef<HTMLElement>(null);
  const tiles = useRef<(HTMLDivElement | null)[]>([]);
  const ring = useRef<HTMLDivElement>(null);
  const pendant = useRef<HTMLDivElement>(null);
  const grow = useRef<HTMLDivElement>(null);
  const growVid = useRef<HTMLVideoElement>(null);
  const copy = useRef<HTMLDivElement>(null);
  const head = useRef<HTMLHeadingElement>(null);
  const band = useRef<HTMLDivElement>(null);
  const words = useRef<(HTMLSpanElement | null)[]>([]);
  const [cat, setCat] = useState(0);
  const [on, setOn] = useState(false); // intro animation once the section is first seen

  useEffect(() => {
    const el = sec.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setOn(true); io.disconnect(); } }, { threshold: 0.2 });
    io.observe(el);
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0, lastCat = -1, playing = false;
    const t0 = performance.now();

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight, vw = window.innerWidth;
      if (r.bottom < -50 || r.top > vh + 50) { if (playing) { growVid.current?.pause(); playing = false; } return; }
      const p = clamp01(-r.top / Math.max(1, r.height - vh));
      const mobile = vw < 760;

      // 1 · orbit
      let R = Math.min(vh * 0.3, mobile ? vw * 0.36 : 250);
      // desktop: sit the ring in the free space between the headline and the pills
      let freeL = 0, freeR = vw;
      if (!mobile && head.current) { freeL = head.current.getBoundingClientRect().right + 28; freeR = vw * 0.97 - 160; R = Math.min(R, Math.max(90, (freeR - freeL) / 2.7)); }
      const S = R * 0.62;
      const turn = (reduce ? 0 : (now - t0) / 1000 * 4) + span(p, 0, 0.5) * 200; // idle drift + scroll turn, degrees
      const fadeRing = ease(span(p, 0.5, 0.62));
      const cx = mobile ? vw / 2 : Math.max(vw * 0.5, (freeL + freeR) / 2), cy = mobile ? vh * 0.6 : vh * 0.5;
      tiles.current.forEach((t, i) => {
        if (!t) return;
        const a = ((i * 45 + turn - 90) * Math.PI) / 180;
        const pull = 1 - fadeRing * 0.35;
        const x = cx + Math.cos(a) * R * pull - S / 2, y = cy + Math.sin(a) * R * pull - S / 2;
        t.style.width = t.style.height = `${S}px`;
        t.style.transform = `translate3d(${x}px, ${y}px, 0) rotate(${TILES[i].tilt + turn * 0.25}deg) scale(${1 - fadeRing * 0.3})`;
        t.style.opacity = String(1 - fadeRing);
      });
      const c = Math.round(turn / 45);
      const ci = ((c % CATS.length) + CATS.length) % CATS.length;
      if (ci !== lastCat) { lastCat = ci; setCat(ci); }

      // pendant: hangs from the top, sways a little, blurs away before the grow
      if (pendant.current) {
        const b = span(p, 0.42, 0.55);
        pendant.current.style.transform = `translate3d(${cx}px, ${cy}px, 0) translate(-50%, -50%) rotate(${reduce ? 0 : Math.sin((now - t0) / 1400) * 1.5}deg)`;
        pendant.current.style.filter = `blur(${b * 14}px)`;
        pendant.current.style.opacity = String(1 - b);
      }
      if (ring.current) ring.current.style.opacity = "1";

      // 2 · grow: one tilted tile becomes the full screen
      const g = ease(span(p, 0.55, 0.82));
      if (grow.current) {
        const w = S + (vw - S) * g, h = S + (vh - S) * g;
        const gx = cx + (vw / 2 - cx) * g - w / 2, gy = cy + (vh / 2 - cy) * g - h / 2;
        grow.current.style.width = `${w}px`; grow.current.style.height = `${h}px`;
        grow.current.style.transform = `translate3d(${gx}px, ${gy}px, 0) rotate(${-18 * (1 - g)}deg)`;
        grow.current.style.borderRadius = `${26 * (1 - g)}px`;
        grow.current.style.opacity = String(span(p, 0.53, 0.58));
        const want = p > 0.5;
        if (want !== playing && growVid.current) { if (want) growVid.current.play().catch(() => {}); else growVid.current.pause(); playing = want; }
      }
      if (copy.current) copy.current.style.opacity = String(1 - ease(span(p, 0.5, 0.7)));

      // 3 · band copy: words brighten in reading order
      const wq = span(p, 0.78, 0.98);
      words.current.forEach((w, i) => { if (w) w.style.opacity = String(Math.max(0.2, clamp01((wq - i * 0.1) * 3))); });
      if (band.current) band.current.style.opacity = String(span(p, 0.74, 0.84));
    };
    raf = requestAnimationFrame(frame);
    return () => { cancelAnimationFrame(raf); io.disconnect(); };
  }, []);

  const lines = ["Marketing", "for everyday", "businesses."];
  const bandWords = ["Made", "by", "AI,", "loved", "by", "customers."];
  const rise = (i: number): React.CSSProperties => ({ display: "block", transform: on ? "none" : "translateY(105%)", opacity: on ? 1 : 0, transition: `transform 1.1s cubic-bezier(.2,.75,.2,1) ${150 + i * 110}ms, opacity .8s ease ${150 + i * 110}ms` });

  return (
    <section id="services" ref={sec} className="relative" style={{ height: "340vh", background: PAPER, color: INK, fontFamily: SANS }}>
      <div className="sticky top-0 h-[100svh] overflow-hidden">
        {/* paper grain */}
        <div className="pointer-events-none absolute inset-0 opacity-[.05] mix-blend-multiply" style={{ backgroundImage: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence baseFrequency='.8' numOctaves='2'/%3E%3C/filter%3E%3Crect width='160' height='160' filter='url(%23n)'/%3E%3C/svg%3E\")" }} />

        {/* left copy, right category pills, bottom bar */}
        <div ref={copy} className="absolute inset-0">
          <h2 ref={head} className="absolute left-[3vw] top-[18%] text-[clamp(40px,5.6vw,84px)] font-medium leading-[.98] tracking-[-.045em] md:top-1/2 md:-translate-y-1/2">
            {lines.map((l, i) => <span key={l} className="block overflow-hidden pb-[.04em]"><span style={rise(i)}>{l}</span></span>)}
          </h2>
          <div className="absolute right-[3vw] top-1/2 hidden h-[140px] w-[130px] -translate-y-1/2 md:block" style={{ opacity: on ? 1 : 0, transition: "opacity 1s ease .6s" }}>
            {CATS.map((c, i) => {
              const d = ((i - cat + CATS.length + 2) % CATS.length) - 2; // -2..2 relative to the active pill
              return (
                <span key={c} className="absolute right-0 top-1/2 whitespace-nowrap rounded-[8px] border px-3 py-1.5 text-[13px] transition-all duration-700"
                  style={{ transform: `translateY(calc(-50% + ${d * 42}px))`, opacity: Math.abs(d) > 1 ? 0 : d === 0 ? 1 : 0.4, borderColor: d === 0 ? "rgba(23,21,18,.25)" : "rgba(23,21,18,.12)", background: d === 0 ? "rgba(255,255,255,.6)" : "transparent", fontWeight: d === 0 ? 500 : 400, transitionTimingFunction: "cubic-bezier(.2,.75,.2,1)" }}>{c}</span>
              );
            })}
          </div>
          <div className="absolute inset-x-[3vw] bottom-6 flex items-end justify-between gap-6 text-[12px] pr-[60px] sm:pr-[170px]" style={{ opacity: on ? 1 : 0, transition: "opacity 1s ease .9s" }}>
            <p className="max-w-[230px] leading-snug">AI-made videos, posters and websites, designed to grow your business.</p>
            <span className="hidden items-center gap-2 uppercase tracking-[.14em] text-black/60 sm:flex"><span className="relative h-[16px] w-[11px] rounded-full border border-black/40"><span className="absolute left-1/2 top-1 size-[3px] -translate-x-1/2 rounded-full bg-black/60" style={{ animation: "ed-dot 1.6s ease-in-out infinite" }} /></span>Scroll</span>
            <a href="#videos" className="group flex items-center gap-2 border-b border-black/40 pb-1 uppercase tracking-[.14em]">Explore our work<ArrowRight className="size-3.5 transition group-hover:translate-x-1" /></a>
          </div>
        </div>

        {/* the orbit */}
        <div ref={ring} className="pointer-events-none absolute inset-0">
          {TILES.map((t, i) => (
            <div key={i} ref={(el) => { tiles.current[i] = el; }} className="absolute left-0 top-0" style={{ width: 0, height: 0 }}>
              <div className="size-full overflow-hidden rounded-[26%] bg-[#e6ded0] shadow-[0_18px_40px_-22px_rgba(60,40,20,.45)]" style={{ transform: on ? "scale(1)" : "scale(.4)", opacity: on ? 1 : 0, transition: `transform 1.1s cubic-bezier(.34,1.4,.5,1) ${300 + i * 70}ms, opacity .6s ease ${300 + i * 70}ms` }}>
                <img src={t.img} alt="" className="size-full object-cover" />
              </div>
            </div>
          ))}
          {/* pendant: a chain from the top and an oval "stone" that plays a reel */}
          <div ref={pendant} className="absolute left-0 top-0" style={{ width: 0, height: 0 }}>
            <div style={{ transform: on ? "none" : "translateY(-60vh)", transition: "transform 1.4s cubic-bezier(.2,.75,.2,1) .1s" }}>
              <span className="absolute bottom-[min(13vh,100px)] left-1/2 h-[100vh] w-[1.5px] -translate-x-1/2" style={{ background: "repeating-linear-gradient(180deg,#b8955a 0 3px,#e8d3a3 3px 5px)" }} />
              <div className="absolute left-1/2 top-1/2 h-[min(26vh,200px)] w-[min(19vh,148px)] -translate-x-1/2 -translate-y-1/2 rounded-[50%] p-[7px] shadow-[0_24px_50px_-20px_rgba(60,40,10,.6)]" style={{ background: "conic-gradient(from 30deg,#f3e1b0,#b88a3e,#f6e7bf,#9b7232,#f3e1b0)" }}>
                <div className="size-full overflow-hidden rounded-[50%] border-[3px] border-dotted border-[#f7ecd0]"><video src={`${BASE_PATH}/videos/ai/jewellery.mp4`} autoPlay muted loop playsInline className="size-full scale-125 object-cover" /></div>
              </div>
            </div>
          </div>
        </div>

        {/* the tile that grows into the full-bleed band */}
        <div ref={grow} className="absolute left-0 top-0 overflow-hidden bg-black" style={{ opacity: 0 }}>
          <video ref={growVid} src={`${BASE_PATH}/videos/${BAND}.mp4`} muted loop playsInline preload="metadata" className="size-full object-cover" />
          <div ref={band} className="absolute inset-0 text-white" style={{ opacity: 0 }}>
            <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(0,0,0,.5),rgba(0,0,0,.08)_60%),linear-gradient(0deg,rgba(0,0,0,.45),transparent_35%)]" />
            <h2 className="absolute left-[3vw] top-1/2 max-w-[90vw] -translate-y-1/2 text-[clamp(44px,7vw,112px)] font-medium leading-[.95] tracking-[-.045em]">
              {[[0, 1, 2], [3, 4, 5]].map((line, li) => <span key={li} className="block">{line.map((i) => <span key={i} ref={(el) => { words.current[i] = el; }} className="inline-block" style={{ opacity: 0.2 }}>{bandWords[i]}&nbsp;</span>)}</span>)}
            </h2>
            <div className="absolute inset-x-[3vw] bottom-7 flex items-end justify-between gap-6 text-[12px] pr-[60px] sm:pr-[170px]">
              <p className="max-w-[260px] leading-snug text-white/85">Written, designed and edited by Vibly, in minutes, in your own colours.</p>
              <span className="hidden items-center gap-2 uppercase tracking-[.14em] text-white/80 sm:flex"><span className="relative h-[16px] w-[11px] rounded-full border border-white/70"><span className="absolute left-1/2 top-1 size-[3px] -translate-x-1/2 rounded-full bg-white" style={{ animation: "ed-dot 1.6s ease-in-out infinite" }} /></span>Scroll</span>
              <a href="#work" className="group flex items-center gap-2 border-b border-white/60 pb-1 uppercase tracking-[.14em]">Explore our work<ArrowRight className="size-3.5 transition group-hover:translate-x-1" /></a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
