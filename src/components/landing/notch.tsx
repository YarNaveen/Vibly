"use client";
import Link from "next/link";
import { BASE_PATH } from "@/lib/base-path";
import { useState } from "react";
import type { CSSProperties, ReactNode } from "react";

export const FRAME = "#0b0b0f"; // the frame colour; notches use it so they read as cut-outs of the card
const R = 18; // radius of the concave corners where a notch meets the card edge

/** Concave corner piece: a square of frame colour with a quarter circle bitten out of it. */
function Ear({ at, style }: { at: string; style: CSSProperties }) {
  return <span aria-hidden className="pointer-events-none absolute" style={{ width: R, height: R, background: `radial-gradient(circle at ${at}, transparent ${R - 0.5}px, ${FRAME} ${R}px)`, ...style }} />;
}

type Edge = "top" | "bottom" | "bottom-left" | "bottom-right";

/** A tab cut into the card's edge, with smooth inverted corners on both sides. */
export function Notch({ edge, className = "", style, children, ...rest }: { edge: Edge; className?: string; style?: CSSProperties; children: ReactNode } & React.HTMLAttributes<HTMLDivElement>) {
  const round = edge === "top" ? "rounded-b-[22px]" : edge === "bottom-left" ? "rounded-tr-[22px]" : edge === "bottom-right" ? "rounded-tl-[22px]" : "rounded-t-[22px]";
  const y = edge === "top" ? { top: 0 } : { bottom: 0 };
  // Each ear is filled in the corner touching both the notch and the card edge; the bite is centred on the opposite corner.
  const ears: [string, CSSProperties][] =
    edge === "top" ? [["0 100%", { top: 0, left: -R }], ["100% 100%", { top: 0, right: -R }]]
    : edge === "bottom" ? [["0 0", { bottom: 0, left: -R }], ["100% 0", { bottom: 0, right: -R }]]
    : edge === "bottom-left" ? [["100% 0", { bottom: 0, right: -R }], ["100% 0", { bottom: "100%", left: 0 }]]
    : [["0 0", { bottom: 0, left: -R }], ["0 0", { bottom: "100%", right: 0 }]];
  return (
    <div {...rest} className={`absolute z-20 ${round} ${className}`} style={{ background: FRAME, ...y, ...style }}>
      {ears.map(([at, st], i) => <Ear key={i} at={at} style={st} />)}
      {children}
    </div>
  );
}

export const NAV: [string, string][] = [["#videos", "AI videos"], ["#websites", "Websites"], ["#work", "Our work"], ["#posters", "Showcase"], ["#how", "How it works"]];

/** The dark logo tab hanging from the top edge; hover, focus or tap expands it into the Vibly menu. */
export function LogoNotch({ className = "", style, home = true }: { className?: string; style?: CSSProperties; home?: boolean }) {
  const [open, setOpen] = useState(false);
  const EASE = "cubic-bezier(.77,0,.18,1)";
  return (
    <Notch edge="top" className={className} style={style} onMouseEnter={() => setOpen(true)} onMouseLeave={() => setOpen(false)}
      onFocus={() => setOpen(true)} onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node)) setOpen(false); }}>
      <div className="flex h-[54px] items-center px-3 text-white" style={{ fontFamily: "var(--l-sans)" }}>
        <Link href="/" aria-label="Vibly home" aria-expanded={open} onClick={(e) => { if (!open) { e.preventDefault(); setOpen(true); } }} className="flex items-center gap-2 rounded-full px-2 py-1.5">
          <span className="grid size-8 place-items-center rounded-[10px] text-[15px] font-bold text-white shadow-[0_6px_18px_-6px_rgba(236,72,153,.8)]" style={{ background: "linear-gradient(135deg,#f97316,#ec4899 55%,#8b5cf6)" }}>v</span>
          <span className="text-[17px] font-semibold tracking-[-.02em]">vibly</span>
        </Link>
        <nav className="grid overflow-hidden transition-[grid-template-columns,opacity] duration-500" style={{ gridTemplateColumns: open ? "1fr" : "0fr", opacity: open ? 1 : 0, transitionTimingFunction: EASE }}>
          <div className="flex min-w-0 items-center gap-0.5 overflow-hidden whitespace-nowrap pl-2">
            <span className="mx-1.5 h-5 w-px bg-white/15" />
            {NAV.map(([h, l]) => <a key={h} href={home ? h : `${BASE_PATH}/${h}`} tabIndex={open ? 0 : -1} onClick={() => setOpen(false)} className="hidden rounded-full px-3 py-1.5 text-[13.5px] text-white/70 transition hover:bg-white/10 hover:text-white md:inline-block">{l}</a>)}
            <Link href="/contact" tabIndex={open ? 0 : -1} className="rounded-full px-3 py-1.5 text-[13.5px] text-white/70 transition hover:bg-white/10 hover:text-white">Contact</Link>
            <Link href="/login" tabIndex={open ? 0 : -1} className="rounded-full px-3 py-1.5 text-[13.5px] text-white/70 transition hover:bg-white/10 hover:text-white">Sign in</Link>
            <Link href="/signup" tabIndex={open ? 0 : -1} className="ml-1.5 rounded-full bg-white px-4 py-1.5 text-[13px] font-medium text-black transition hover:bg-white/85">Start free</Link>
          </div>
        </nav>
      </div>
    </Notch>
  );
}
