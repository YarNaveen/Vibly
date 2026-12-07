"use client";
/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { ChevronLeft, ChevronRight, Clapperboard, Image as ImageIcon, Mic, Music, Play, Type, Video } from "lucide-react";
import { ReelAd, WorkPosterCard } from "@/components/work/media";
import { WORK, px } from "@/content/work";
import type { FormatId } from "@/components/poster/engine";
import { u } from "./hero-website";

const SERIF = "var(--l-serif)", SANS = "var(--l-sans)";

/** Fades the children up once the section scrolls into view. */
function useSeen<T extends HTMLElement>(threshold = 0.25) {
  const ref = useRef<T>(null);
  const [on, setOn] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setOn(true); io.disconnect(); } }, { threshold });
    io.observe(el);
    return () => io.disconnect();
  }, [threshold]);
  return [ref, on] as const;
}
const up = (on: boolean, n: number): CSSProperties => ({ opacity: on ? 1 : 0, transform: on ? "none" : `translateY(calc(var(--u) * 2))`, transition: `opacity .8s ${0.07 * n}s cubic-bezier(.2,.7,.2,1), transform .8s ${0.07 * n}s cubic-bezier(.2,.7,.2,1)` });

function Badge({ icon, children, dark }: { icon: ReactNode; children: string; dark?: boolean }) {
  return (
    <span className={`inline-flex items-center rounded-full border ${dark ? "border-white/25" : "border-black/15"}`} style={{ height: u(3.1), padding: `0 ${u(1.4)} 0 ${u(0.4)}`, gap: u(0.8), fontSize: u(1.08), letterSpacing: ".06em" }}>
      <span className={`grid place-items-center rounded-full ${dark ? "bg-white text-black" : "bg-black text-white"}`} style={{ width: u(2.3), height: u(2.3) }}>{icon}</span>{children}
    </span>
  );
}
const H1 = ({ children, style }: { children: ReactNode; style?: CSSProperties }) => <h2 className="max-[560px]:!text-[calc(var(--u)*4.6)]" style={{ fontFamily: SERIF, fontWeight: 300, letterSpacing: "-.05em", fontSize: u(6.5), lineHeight: 0.99, marginTop: u(2), ...style }}>{children}</h2>;

/* ------------------------------------------------------------------ */
/* Video hero: a cover-flow of reels and a live editing timeline        */
/* ------------------------------------------------------------------ */
const REELS = WORK.map((site, i) => ({ site, reel: site.reels[i % site.reels.length] }));

