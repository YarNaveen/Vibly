"use client";
import Link from "next/link";
import { VibMark } from "@/components/brand";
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

/** The dark logo tab hanging from the top edge. Navigation lives in the menu at the top right. */
export function LogoNotch({ className = "", style, home = true }: { className?: string; style?: CSSProperties; home?: boolean }) {
  const top = (e: React.MouseEvent) => { if (home) { e.preventDefault(); window.scrollTo({ top: 0, behavior: "smooth" }); } };
  return (
    <Notch edge="top" className={className} style={style}>
      <div className="flex h-[54px] items-center px-3 text-white" style={{ fontFamily: "var(--l-sans)" }}>
        <Link href="/" aria-label="Vibly home" onClick={top} className="group flex items-center gap-2 rounded-full px-2 py-1.5">
          <VibMark size={34} className="shrink-0 drop-shadow-[0_6px_14px_rgba(255,61,127,.45)] transition-transform duration-500 group-hover:rotate-[-8deg] group-hover:scale-110" />
          <span className="text-[17px] font-semibold tracking-[-.02em]">vibly</span>
        </Link>
      </div>
    </Notch>
  );
}
