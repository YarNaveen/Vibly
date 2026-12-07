"use client";
import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { ArrowUpRight, Clapperboard, Film, Megaphone, Pause, Play, Smartphone } from "lucide-react";
import { BASE_PATH } from "@/lib/base-path";

const SRC = `${BASE_PATH}/videos/hero-11289.mp4`;
const FRAME = "#0b0b0f"; // same as the slider background, so the notches read as cut-outs
const R = 18; // radius of the concave corners where a notch meets the frame edge

/** Concave corner piece: a square of frame colour with a quarter circle bitten out of it. */
function Ear({ at, style }: { at: string; style: CSSProperties }) {
  return <span aria-hidden className="pointer-events-none absolute" style={{ width: R, height: R, background: `radial-gradient(circle at ${at}, transparent ${R - 0.5}px, ${FRAME} ${R}px)`, ...style }} />;
}

/** A tab cut into the video card's edge, with smooth inverted corners on both sides. */
function Notch({ edge, className = "", children, onMouseEnter, onMouseLeave }: { edge: "top" | "bottom" | "bottom-left" | "bottom-right"; className?: string; children: ReactNode; onMouseEnter?: () => void; onMouseLeave?: () => void }) {
  const top = edge === "top";
  const round = top ? "rounded-b-[22px]" : edge === "bottom-left" ? "rounded-tr-[22px]" : edge === "bottom-right" ? "rounded-tl-[22px]" : "rounded-t-[22px]";
  const y = top ? { top: 0 } : { bottom: 0 };
  // Each ear is filled in the corner that touches both the notch and the card edge; the bite is centred on the opposite corner.
  const ears: [string, CSSProperties][] =
    edge === "top" ? [["0 100%", { top: 0, left: -R }], ["100% 100%", { top: 0, right: -R }]]
    : edge === "bottom" ? [["0 0", { bottom: 0, left: -R }], ["100% 0", { bottom: 0, right: -R }]]
    : edge === "bottom-left" ? [["100% 0", { bottom: 0, right: -R }], ["100% 0", { bottom: "100%", left: 0 }]]
    : [["0 0", { bottom: 0, left: -R }], ["0 0", { bottom: "100%", right: 0 }]];
  return (
    <div onMouseEnter={onMouseEnter} onMouseLeave={onMouseLeave} className={`absolute z-10 ${round} ${className}`} style={{ background: FRAME, ...y }}>
      {ears.map(([at, st], i) => <Ear key={i} at={at} style={st} />)}
      {children}
    </div>
  );
}

const TABS = [
  { icon: Film, label: "Reels" },
  { icon: Smartphone, label: "Shorts" },
  { icon: Clapperboard, label: "Stories" },
  { icon: Megaphone, label: "Ads" },
];
const NAV: [string, string][] = [["#services", "Services"], ["#work", "Our work"], ["#posters", "Posters"], ["#reels", "Videos"], ["#pricing", "Pricing"]];

