"use client";
import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { ArrowUpRight, Check, MoveHorizontal } from "lucide-react";
import { Marquee, useInView, useProgress } from "@/components/work/kit";
import { WORK, px } from "@/content/work";
import { BlurIn, INK, Label, LoopVideo, PAPER, useStickyProgress, vid } from "./editorial";

const F = "var(--l-sans)";
const EASE = "cubic-bezier(.2,.75,.2,1)";
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));

/* ------------------------------------------------------------------ */
/* How it works: pinned horizontal scroll through four steps           */
/* ------------------------------------------------------------------ */
type Step = { n: string; title: string; text: string; chat: [boolean, string][]; media: { img?: string; video?: string }; tint: string };
const STEPS: Step[] = [
  { n: "01", title: "Tell us about your business.", text: "Type or speak in your language. Share a few photos from your phone.", tint: "#e9dfcf",
    chat: [[false, "Hi! What's your business called?"], [true, "Saffron Table, a restaurant in Hyderabad"], [true, "📷 4 photos"]], media: { img: px(WORK[4].photos[0], 1200) } },
  { n: "02", title: "Vibly designs everything.", text: "Your website, posters in every size, video reels and captions, all in one style.", tint: "#dfe3d6",
    chat: [[false, "Making your website…"], [false, "6 posters · 2 reels ready"], [true, "Wow, that was fast"]], media: { video: vid("ai/beauty") } },
  { n: "03", title: "Approve with one tap.", text: "Prices, phone numbers and offers come only from what you confirm. Ask for changes in plain words.", tint: "#e6d9dc",
    chat: [[true, "Make the price ₹620"], [false, "Done. Updated on every poster ✓"], [true, "Perfect, approve"]], media: { img: px(WORK[5].photos[1], 1200) } },
  { n: "04", title: "Publish everywhere.", text: "Instagram, Facebook, WhatsApp and Google, on a calendar that keeps you posting.", tint: "#d8dfe6",
    chat: [[false, "Scheduled: Fri 7 pm, Instagram + Facebook"], [false, "WhatsApp status: Sat 10 am"], [true, "🙌"]], media: { video: vid("ai/diwali") } },
];

function StepPanel({ s, local }: { s: Step; local: number }) {
  // local: -1 (still to come) … 0 (centred) … 1 (gone past)
  const show = clamp(1 - Math.abs(local) * 1.4);
  return (
    <article className="relative grid h-[min(calc(100svh-210px),600px)] w-[min(86cqw,1080px)] shrink-0 grid-rows-[auto_1fr] overflow-hidden rounded-[26px] md:grid-cols-[1.05fr_1fr] md:grid-rows-1" style={{ background: s.tint, color: INK }}>
      <div className="flex flex-col justify-between p-6 sm:p-10">
        <div>
          <span className="block text-[clamp(56px,10vw,150px)] font-medium leading-[.8] tracking-[-.06em] text-black/10" style={{ transform: `translateX(${local * -60}px)` }}>{s.n}</span>
          <h3 className="mt-4 max-w-[440px] text-[clamp(28px,3.3vw,50px)] font-medium leading-[.98] tracking-[-.045em]">{s.title}</h3>
          <p className="mt-4 max-w-[380px] text-[14.5px] leading-relaxed text-black/60">{s.text}</p>
        </div>
        <div className="mt-6 hidden max-w-[360px] flex-col gap-2 sm:flex">
          {s.chat.map(([me, t], i) => {
            const o = clamp((show - 0.25 - i * 0.18) * 4);
            return (
              <span key={i} className={`max-w-[85%] rounded-[16px] px-3.5 py-2 text-[13px] shadow-[0_6px_20px_-12px_rgba(0,0,0,.35)] ${me ? "self-end rounded-br-[5px] bg-[#171512] text-white" : "self-start rounded-bl-[5px] bg-white"}`}
                style={{ opacity: o, transform: `translateY(${(1 - o) * 14}px) scale(${0.94 + o * 0.06})` }}>{t}</span>
            );
          })}
        </div>
      </div>
      <div className="relative m-3 min-h-0 overflow-hidden rounded-[20px] max-md:mt-0">
        <div className="absolute inset-0" style={{ transform: `translateX(${local * 12}%) scale(1.25)` }}>
          {s.media.video ? <LoopVideo src={s.media.video} className="size-full object-cover" /> : <img src={s.media.img} alt="" className="size-full object-cover" />}
        </div>
      </div>
    </article>
  );
}

