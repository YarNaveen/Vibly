"use client";
import { pub } from "@/lib/base-path";
import { useEffect, useRef } from "react";
import { createFaceCanvas, drawFace, type Expression } from "./face";

/**
 * Mitra, built from the agent picture (public/agent/*). The picture is split into layers (body, left
 * hand, right hand) that sit at different depths inside a CSS 3D scene, so the robot turns, tilts
 * and floats with real parallax. A live face is drawn on the visor every frame: it blinks, follows
 * the pointer, talks and changes expression. A holographic sheen slides across the body as it turns.
 */
export type RobotProps = {
  expression?: Expression;
  talking?: boolean;
  wave?: boolean;
  moving?: boolean;
  /** Eyes and head follow the mouse pointer (idle); otherwise the robot sways gently. */
  follow?: boolean;
  className?: string;
  style?: React.CSSProperties;
};

// Layout of the picture (340 × 340 px source).
const SRC = 340;
const pct = (v: number) => `${(v / SRC) * 100}%`;
const VISOR = { x: 88, y: 97, w: 162, h: 87 };
const BULB = { x: 170, y: 22 };
const PIVOT_L = "33% 69%", PIVOT_R = "67% 69%";

const BULB_COLOR: Record<Expression, string> = {
  neutral: "#9fe8ff", happy: "#ff9fd6", wow: "#ffe27a", sad: "#8fb6ff", thinking: "#c3a8ff", love: "#ff7fbf", wink: "#ff9fd6",
};

type V = { x: number; y: number; r: number };
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const mix = (a: V, b: V, k: number): V => ({ x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k), r: lerp(a.r, b.r, k) });