/** Framed full-bleed video with notched tabs: logo on top (expands into the menu on hover), formats below, one line of copy bottom-left. */
export function VideoSlide({ active }: { active: boolean }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(true);
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState(0);

  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    if (active && playing) v.play().catch(() => {});
    else v.pause();
  }, [active, playing]);

  return (
    <div className="relative size-full p-2.5 sm:p-3" style={{ background: FRAME, fontFamily: "var(--l-sans)" }}>
      <div className="relative size-full overflow-hidden rounded-[26px] bg-black">
        <video ref={ref} src={SRC} muted loop playsInline autoPlay preload="auto" className="absolute inset-0 size-full scale-[1.02] object-cover" />
        {/* soft grade: keeps the colours rich and the corners calm */}
        <div className="pointer-events-none absolute inset-0" style={{ background: "radial-gradient(120% 90% at 50% 40%, transparent 55%, rgba(0,0,0,.35)), linear-gradient(0deg, rgba(0,0,0,.28), transparent 30%)" }} />
        <div className="pointer-events-none absolute inset-0 opacity-[.07] mix-blend-overlay" style={{ backgroundImage: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='120' height='120'%3E%3Cfilter id='n'%3E%3CfeTurbulence baseFrequency='.9' numOctaves='2'/%3E%3C/filter%3E%3Crect width='120' height='120' filter='url(%23n)'/%3E%3C/svg%3E\")" }} />

        {/* Top-centre logo tab: expands into the Vibly menu on hover/focus */}
        <Notch edge="top" className="left-1/2 -translate-x-1/2" onMouseEnter={() => setOpen(true)} onMouseLeave={() => setOpen(false)}>
          <div className="flex h-[54px] items-center px-3 text-white" onFocus={() => setOpen(true)} onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node)) setOpen(false); }}>
            <Link href="/" aria-label="Vibly home" className="flex items-center gap-2 rounded-full px-2 py-1.5">
              <span className="grid size-8 place-items-center rounded-[10px] text-[15px] font-bold text-white shadow-[0_6px_18px_-6px_rgba(236,72,153,.8)]" style={{ background: "linear-gradient(135deg,#f97316,#ec4899 55%,#8b5cf6)" }}>v</span>
              <span className="text-[17px] font-semibold tracking-[-.02em]">vibly</span>
            </Link>
            <nav className="grid overflow-hidden transition-[grid-template-columns,opacity] duration-500" style={{ gridTemplateColumns: open ? "1fr" : "0fr", opacity: open ? 1 : 0, transitionTimingFunction: "cubic-bezier(.77,0,.18,1)" }}>
              <div className="flex min-w-0 items-center gap-0.5 overflow-hidden whitespace-nowrap pl-2">
                <span className="mx-1.5 h-5 w-px bg-white/15" />
                {NAV.map(([h, l]) => <a key={h} href={h} tabIndex={open ? 0 : -1} className="rounded-full px-3 py-1.5 text-[13.5px] text-white/70 transition hover:bg-white/10 hover:text-white">{l}</a>)}
                <Link href="/signup" tabIndex={open ? 0 : -1} className="ml-1.5 rounded-full bg-white px-4 py-1.5 text-[13px] font-medium text-black transition hover:bg-white/85">Start free</Link>
              </div>
            </nav>
          </div>
        </Notch>

        {/* Bottom-left: the single line of copy */}
        <Notch edge="bottom-left" className="left-0">
          <Link href="/signup" className="group flex items-center gap-3 py-3.5 pl-4 pr-6 text-white sm:pl-5 sm:pr-7">
            <ArrowUpRight className="size-7 shrink-0 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            <span className="whitespace-nowrap text-[clamp(20px,2.4vw,30px)] font-medium leading-none tracking-[-.03em]">Make my video</span>
          </Link>
        </Notch>

        {/* Bottom-centre: four format tabs */}
        <Notch edge="bottom" className="left-1/2 hidden -translate-x-1/2 md:block">
          <div className="flex h-[54px] items-center gap-1 px-2.5">
            {TABS.map(({ icon: I, label }, i) => (
              <button key={label} onClick={() => setTab(i)} aria-pressed={tab === i} className={`flex items-center gap-2 rounded-full px-3.5 py-2 text-[13.5px] font-medium transition ${tab === i ? "bg-white/12 text-white" : "text-white/55 hover:text-white"}`}>
                <I className="size-4" />{label}
              </button>
            ))}
          </div>
        </Notch>

        {/* Bottom-right: play / pause */}
        <Notch edge="bottom-right" className="right-0">
          <div className="p-2.5">
            <button onClick={() => setPlaying((p) => !p)} aria-label={playing ? "Pause video" : "Play video"} className="grid size-[46px] place-items-center rounded-[16px] bg-white/[.08] text-white transition hover:bg-white/15">
              {playing ? <Pause className="size-5" /> : <Play className="size-5" />}
            </button>
          </div>
        </Notch>
      </div>
    </div>
  );
}