export function Process() {
  const [ref, p] = useStickyProgress<HTMLElement>();
  const n = STEPS.length;
  const at = clamp((p - 0.06) / 0.88) * (n - 1); // which step is centred (fractional)
  return (
    <section id="how" ref={ref} className="relative h-[420vh]" style={{ background: PAPER, color: INK, fontFamily: F }}>
      <div className="@container sticky top-0 flex h-[100svh] flex-col justify-center overflow-hidden">
        <div className="mx-auto mb-5 flex w-full max-w-[1320px] items-end justify-between gap-6 px-5 pt-14 sm:px-8">
          <h2 className="text-[clamp(32px,4.4vw,68px)] font-medium leading-[.92] tracking-[-.05em]"><BlurIn text="How Vibly" className="block" /><BlurIn text="works." className="block" delay={150} /></h2>
          <div className="flex items-center gap-3">
            {STEPS.map((s, i) => (
              <span key={s.n} className="relative h-[3px] w-10 overflow-hidden rounded-full bg-black/10 sm:w-16">
                <span className="absolute inset-y-0 left-0 rounded-full bg-black" style={{ width: `${clamp(at - i + 1) * 100}%` }} />
              </span>
            ))}
          </div>
        </div>
        <div className="flex gap-5 will-change-transform" style={{ paddingLeft: "max(20px, calc(50cqw - min(43cqw, 540px)))", transform: `translateX(calc(${-at} * (min(86cqw, 1080px) + 20px)))` }}>
          {STEPS.map((s, i) => <StepPanel key={s.n} s={s} local={i - at} />)}
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Before / after: drag to compare a phone photo with the Vibly poster */
/* ------------------------------------------------------------------ */
const PAIRS = [4, 5, 6, 1].map((k) => {
  const s = WORK[k];
  const it = s.items[0];
  return { key: s.slug, kind: s.kind, name: s.name, photo: px(s.photos[it.photo % s.photos.length] ?? s.photos[0], 1400), item: it.name, price: it.price ?? "", accent: s.theme.accent };
});

export function BeforeAfter() {
  const [tab, setTab] = useState(0);
  const [pos, setPos] = useState(50);
  const [drag, setDrag] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const [vref, on] = useInView<HTMLDivElement>(0.35);

  // A short sweep when the frame scrolls into view or the business changes, so the comparison explains itself.
  useEffect(() => {
    if (!on) return;
    const t0 = performance.now();
    let raf = requestAnimationFrame(function f(t) {
      const k = Math.min(1, (t - t0) / 1800);
      setPos(50 + Math.sin(k * Math.PI * 2) * 32 * (1 - k * 0.4) * (k < 1 ? 1 : 0));
      if (k < 1) raf = requestAnimationFrame(f);
    });
    return () => cancelAnimationFrame(raf);
  }, [on, tab]);

  const move = (x: number) => { const r = box.current?.getBoundingClientRect(); if (r) setPos(clamp(((x - r.left) / r.width) * 100, 2, 98)); };
  const d = PAIRS[tab];
  return (
    <section className="px-4 py-24 sm:px-8 sm:py-28" style={{ background: PAPER, color: INK, fontFamily: F }}>
      <div className="mx-auto grid max-w-[1320px] items-center gap-10 lg:grid-cols-[.8fr_1.2fr]">
        <div>
          <Label className="text-black/50">Before → after</Label>
          <h2 className="mt-4 text-[clamp(36px,4.6vw,70px)] font-medium leading-[.92] tracking-[-.05em]"><BlurIn text="Your photo." className="block" /><BlurIn text="Our poster." className="block" delay={160} /></h2>
          <p className="mt-5 max-w-[380px] text-[15px] leading-relaxed text-black/60">Snap it on your phone. Vibly colour-grades it, writes the headline, adds your price and turns it into a poster for every platform.</p>
          <div className="mt-8 flex flex-wrap gap-2">
            {PAIRS.map((q, i) => (
              <button key={q.key} onClick={() => setTab(i)} className={`rounded-full px-4 py-2 text-[13px] transition ${i === tab ? "bg-[#171512] text-white" : "bg-black/[.06] hover:bg-black/10"}`}>{q.kind}</button>
            ))}
          </div>
          <ul className="mt-8 space-y-2.5 text-[13.5px] text-black/70">
            {["Colour and light corrected", "Headline written for your offer", "Sized for feed, story and WhatsApp"].map((t) => <li key={t} className="flex items-center gap-2.5"><Check className="size-3.5" strokeWidth={2.5} />{t}</li>)}
          </ul>
        </div>

        <div ref={vref}>
          <div ref={box} className="relative aspect-[4/3] cursor-ew-resize touch-none select-none overflow-hidden rounded-[24px] bg-black"
            onPointerDown={(e) => { setDrag(true); e.currentTarget.setPointerCapture(e.pointerId); move(e.clientX); }}
            onPointerMove={(e) => { if (drag) move(e.clientX); }} onPointerUp={() => setDrag(false)} onPointerCancel={() => setDrag(false)}>
            {/* After: the finished poster */}
            <div key={`a${d.key}`} className="absolute inset-0 animate-[lp-fade_.7s_ease]">
              <img src={d.photo} alt="" className="size-full object-cover" style={{ filter: "saturate(1.25) contrast(1.08) brightness(1.02)" }} />
              <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(0,0,0,.05),rgba(0,0,0,.15)_45%,rgba(0,0,0,.78))]" />
              <div className="absolute inset-x-0 bottom-0 p-6 text-white sm:p-9">
                <span className="rounded-full px-3 py-1 text-[11px] font-semibold uppercase tracking-[.14em]" style={{ background: d.accent }}>This week only</span>
                <p className="mt-3 text-[clamp(28px,4vw,58px)] font-semibold leading-[.92] tracking-[-.045em]">{d.item}</p>
                <div className="mt-3 flex items-center justify-between gap-4">
                  <span className="text-[13px] text-white/75">{d.name}</span>
                  {d.price && <span className="rounded-full bg-white px-3.5 py-1.5 text-[14px] font-semibold text-black">{d.price}</span>}
                </div>
              </div>
            </div>
            {/* Before: the plain phone photo, revealed left of the handle */}
            <div className="absolute inset-0" style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}>
              <img src={d.photo} alt="" className="size-full object-cover" style={{ filter: "saturate(.55) contrast(.88) brightness(.9) sepia(.12)" }} />
              <span className="absolute left-4 top-4 rounded-full bg-black/55 px-3 py-1 text-[11px] uppercase tracking-[.14em] text-white backdrop-blur">Your photo</span>
            </div>
            <span className="absolute right-4 top-4 rounded-full bg-white/85 px-3 py-1 text-[11px] uppercase tracking-[.14em] text-black backdrop-blur">Vibly poster</span>
            {/* Handle */}
            <div className="pointer-events-none absolute inset-y-0 w-px bg-white shadow-[0_0_0_1px_rgba(0,0,0,.08)]" style={{ left: `${pos}%` }}>
              <span className="absolute left-1/2 top-1/2 grid size-12 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-white text-black shadow-xl"><MoveHorizontal className="size-5" /></span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Reels wall: dark, columns of vertical videos at parallax speeds      */
/* ------------------------------------------------------------------ */
// AI-generated clips (Pixabay, each labelled "AI generated"), one per kind of business.
const COLS: [string, string][][] = [
  [["ai/saree", "Saree boutique"], ["ai/cafe", "Café"], ["ai/fashion", "Fashion label"]],
  [["ai/burger", "Burger joint"], ["ai/diwali", "Festival offer"], ["ai/living-room", "Interiors"]],
  [["ai/beauty", "Beauty salon"], ["ai/coffee", "Coffee shop"], ["ai/india-woman", "Silk sarees"]],
  [["ai/jewellery", "Jewellery"], ["ai/fashion-leopards", "Resort wear"], ["ai/saree", "Saree boutique"]],
];
const SPEED = [-160, 120, -220, 90];

export function ReelsWall() {
  const [ref, p] = useProgress<HTMLElement>();
  return (
    <section ref={ref} id="videos" className="relative h-[115svh] min-h-[680px] scroll-mt-16 overflow-hidden bg-[#0b0b0f] text-white" style={{ fontFamily: F }}>
      <div className="pointer-events-none absolute inset-0 z-10 bg-[radial-gradient(ellipse_at_center,rgba(11,11,15,.82)_0%,rgba(11,11,15,.35)_45%,rgba(11,11,15,.9)_85%)]" />
      <div className="absolute inset-x-0 top-1/2 mx-auto grid max-w-[1320px] -translate-y-1/2 grid-cols-2 gap-3 px-3 sm:gap-4 md:grid-cols-4" style={{ transform: "rotate(-4deg) scale(1.08)" }}>
        {COLS.map((col, c) => (
          <div key={c} className={`flex flex-col gap-3 sm:gap-4 ${c > 1 ? "max-md:hidden" : ""}`} style={{ transform: `translateY(${(p - 0.5) * SPEED[c]}px)` }}>
            {col.map(([v, label], i) => (
              <div key={i} className="relative aspect-[9/16] overflow-hidden rounded-[18px] bg-white/5">
                <LoopVideo src={vid(v)} className="size-full object-cover" />
                <span className="absolute bottom-3 left-3 rounded-full bg-black/45 px-2.5 py-1 text-[10.5px] uppercase tracking-[.14em] backdrop-blur">{label}</span>
              </div>
            ))}
          </div>
        ))}
      </div>
      <div className="absolute inset-0 z-20 grid place-items-center px-5 text-center">
        <div>
          <Label className="text-white/60">AI video for every business</Label>
          <h2 className="mt-4 text-[clamp(42px,7vw,120px)] font-medium leading-[.88] tracking-[-.055em]" style={{ transform: `scale(${0.9 + clamp(p * 1.6) * 0.1})` }}>
            <BlurIn text="Stop the" className="block" /><BlurIn text="scroll." className="block" delay={160} />
          </h2>
          <p className="mx-auto mt-5 max-w-[360px] text-[14.5px] leading-relaxed text-white/65">Every clip here was made with AI. Vibly adds your hook, captions, music and offer, cut for Reels, Shorts and Stories.</p>
          <Link href="/signup" className="mt-7 inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-[14px] font-medium text-black transition hover:-translate-y-0.5">Make my reel <ArrowUpRight className="size-4" /></Link>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Languages + platforms                                               */
/* ------------------------------------------------------------------ */
const LANGS: [string, string][] = [["language", "English"], ["भाषा", "Hindi"], ["భాష", "Telugu"], ["மொழி", "Tamil"], ["ಭಾಷೆ", "Kannada"], ["ভাষা", "Bengali"], ["ഭാഷ", "Malayalam"], ["भाषा", "Marathi"]];
const PLATFORMS = ["Instagram", "Facebook", "WhatsApp", "Google Business", "YouTube Shorts", "Your website"];
const pill = (t: string, dark: boolean, i: number) => (
  <span key={`${t}${i}`} className={`mx-2 inline-flex items-center gap-3 whitespace-nowrap rounded-full px-7 py-4 text-[clamp(18px,2vw,28px)] font-medium tracking-[-.03em] ${dark ? "bg-[#171512] text-white" : "bg-white text-[#171512]"}`}>
    <span className="size-2.5 rounded-full" style={{ background: ["#f97316", "#ec4899", "#8b5cf6", "#22c55e", "#0ea5e9", "#eab308"][i % 6] }} />{t}
  </span>
);

export function Languages() {
  const [i, setI] = useState(0);
  const [ref, on] = useInView<HTMLElement>(0.2, false);
  useEffect(() => {
    if (!on) return;
    const id = setInterval(() => setI((v) => (v + 1) % LANGS.length), 1700);
    return () => clearInterval(id);
  }, [on]);
  const fade = (k: number): CSSProperties => ({ opacity: k === i ? 1 : 0, filter: k === i ? "blur(0)" : "blur(14px)", transform: k === i ? "none" : `translateY(${k < i ? -0.3 : 0.3}em)`, transition: `opacity .7s ${EASE}, filter .7s ${EASE}, transform .7s ${EASE}` });
  return (
    <section ref={ref} className="overflow-hidden py-28" style={{ background: PAPER, color: INK, fontFamily: F }}>
      <div className="mx-auto max-w-[1320px] px-5 text-center sm:px-8">
        <Label className="text-black/50">Chat, posters and voice-overs in 10+ languages</Label>
        <h2 className="mt-5 text-[clamp(38px,6vw,96px)] font-medium leading-[1] tracking-[-.05em]">
          <span className="block">Speak your</span>
          <span className="block">customer&apos;s</span>
          <span className="relative mx-auto block h-[1.2em] w-full">
            {LANGS.map(([w, name], k) => (
              <span key={k} className="absolute inset-0 grid place-items-center" style={fade(k)} aria-hidden={k !== i}>
                <span className="bg-[linear-gradient(90deg,#f97316,#ec4899_50%,#8b5cf6)] bg-clip-text pb-[.08em] text-transparent">{w}<span className="sr-only"> ({name})</span></span>
              </span>
            ))}
          </span>
        </h2>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          {LANGS.map(([, name], k) => <button key={name} onClick={() => setI(k)} className={`rounded-full px-3.5 py-1.5 text-[12.5px] transition ${k === i ? "bg-[#171512] text-white" : "bg-black/[.06] text-black/60 hover:bg-black/10"}`}>{name}</button>)}
        </div>
      </div>
      <div className="mt-20 space-y-4">
        <Label className="block text-center text-black/50">Publish to every place your customers look</Label>
        <Marquee seconds={36}>{PLATFORMS.map((t, k) => pill(t, k % 2 === 0, k))}</Marquee>
        <Marquee seconds={44} reverse>{[...PLATFORMS].reverse().map((t, k) => pill(t, k % 2 === 1, k + 3))}</Marquee>
      </div>
    </section>
  );
}