export default function RobotSprite({ expression = "neutral", talking = false, wave = false, moving = false, follow = true, className, style }: RobotProps) {
  const root = useRef<HTMLDivElement>(null);
  const rig = useRef<HTMLDivElement>(null);
  const sheen = useRef<HTMLDivElement>(null);
  const face = useRef<HTMLCanvasElement>(null);
  const bulb = useRef<HTMLSpanElement>(null);
  const handL = useRef<HTMLImageElement>(null);
  const handR = useRef<HTMLImageElement>(null);
  const props = useRef({ expression, talking, wave, moving, follow });

  useEffect(() => {
    props.current = { expression, talking, wave, moving, follow };
  }, [expression, talking, wave, moving, follow]);

  useEffect(() => {
    const canvas = face.current!;
    const off = createFaceCanvas();
    canvas.width = off.width;
    canvas.height = off.height;
    const ctx = canvas.getContext("2d")!;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const pointer = { x: 0, y: 0, seen: false };
    const onMove = (e: PointerEvent) => {
      const r = root.current?.getBoundingClientRect();
      if (!r) return;
      pointer.x = Math.max(-1, Math.min(1, (e.clientX - (r.left + r.width / 2)) / 520));
      pointer.y = Math.max(-1, Math.min(1, (e.clientY - (r.top + r.height * 0.4)) / 420));
      pointer.seen = true;
    };
    window.addEventListener("pointermove", onMove, { passive: true });

    const cur = { rx: 0, ry: 0, rz: 0, y: 0, s: 1, lx: 0, ly: 0 };
    let hl: V = { x: 0, y: 0, r: 0 }, hr: V = { x: 0, y: 0, r: 0 };
    let open = 1, nextBlink = performance.now() + 2500, blinkUntil = 0;
    let look = { x: 0, y: 0 }, nextLook = 0;
    let raf = 0, faceTick = false;
    const t0 = performance.now();

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const p = props.current;
      const t = (now - t0) / 1000;
      const ex = p.expression;
      const k = reduce ? 1 : 0.12;

      // Head / body pose
      let ry = 0, rx = 0, rz = 0, y = reduce ? 0 : Math.sin(t * 1.7) * 5, s = 1;
      if (p.follow && pointer.seen && !p.moving) { ry = pointer.x * 16; rx = -pointer.y * 10; }
      else if (!reduce) { ry = Math.sin(t * 0.55) * 9; rx = Math.sin(t * 0.8) * 3; }
      if (p.moving) { rx += 8; rz += Math.sin(t * 6) * 3; y += Math.sin(t * 9) * 3; }
      if (ex === "sad") { rz -= 7; rx += 6; y += 6; }
      if (ex === "thinking") { rz += 6; ry -= 8; rx -= 4; }
      if (ex === "wow") { s = 1.05; y -= 6 + Math.abs(Math.sin(t * 7)) * 5; }
      if (ex === "happy" || ex === "love" || ex === "wink") y -= Math.max(0, Math.sin(t * 5)) * 7;
      cur.rx = lerp(cur.rx, rx, k); cur.ry = lerp(cur.ry, ry, k); cur.rz = lerp(cur.rz, rz, k);
      cur.y = lerp(cur.y, y, reduce ? 1 : 0.2); cur.s = lerp(cur.s, s, k);
      rig.current!.style.transform = `translateY(${cur.y.toFixed(2)}px) rotateX(${cur.rx.toFixed(2)}deg) rotateY(${cur.ry.toFixed(2)}deg) rotateZ(${cur.rz.toFixed(2)}deg) scale(${cur.s.toFixed(3)})`;
      sheen.current!.style.backgroundPosition = `${(50 - cur.ry * 3.2).toFixed(1)}% ${(50 + cur.rx * 2).toFixed(1)}%`;

      // Hands (offsets in px of the 280 px robot box, rotation in degrees)
      const bob = reduce ? 0 : Math.sin(t * 2.1) * 4;
      let L: V = { x: 0, y: bob, r: Math.sin(t * 1.3) * 4 }, R: V = { x: 0, y: -bob, r: -Math.sin(t * 1.3) * 4 };
      if (ex === "wow") { L = { x: -6, y: -22, r: 24 }; R = { x: 6, y: -22, r: -24 }; }
      else if (ex === "sad") { L = { x: 6, y: 14, r: -18 }; R = { x: -6, y: 14, r: 18 }; }
      else if (ex === "thinking") { R = { x: -50, y: -30, r: -28 }; L = { x: 4, y: 6 + bob, r: -8 }; }
      else if (ex === "happy" || ex === "love") { L = { x: 0, y: -8 + Math.sin(t * 8) * 5, r: 14 + Math.sin(t * 8) * 10 }; R = { x: 0, y: -8 - Math.sin(t * 8) * 5, r: -14 - Math.sin(t * 8) * 10 }; }
      if (p.talking && ex !== "thinking") { L = { x: L.x, y: L.y - 4 + Math.sin(t * 5) * 5, r: L.r + Math.sin(t * 4) * 9 }; R = { x: R.x, y: R.y - 4 + Math.sin(t * 5 + 1.6) * 5, r: R.r - Math.sin(t * 4 + 1) * 9 }; }
      if (p.moving) { L = { x: 6, y: 8, r: -14 }; R = { x: -6, y: 8, r: 14 }; }
      if (p.wave) R = { x: 4, y: -46, r: -36 + Math.sin(t * 11) * 26 };
      hl = mix(hl, L, reduce ? 1 : 0.16); hr = mix(hr, R, reduce ? 1 : 0.16);
      handL.current!.style.transform = `translate3d(${hl.x.toFixed(2)}px, ${hl.y.toFixed(2)}px, 34px) rotate(${hl.r.toFixed(2)}deg)`;
      handR.current!.style.transform = `translate3d(${hr.x.toFixed(2)}px, ${hr.y.toFixed(2)}px, 34px) rotate(${hr.r.toFixed(2)}deg)`;

      // Blink
      if (now > nextBlink) { blinkUntil = now + 140; nextBlink = now + 2400 + Math.random() * 2800; }
      open = lerp(open, now < blinkUntil ? 0 : 1, 0.45);
      // Eyes look at the pointer, or glance around
      if (p.follow && pointer.seen) look = { x: pointer.x, y: pointer.y };
      else if (now > nextLook) { look = { x: (Math.random() - 0.5) * 1.4, y: (Math.random() - 0.5) * 0.8 }; nextLook = now + 1200 + Math.random() * 2200; }
      cur.lx = lerp(cur.lx, look.x, 0.15); cur.ly = lerp(cur.ly, look.y, 0.15);
      const talk = p.talking ? (Math.sin(t * 15) * 0.5 + 0.5) * (0.55 + Math.sin(t * 4.3) * 0.35) : 0;
      // The face canvas is the costly part: 30 fps is plenty for blinks and expressions.
      if ((faceTick = !faceTick)) drawFace(ctx, { expression: ex, open, lookX: cur.lx, lookY: cur.ly, talk, t });

      const c = BULB_COLOR[ex];
      bulb.current!.style.background = `radial-gradient(circle, ${c} 0%, ${c}88 35%, transparent 70%)`;
      bulb.current!.style.opacity = (0.55 + Math.sin(t * 3) * 0.25 + (p.talking ? 0.2 : 0)).toFixed(2);
    };
    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
    };
  }, []);

  const layer = "pointer-events-none absolute inset-0 size-full select-none";
  return (
    <div ref={root} className={className} style={{ perspective: 760, ...style }}>
      <div ref={rig} className="absolute inset-0" style={{ transformStyle: "preserve-3d", willChange: "transform" }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={pub("/agent/bot-body.png")} alt="" draggable={false} className={layer} style={{ filter: "drop-shadow(0 10px 18px rgba(122,111,208,.28))" }} />
        {/* holographic sheen that slides across the body as it turns */}
        <div ref={sheen} className={layer} style={{
          backgroundImage: "linear-gradient(115deg, transparent 28%, rgba(255,255,255,.55) 42%, rgba(255,186,236,.38) 48%, rgba(166,214,255,.38) 54%, transparent 66%)",
          backgroundSize: "260% 260%", mixBlendMode: "soft-light",
          WebkitMaskImage: `url(${pub("/agent/bot-body.png")})`, maskImage: `url(${pub("/agent/bot-body.png")})`, WebkitMaskSize: "100% 100%", maskSize: "100% 100%",
        }} />
        <canvas ref={face} className="pointer-events-none absolute" style={{ left: pct(VISOR.x), top: pct(VISOR.y), width: pct(VISOR.w), height: pct(VISOR.h), transform: "translateZ(10px)" }} />
        <span ref={bulb} className="pointer-events-none absolute rounded-full" style={{ left: pct(BULB.x - 22), top: pct(BULB.y - 22), width: pct(44), height: pct(44), transform: "translateZ(4px)", mixBlendMode: "screen" }} />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img ref={handL} src={pub("/agent/bot-hand-l.png")} alt="" draggable={false} className={layer} style={{ transformOrigin: PIVOT_L, filter: "drop-shadow(0 8px 10px rgba(122,111,208,.25))" }} />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img ref={handR} src={pub("/agent/bot-hand-r.png")} alt="" draggable={false} className={layer} style={{ transformOrigin: PIVOT_R, filter: "drop-shadow(0 8px 10px rgba(122,111,208,.25))" }} />
      </div>
    </div>
  );
}
