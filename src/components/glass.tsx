"use client";
import { pub } from "@/lib/base-path";
import Link from "next/link";
import { type ReactNode } from "react";
import { ArrowUpRight } from "lucide-react";
import { cx } from "./ui";

/* --------------------------------- Mascot --------------------------------- */

/** NFC Marketing Mitra's assistant: a friendly iridescent robot. */
export function Mascot({ size = 120, className, still }: { size?: number; className?: string; still?: boolean }) {
  // Mitra's picture (the same robot as the 3D agent), used as a small avatar.
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={pub("/agent/bot.png")} alt="" aria-hidden width={size} height={size} draggable={false} className={cx("select-none object-contain drop-shadow-[0_8px_14px_rgba(122,111,208,.25)]", !still && "mascot-bob", className)} style={{ width: size, height: size }} />;
}

/* ------------------------------ Gradient card ----------------------------- */

export type Tone = "ocean" | "violet" | "rose" | "sky" | "indigo";

export function GradientCard({ tone, title, subtitle, href, className, children, deco, tour }: {
  tone: Tone; title: string; subtitle?: string; href?: string; className?: string; children?: ReactNode; deco?: "wave" | "bars" | "arc" | "ticks"; tour?: string;
}) {
  return (
    <div data-tour={tour} className={cx("g-card p-5", `g-${tone}`, className)}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[17px] font-normal leading-tight">{title}</p>
          {subtitle && <p className="mt-0.5 truncate text-[12.5px] text-white/75">{subtitle}</p>}
        </div>
        {href && <Link href={href} className="g-btn grid size-10 shrink-0 place-items-center rounded-2xl transition" aria-label={`Open ${title}`}><ArrowUpRight className="size-4" /></Link>}
      </div>
      {children}
      {deco && <Deco kind={deco} />}
    </div>
  );
}

function Deco({ kind }: { kind: "wave" | "bars" | "arc" | "ticks" }) {
  if (kind === "wave") return (
    <svg viewBox="0 0 300 60" className="pointer-events-none absolute inset-x-4 bottom-5 h-12 w-[calc(100%-2rem)] opacity-90" preserveAspectRatio="none">
      <path d="M0 40 C 60 70, 110 0, 170 28 S 260 50, 300 22" stroke="#fff" strokeWidth="2" fill="none" />
      <path d="M0 30 C 70 0, 120 60, 180 34 S 250 10, 300 40" stroke="#fff" strokeOpacity=".55" strokeWidth="1.5" fill="none" />
    </svg>
  );
  if (kind === "arc") return (
    <svg viewBox="0 0 120 70" className="pointer-events-none absolute bottom-3 right-5 h-24 w-36"><path d="M8 66 A52 52 0 0 1 112 66" stroke="#7fd0ff" strokeWidth="3" fill="none" strokeLinecap="round" /></svg>
  );
  if (kind === "bars") return (
    <div className="pointer-events-none absolute bottom-5 right-6 flex items-end gap-2.5">
      {[60, 44, 52, 36, 24, 40, 34].map((h, i) => <span key={i} className="w-1.5 rounded-full bg-white/85" style={{ height: h }} />)}
    </div>
  );
  return (
    <div className="pointer-events-none absolute inset-x-5 bottom-5 flex items-end justify-between">
      {Array.from({ length: 30 }).map((_, i) => <span key={i} className="w-[2px] rounded-full bg-white/70" style={{ height: 8 + ((i * 37) % 26) }} />)}
    </div>
  );
}

/** Big light number with a small caption, as used on the gradient cards. */
export function BigStat({ value, label, className }: { value: ReactNode; label?: string; className?: string }) {
  return (
    <p className={cx("flex items-baseline gap-3", className)}>
      <span className="font-light-display text-[46px] leading-none">{value}</span>
      {label && <span className="text-[14px] text-white/85">{label}</span>}
    </p>
  );
}

/** Glass row inside a gradient card: number, label, sub-label and a progress bar. */
export function GlassRow({ n, label, sub, pct, color }: { n: number; label: string; sub: string; pct: number; color: string }) {
  return (
    <div className="g-row flex items-center gap-3 rounded-2xl px-3.5 py-2.5 [@media(max-height:760px)]:py-1.5">
      <span className="h-7 w-[3px] rounded-full" style={{ background: color }} />
      <span className="font-light-display w-8 text-[24px] leading-none">{n}</span>
      <span className="min-w-0 flex-1"><span className="block text-[13.5px] leading-tight">{label}</span><span className="block truncate text-[11px] text-white/70 [@media(max-height:680px)]:hidden">{sub}</span></span>
      <span className="h-1 w-16 overflow-hidden rounded-full bg-white/25"><span className="block h-full rounded-full" style={{ width: `${Math.max(4, Math.min(100, pct))}%`, background: color }} /></span>
    </div>
  );
}

/** Small white "document" card used as floating decoration. */
export function PaperCard({ title, lines, label, rotate = 0, delay = 0, className }: { title: string; label: string; lines?: number; rotate?: number; delay?: number; className?: string }) {
  return (
    <div className={cx("paper glass w-[150px] rounded-2xl p-3", className)} style={{ ["--r" as string]: `${rotate}deg`, ["--d" as string]: `${delay}s` }}>
      <p className="text-[13px]">{label}</p>
      <div className="mt-2 rounded-xl bg-white p-2.5 shadow-sm dark:bg-white/10">
        <p className="text-[10.5px] font-medium">{title}</p>
        {Array.from({ length: lines ?? 3 }).map((_, i) => <span key={i} className="mt-1.5 block h-[3px] rounded-full bg-[#dfe4f2] dark:bg-white/15" style={{ width: `${90 - i * 12}%` }} />)}
      </div>
    </div>
  );
}

/** Square icon tile + label/value pair, used in the assistant hero. */
export function InfoTile({ icon, label, value }: { icon: ReactNode; label: string; value: string }) {
  return (
    <div className="flex items-center gap-3">
      <span className="glass grid size-11 shrink-0 place-items-center rounded-2xl text-ink/80">{icon}</span>
      <span className="min-w-0"><span className="block text-[11.5px] text-muted">{label}</span><span className="line-clamp-2 block text-[14.5px] leading-snug [overflow-wrap:anywhere]">{value}</span></span>
    </div>
  );
}

/** Numbered section title used inside the creation tools. */
export function StepTitle({ n, title, hint, right }: { n: number | string; title: string; hint?: string; right?: ReactNode }) {
  return (
    <div className="mb-3 flex items-start gap-2.5">
      <span className="grid size-7 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-[#5b8def] to-[#8e6fee] text-[12.5px] text-white shadow-[0_6px_14px_-6px_rgba(91,141,239,.8)]">{n}</span>
      <span className="min-w-0 flex-1"><span className="block text-[15px] leading-tight">{title}</span>{hint && <span className="block text-[12px] text-muted">{hint}</span>}</span>
      {right}
    </div>
  );
}

/** Clickable idea / template chip with an emoji. */
export function IdeaChip({ emoji, label, onClick, active }: { emoji?: string; label: string; onClick: () => void; active?: boolean }) {
  return (
    <button onClick={onClick} className={cx("flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[12.5px] transition", active ? "border-[#5b8def] bg-[#eef3ff] text-[#3d63c9]" : "border-[#e4e7f1] bg-white text-[#525a70] hover:-translate-y-0.5 hover:border-[#b9cbf7] hover:text-[#1c2230] dark:border-white/10 dark:bg-white/5 dark:text-white/80")}>
      {emoji && <span>{emoji}</span>}{label}
    </button>
  );
}