export function HeroVideo() {
  const [ref, on] = useSeen<HTMLElement>();
  const [active, setActive] = useState(3);
  const [paused, setPaused] = useState(false);
  const [tilt, setTilt] = useState(0);
  useEffect(() => {
    if (paused || !on) return;
    const id = setInterval(() => setActive((a) => (a + 1) % REELS.length), 4200);
    return () => clearInterval(id);
  }, [paused, on]);
  const go = (d: number) => setActive((a) => (a + d + REELS.length) % REELS.length);
  const cur = REELS[active];
  const words = cur.reel.hook.split(" ");

  return (
    <section ref={ref} id="hero-video" className="lp-sec relative overflow-hidden text-white" style={{ background: "#08080c", fontFamily: SANS, paddingTop: u(10), paddingBottom: u(8) }}
      onPointerMove={(e) => setTilt((e.clientX / window.innerWidth - 0.5) * 2)}>
      <div aria-hidden className="pointer-events-none absolute inset-0" style={{ background: `radial-gradient(60% 45% at 50% 58%, ${cur.site.theme.accent}38, transparent 70%)`, transition: "background 1s" }} />
      <div aria-hidden className="pointer-events-none absolute inset-0 opacity-[.07]" style={{ backgroundImage: "radial-gradient(#fff 1px, transparent 1px)", backgroundSize: `${u(4)} ${u(4)}` }} />

      <div className="relative z-10 flex flex-col items-center px-5 text-center">
        <span style={up(on, 0)}><Badge dark icon={<Clapperboard style={{ width: u(1.2), height: u(1.2) }} />}>VIDEO REELS · CAPTIONS, MUSIC & VOICE</Badge></span>
        <div style={up(on, 1)}><H1>Reels that stop<br /><em className="italic">the scroll</em></H1></div>
        <p style={{ ...up(on, 2), fontSize: u(1.42), marginTop: u(1.8), maxWidth: u(58), color: "rgba(255,255,255,.75)" }}>Add a few photos or clips. Vibly cuts them to the beat, writes captions in your language and ends every reel with a clear call to action.</p>
        <div className="flex items-center max-[560px]:flex-col" style={{ ...up(on, 3), marginTop: u(2.6), gap: u(2.2), fontSize: u(1.35) }}>
          <Link href="/signup" className="grid place-items-center rounded-full bg-white font-medium text-black transition hover:-translate-y-0.5" style={{ height: u(4), padding: `0 ${u(2.2)}` }}>Make a reel free</Link>
          <a href="#reels" className="flex items-center font-medium" style={{ gap: u(0.6) }}><Play style={{ width: u(1.3), height: u(1.3) }} />Watch all samples</a>
        </div>
      </div>

      {/* Cover-flow */}
      <div className="relative z-10" style={{ ...up(on, 4), height: u(50), marginTop: u(5), perspective: u(140) }} onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
        <div className="absolute inset-0" style={{ transformStyle: "preserve-3d", transform: `rotateY(${tilt * 3}deg)`, transition: "transform .6s cubic-bezier(.2,.7,.2,1)" }}>
          {REELS.map((r, i) => {
            let d = i - active;
            if (d > REELS.length / 2) d -= REELS.length;
            if (d < -REELS.length / 2) d += REELS.length;
            const ad = Math.abs(d);
            return (
              <div key={r.site.slug} role="button" tabIndex={0} onClick={() => setActive(i)} onKeyDown={(e) => { if (e.key === "Enter") setActive(i); }} aria-label={`Show ${r.site.name} reel`} className="absolute left-1/2 top-0 block cursor-pointer text-left"
                style={{
                  width: u(25), marginLeft: u(-12.5),
                  transform: `translateX(calc(var(--u) * ${d * 19})) translateZ(calc(var(--u) * ${-ad * 9})) rotateY(${-d * 22}deg) scale(${d === 0 ? 1.08 : 0.9})`,
                  opacity: ad > 3 ? 0 : 1 - ad * 0.18, zIndex: 10 - ad, filter: d === 0 ? "none" : `brightness(${1 - ad * 0.22})`,
                  transition: "transform .9s cubic-bezier(.2,.7,.2,1), opacity .9s, filter .9s", pointerEvents: ad > 3 ? "none" : "auto",
                }}>
                <ReelAd site={r.site} reel={r.reel} />
              </div>
            );
          })}
        </div>
        <button onClick={() => go(-1)} aria-label="Previous reel" className="absolute top-1/2 z-20 grid -translate-y-1/2 place-items-center rounded-full border border-white/20 bg-white/10 backdrop-blur" style={{ left: "max(16px, calc(50% - var(--u) * 46))", width: u(4.4), height: u(4.4) }}><ChevronLeft style={{ width: u(2), height: u(2) }} /></button>
        <button onClick={() => go(1)} aria-label="Next reel" className="absolute top-1/2 z-20 grid -translate-y-1/2 place-items-center rounded-full border border-white/20 bg-white/10 backdrop-blur" style={{ right: "max(16px, calc(50% - var(--u) * 46))", width: u(4.4), height: u(4.4) }}><ChevronRight style={{ width: u(2), height: u(2) }} /></button>
      </div>

      {/* Editing timeline for the reel in focus */}
      <div className="relative z-10 mx-auto overflow-hidden rounded-[14px] border border-white/10 bg-white/[.04] backdrop-blur max-[900px]:mx-4" style={{ ...up(on, 5), width: `min(calc(var(--u) * 98), calc(100% - 32px))`, marginTop: u(4), fontSize: u(1.2) }}>
        <div className="flex flex-wrap items-center justify-between border-b border-white/10" style={{ padding: `${u(1.1)} ${u(1.6)}`, gap: u(1) }}>
          <span className="flex items-center" style={{ gap: u(0.8) }}><span className="rounded-full" style={{ width: u(1), height: u(1), background: "#ff4d4d", animation: "w-blink 1.2s infinite" }} /><b className="font-medium">{cur.site.name}</b><span className="text-white/45">· 0:15 · 9:16 · {cur.site.kind}</span></span>
          <span className="flex" style={{ gap: u(0.5) }}>{["9:16 Reel", "1:1 Post", "16:9 YouTube"].map((f, i) => <span key={f} className={`rounded-full ${i === 0 ? "bg-white text-black" : "border border-white/15 text-white/60"}`} style={{ padding: `${u(0.4)} ${u(1)}` }}>{f}</span>)}</span>
        </div>
        <div className="relative grid" style={{ gridTemplateColumns: `${u(11)} 1fr`, padding: `${u(1.2)} ${u(1.6)}`, rowGap: u(0.8) }}>
          {[[Video, "Video"], [Type, "Captions"], [Music, "Music"], [Mic, "Voice"]].map(([I, l], row) => {
            const Icon = I as typeof Video;
            return (
              <div key={l as string} className="contents">
                <span className="flex items-center text-white/55" style={{ gap: u(0.6), height: u(3.6) }}><Icon style={{ width: u(1.3), height: u(1.3) }} />{l as string}</span>
                <div className="relative flex overflow-hidden rounded-[6px]" style={{ height: u(3.6), gap: u(0.3) }}>
                  {row === 0 && [0, 1, 2, 3, 4, 5].map((k) => <img key={cur.site.slug + k} src={px(cur.site.photos[(k * 2 + 1) % cur.site.photos.length], 240)} alt="" className="lp-rise h-full flex-1 object-cover" style={{ animationDelay: `${k * 0.05}s` }} />)}
                  {row === 1 && words.map((w, k) => <span key={cur.site.slug + w + k} className="lp-rise grid flex-1 place-items-center truncate rounded-[6px] font-semibold text-black" style={{ background: cur.site.theme.accent === "#111111" ? "#fff" : cur.site.theme.accent, color: "#fff", animationDelay: `${k * 0.06}s`, fontSize: u(1.1) }}>{w}</span>)}
                  {row >= 2 && <div className="flex w-full items-center" style={{ gap: u(0.25), background: row === 2 ? "rgba(139,92,246,.18)" : "rgba(34,197,94,.14)", padding: `0 ${u(0.6)}` }}>
                    {Array.from({ length: 64 }, (_, k) => <span key={k} className="flex-1 rounded-full" style={{ height: `${row === 2 ? 25 + 65 * Math.abs(Math.sin(k * 0.7 + active)) : (k > 8 && k < 50 ? 15 + 50 * Math.abs(Math.sin(k * 1.3 + active * 2)) : 6)}%`, background: row === 2 ? "#a78bfa" : "#4ade80" }} />)}
                  </div>}
                </div>
              </div>
            );
          })}
          <span key={active} aria-hidden className="pointer-events-none absolute" style={{ top: u(0.6), bottom: u(0.6), left: `calc(var(--u) * 12.6)`, right: u(1.6) }}>
            <span className="absolute top-0 h-full w-[2px] bg-white" style={{ animation: "lp-playhead 4.2s linear both", boxShadow: "0 0 12px #fff" }} />
          </span>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Poster hero: a fanned deck, recoloured and resized live              */
/* ------------------------------------------------------------------ */
const DECK = WORK.map((site, i) => ({ site, poster: site.posters[i % 2] }));
const PALETTES = [
  { n: "Brand", c: null },
  { n: "Festive", c: { primary: "#d62828", secondary: "#2b0a0a", accent: "#ffcf3f" } },
  { n: "Ocean", c: { primary: "#0077b6", secondary: "#03045e", accent: "#90e0ef" } },
  { n: "Mint", c: { primary: "#2a9d8f", secondary: "#123b36", accent: "#e9f5db" } },
  { n: "Mono", c: { primary: "#111111", secondary: "#000000", accent: "#f2f2f2" } },
];
const FORMATS: { id: FormatId; n: string }[] = [{ id: "4:5", n: "Feed 4:5" }, { id: "1:1", n: "Post 1:1" }, { id: "9:16", n: "Story 9:16" }];

export function HeroPoster() {
  const [ref, on] = useSeen<HTMLElement>();
  const [active, setActive] = useState(3);
  const [hover, setHover] = useState<number | null>(null);
  const [mx, setMx] = useState(0);
  const [pal, setPal] = useState(0);
  const [fmt, setFmt] = useState<FormatId>("4:5");

  return (
    <section ref={ref} id="hero-poster" className="lp-sec relative overflow-hidden" style={{ background: "#F4EFE7", color: "#0B0B0F", fontFamily: SANS, paddingTop: u(10), paddingBottom: u(6) }}
      onPointerMove={(e) => setMx((e.clientX / window.innerWidth - 0.5) * 2)}>
      <div aria-hidden className="pointer-events-none absolute inset-0 opacity-[.5]" style={{ backgroundImage: "radial-gradient(rgba(0,0,0,.12) 1px, transparent 1px)", backgroundSize: `${u(4)} ${u(4)}`, maskImage: "linear-gradient(180deg, #000, transparent 70%)" }} />
      <div className="relative z-10 flex flex-col items-center px-5 text-center">
        <span style={up(on, 0)}><Badge icon={<ImageIcon style={{ width: u(1.2), height: u(1.2) }} />}>POSTERS · OFFERS, FESTIVALS & LAUNCHES</Badge></span>
        <div style={up(on, 1)}><H1>Posters that sell,<br /><em className="italic">in every size</em></H1></div>
        <p style={{ ...up(on, 2), fontSize: u(1.42), marginTop: u(1.8), maxWidth: u(58), color: "rgba(11,11,15,.68)" }}>Your real prices, logo and photos, laid out by Vibly in seconds. Switch colours or sizes and every design updates at once.</p>
        <div className="flex items-center max-[560px]:flex-col" style={{ ...up(on, 3), marginTop: u(2.6), gap: u(2.2), fontSize: u(1.35) }}>
          <Link href="/signup" className="grid place-items-center rounded-full bg-[#0B0B0F] font-medium text-white transition hover:-translate-y-0.5" style={{ height: u(4), padding: `0 ${u(2.2)}` }}>Design a poster free</Link>
          <a href="#posters" className="flex items-center font-medium" style={{ gap: u(0.6) }}><Play style={{ width: u(1.3), height: u(1.3) }} />Browse all posters</a>
        </div>
      </div>

      {/* Controls */}
      <div className="relative z-20 mx-auto flex flex-wrap items-center justify-center" style={{ ...up(on, 4), marginTop: u(4), gap: u(1.2), fontSize: u(1.25) }}>
        <div className="flex rounded-full bg-white p-1 shadow-sm">{FORMATS.map((f) => <button key={f.id} onClick={() => setFmt(f.id)} className="rounded-full font-medium transition" style={{ padding: `${u(0.7)} ${u(1.3)}`, background: fmt === f.id ? "#0B0B0F" : "transparent", color: fmt === f.id ? "#fff" : "#0B0B0F" }}>{f.n}</button>)}</div>
        <div className="flex items-center rounded-full bg-white shadow-sm" style={{ padding: `${u(0.6)} ${u(1)}`, gap: u(0.8) }}>
          {PALETTES.map((p, i) => {
            const c = p.c ?? { primary: "conic-gradient(#e0912f,#d4622a,#1f8a70,#a3123a,#e0912f)", secondary: "", accent: "" };
            return <button key={p.n} title={p.n} aria-label={`${p.n} colours`} onClick={() => setPal(i)} className="rounded-full transition" style={{ width: u(2.4), height: u(2.4), background: p.c ? `linear-gradient(135deg, ${c.primary} 50%, ${c.accent} 50%)` : c.primary, boxShadow: pal === i ? `0 0 0 2px #fff, 0 0 0 4px #0B0B0F` : "inset 0 0 0 1px rgba(0,0,0,.1)" }} />;
          })}
          <span className="text-black/55" style={{ marginLeft: u(0.4) }}>{PALETTES[pal].n} colours</span>
        </div>
      </div>

      {/* Fanned deck */}
      <div className="relative z-10 mx-auto" style={{ ...up(on, 5), height: u(52), marginTop: u(3), maxWidth: u(130) }} onMouseLeave={() => setHover(null)}>
        {DECK.map((d, i) => {
          const k = i - active;
          const isA = k === 0, isH = hover === i;
          const angle = k * 9 + mx * 3;
          const poster = { ...d.poster, format: fmt, data: { ...d.poster.data, ...(PALETTES[pal].c ? { colors: PALETTES[pal].c! } : {}) } };
          return (
            <button key={d.site.slug} onClick={() => setActive(i)} onMouseEnter={() => setHover(i)} aria-label={`${d.site.name} poster`} className="absolute bottom-0 left-1/2"
              style={{
                width: fmt === "9:16" ? u(19) : fmt === "1:1" ? u(26) : u(24), marginLeft: fmt === "9:16" ? u(-9.5) : fmt === "1:1" ? u(-13) : u(-12),
                transformOrigin: "50% 260%",
                transform: `rotate(${angle}deg) translateY(calc(var(--u) * ${isA ? -4 : isH ? -3 : 0})) scale(${isA ? 1.1 : 1})`,
                zIndex: isA ? 50 : isH ? 40 : 30 - Math.abs(k),
                transition: "transform .8s cubic-bezier(.2,.7,.2,1), width .5s, margin .5s",
                filter: isA || isH ? "none" : "saturate(.9)",
              }}>
              <div className="rounded-[12px] bg-white p-1 shadow-[0_30px_60px_-30px_rgba(0,0,0,.55)]"><WorkPosterCard site={d.site} poster={poster} /></div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
