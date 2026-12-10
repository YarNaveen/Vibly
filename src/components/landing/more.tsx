"use client";
/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { PICK } from "./picks";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { ArrowUpRight, Camera, Check, Coffee, Dumbbell, Gem, MoveHorizontal, Shirt, Sofa, Sparkles, UtensilsCrossed, type LucideIcon } from "lucide-react";
import { Marquee, useInView, useProgress } from "@/components/work/kit";
import { WORK, px } from "@/content/work";
import { BlurIn, INK, Label, LoopVideo, PAPER, useStickyProgress, vid } from "./editorial";
import { BASE_PATH } from "@/lib/base-path";

/** A full-page screenshot of a sample site, saved in public/sites. */
export const shot = (slug: string) => `${BASE_PATH}/sites/${slug}.jpg`;

const F = "var(--l-sans)";
const EASE = "cubic-bezier(.2,.75,.2,1)";
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));

/* ------------------------------------------------------------------ */
/* How it works: pinned horizontal scroll through four steps           */
/* ------------------------------------------------------------------ */
type Step = { n: string; title: string; text: string; chat: [boolean, string][]; media: { img?: string; video?: string }; tint: string };
const STEPS: Step[] = [
  { n: "01", title: "Tell us about your business.", text: "Type or speak in your language. Share a few photos from your phone.", tint: "#e9dfcf",
    chat: [[false, "Hi! What's your business called?"], [true, "Saffron Table, a restaurant in Hyderabad"], [true, "📷 4 photos"]], media: { video: vid("demo/butter-chicken-pov") } },
  { n: "02", title: "Vibly designs everything.", text: "Your website, posters in every size, video reels and captions, all in one style.", tint: "#dfe3d6",
    chat: [[false, "Making your website…"], [false, "6 posters · 2 reels ready"], [true, "Wow, that was fast"]], media: { video: vid("demo/boutique-mirror") } },
  { n: "03", title: "Approve with one tap.", text: "Prices, phone numbers and offers come only from what you confirm. Ask for changes in plain words.", tint: "#e6d9dc",
    chat: [[true, "Make the price ₹620"], [false, "Done. Updated on every poster ✓"], [true, "Perfect, approve"]], media: { video: vid("demo/barista-coffee") } },
  { n: "04", title: "Publish everywhere.", text: "Instagram, Facebook, WhatsApp and Google, on a calendar that keeps you posting.", tint: "#d8dfe6",
    chat: [[false, "Scheduled: Fri 7 pm, Instagram + Facebook"], [false, "WhatsApp status: Sat 10 am"], [true, "🙌"]], media: { video: vid("demo/diwali-diya") } },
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
type Pair = { key: string; kind: string; name: string; clip: string; at: number; pos?: string; tag: string; item: string; price: string; accent: string; lines: string[] };
const PAIRS: Pair[] = [
  { key: "burger", kind: "Restaurant", name: "Smoke House · Hyderabad", clip: "ai/burger", at: 2, tag: "Weekend special", item: "Double smash burger", price: "₹249", accent: "#e8590c", lines: ["Fresh off the grill", "Double smash burger", "₹249 · order on WhatsApp"] },
  { key: "cafe", kind: "Café", name: "Koki Coffee & Co. · Chennai", clip: "hero/cafe-lunch", at: 3, tag: "Lunch combo", item: "Soup, salad & a cold brew", price: "₹320", accent: "#b7791f", lines: ["Your lunch break, sorted", "Soup, salad & cold brew", "₹320 · 12 to 3 pm"] },
  { key: "jewellery", kind: "Jewellery", name: "Tara Jewels · Jaipur", clip: "hero/rings", at: 2.5, pos: "50% 45%", tag: "New collection", item: "Solitaire rings", price: "From ₹38,000", accent: "#a16207", lines: ["Made to be noticed", "The solitaire edit", "Book a viewing today"] },
  { key: "saree", kind: "Saree boutique", name: "Vastra Studio · Delhi", clip: "ai/saree", at: 2, pos: "60% 35%", tag: "Festive edit", item: "Silk sarees", price: "From ₹4,999", accent: "#be123c", lines: ["Festive season is here", "Handwoven silk sarees", "Visit us or shop on WhatsApp"] },
  { key: "beauty", kind: "Beauty salon", name: "Glow Lab · Pune", clip: "ai/beauty", at: 2, tag: "Bridal package", item: "Bridal glow facial", price: "₹2,499", accent: "#db2777", lines: ["Glow for the big day", "Bridal glow facial", "₹2,499 · book your slot"] },
];

/** A still frame from the clip: the "phone photo" and the poster are both the same moment. */
function Still({ src, at, pos, style }: { src: string; at: number; pos?: string; style?: CSSProperties }) {
  return <video src={`${src}#t=${at}`} muted playsInline preload="auto" className="size-full object-cover" style={{ objectPosition: pos, ...style }} />;
}

export function BeforeAfter() {
  const [tab, setTab] = useState(0);
  const [mode, setMode] = useState<"poster" | "video">("video");
  const [pos, setPos] = useState(50);
  const [drag, setDrag] = useState(false);
  const [line, setLine] = useState(0);
  const box = useRef<HTMLDivElement>(null);
  const live = useRef<HTMLVideoElement>(null);
  const [vref, on] = useInView<HTMLDivElement>(0.35, false);
  const d = PAIRS[tab];

  // A short sweep when the frame comes into view or the business changes, so the comparison explains itself.
  // It settles left of centre so most of the finished ad stays readable.
  useEffect(() => {
    if (!on) return;
    const t0 = performance.now();
    let raf = requestAnimationFrame(function f(t) {
      const k = Math.min(1, (t - t0) / 1600);
      const ease = 1 - Math.pow(1 - k, 3);
      setPos(80 - ease * 52 + Math.sin(k * Math.PI) * 8);
      if (k < 1) raf = requestAnimationFrame(f);
    });
    return () => cancelAnimationFrame(raf);
  }, [on, tab, mode]);

  // Video mode: play the clip and step through the caption lines like a reel.
  useEffect(() => {
    setLine(0);
    const v = live.current;
    if (mode !== "video" || !on) { v?.pause(); return; }
    if (v) { v.currentTime = 0; v.play().catch(() => {}); }
    const id = setInterval(() => setLine((n) => (n + 1) % d.lines.length), 2200);
    return () => clearInterval(id);
  }, [mode, on, tab, d.lines.length]);

  const move = (x: number) => { const r = box.current?.getBoundingClientRect(); if (r) setPos(clamp(((x - r.left) / r.width) * 100, 2, 98)); };
  const src = vid(d.clip);
  return (
    <section className="px-4 py-24 sm:px-8 sm:py-28" style={{ background: PAPER, color: INK, fontFamily: F }}>
      <div className="mx-auto grid max-w-[1320px] items-center gap-10 lg:grid-cols-[.8fr_1.2fr] lg:gap-14">
        <div>
          <Label className="text-black/50">Before → after</Label>
          <h2 className="mt-4 text-[clamp(36px,4.6vw,70px)] font-medium leading-[.92] tracking-[-.05em]"><BlurIn text="Your photo." className="block" /><BlurIn text={mode === "video" ? "Our video ad." : "Our poster."} className="block" delay={160} key={mode} /></h2>
          <p className="mt-5 max-w-[400px] text-[15px] leading-relaxed text-black/60">
            {mode === "video"
              ? "Send one photo of your product. Vibly brings it to life as a short video ad with motion, captions and your offer, ready for Reels, Shorts and WhatsApp status."
              : "Snap it on your phone. Vibly colour-grades it, writes the headline, adds your price and turns it into a poster for every platform."}
          </p>

          <div className="mt-8 inline-flex rounded-full bg-black/[.06] p-1" role="tablist" aria-label="Output">
            {(["video", "poster"] as const).map((m) => (
              <button key={m} role="tab" aria-selected={mode === m} onClick={() => setMode(m)} className={`rounded-full px-5 py-2 text-[13px] font-medium transition ${mode === m ? "bg-[#171512] text-white shadow" : "text-black/60 hover:text-black"}`}>{m === "video" ? "Video ad" : "Poster"}</button>
            ))}
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            {PAIRS.map((q, i) => (
              <button key={q.key} onClick={() => setTab(i)} className={`rounded-full border px-4 py-2 text-[13px] transition ${i === tab ? "border-[#171512] bg-white text-black" : "border-black/10 text-black/60 hover:border-black/30 hover:text-black"}`}>{q.kind}</button>
            ))}
          </div>
          <ul className="mt-8 space-y-2.5 text-[13.5px] text-black/70">
            {(mode === "video"
              ? ["Motion, captions and music added", "Your offer and price on screen", "Sized 9:16 for Reels, 1:1 for feed"]
              : ["Colour and light corrected", "Headline written for your offer", "Sized for feed, story and WhatsApp"]
            ).map((t) => <li key={t} className="flex items-center gap-2.5"><Check className="size-3.5" strokeWidth={2.5} />{t}</li>)}
          </ul>
        </div>

        <div ref={vref}>
          <div ref={box} className="relative aspect-[4/3] cursor-ew-resize touch-none select-none overflow-hidden rounded-[24px] bg-black shadow-[0_30px_80px_-30px_rgba(0,0,0,.45)]"
            onPointerDown={(e) => { setDrag(true); e.currentTarget.setPointerCapture(e.pointerId); move(e.clientX); }}
            onPointerMove={(e) => { if (drag) move(e.clientX); }} onPointerUp={() => setDrag(false)} onPointerCancel={() => setDrag(false)}>
            {/* After: the finished ad */}
            <div key={`a${d.key}${mode}`} className="absolute inset-0 animate-[lp-fade_.7s_ease]">
              {mode === "video"
                ? <video ref={live} src={src} muted loop playsInline preload="auto" className="size-full object-cover" style={{ objectPosition: d.pos, animation: "lp-push 10s linear both" }} />
                : <Still src={src} at={d.at} pos={d.pos} style={{ filter: "saturate(1.15) contrast(1.06)" }} />}
              <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(0,0,0,.25),transparent_30%,transparent_45%,rgba(0,0,0,.8))]" />
              {mode === "poster" ? (
                <div className="absolute bottom-0 right-0 flex w-[68%] flex-col items-end p-6 text-right text-white sm:p-9">
                  <span className="rounded-full px-3 py-1 text-[11px] font-semibold uppercase tracking-[.14em]" style={{ background: d.accent }}>{d.tag}</span>
                  <p className="mt-3 max-w-[14ch] text-[clamp(26px,3.6vw,52px)] font-semibold leading-[.95] tracking-[-.045em]">{d.item}</p>
                  <div className="mt-4 flex items-center justify-end gap-4">
                    <span className="text-[13px] text-white/75">{d.name}</span>
                    <span className="shrink-0 rounded-full bg-white px-3.5 py-1.5 text-[14px] font-semibold text-black">{d.price}</span>
                  </div>
                </div>
              ) : (
                <>
                  <div className="absolute bottom-0 right-0 w-[68%] p-6 text-right text-white sm:p-9">
                    <div className="relative h-[2.3em] overflow-hidden text-[clamp(24px,3.2vw,46px)] font-semibold leading-[1.1] tracking-[-.04em]">
                      {d.lines.map((t, k) => (
                        <p key={t} className="absolute inset-x-0 bottom-0" style={{ opacity: k === line ? 1 : 0, transform: k === line ? "none" : `translateY(${k < line ? -60 : 60}%)`, filter: k === line ? "none" : "blur(8px)", transition: `all .6s ${EASE}` }}>{t}</p>
                      ))}
                    </div>
                    <div className="mt-4 flex items-center gap-3">
                      <span className="text-[13px] text-white/75">{d.name}</span>
                      <span className="h-1 flex-1 overflow-hidden rounded-full bg-white/25"><span key={`${tab}${line}`} className="block h-full origin-left bg-white" style={{ animation: "lp-bar 2.2s linear both" }} /></span>
                    </div>
                  </div>
                  <span className="absolute right-4 top-14 flex items-center gap-1.5 rounded-full bg-black/45 px-2.5 py-1 text-[11px] text-white backdrop-blur"><span className="size-1.5 animate-pulse rounded-full bg-red-500" />0:15 · 9:16 ready</span>
                </>
              )}
            </div>
            {/* Before: the plain phone photo, revealed left of the handle */}
            <div className="absolute inset-0" style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}>
              <Still src={src} at={d.at} pos={d.pos} style={{ filter: "saturate(.45) contrast(.85) brightness(.88) sepia(.15) blur(.4px)" }} />
              <span className="absolute left-4 top-4 rounded-full bg-black/55 px-3 py-1 text-[11px] uppercase tracking-[.14em] text-white backdrop-blur">Your photo</span>
            </div>
            <span className="absolute right-4 top-4 rounded-full bg-white/90 px-3 py-1 text-[11px] uppercase tracking-[.14em] text-black backdrop-blur">{mode === "video" ? "Vibly video ad" : "Vibly poster"}</span>
            {/* Handle */}
            <div className="pointer-events-none absolute inset-y-0 w-px bg-white shadow-[0_0_0_1px_rgba(0,0,0,.08)]" style={{ left: `${pos}%` }}>
              <span className="absolute left-1/2 top-1/2 grid size-12 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-white text-black shadow-xl"><MoveHorizontal className="size-5" /></span>
            </div>
          </div>
          <p className="mt-3 text-center text-[12px] text-black/45">Drag the handle to compare. Sample businesses; footage is AI-generated.</p>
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
          <Link href="/contact" className="mt-7 inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-[14px] font-medium text-black transition hover:-translate-y-0.5">Make my reel <ArrowUpRight className="size-4" /></Link>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Languages + platforms                                               */
/* ------------------------------------------------------------------ */
const PLATFORMS = ["Instagram", "Facebook", "WhatsApp", "Google Business", "YouTube Shorts", "Your website"];
const pill = (t: string, dark: boolean, i: number) => (
  <span key={`${t}${i}`} className={`mx-2 inline-flex items-center gap-3 whitespace-nowrap rounded-full px-7 py-4 text-[clamp(18px,2vw,28px)] font-medium tracking-[-.03em] ${dark ? "bg-[#171512] text-white" : "bg-white text-[#171512]"}`}>
    <span className="size-2.5 rounded-full" style={{ background: ["#f97316", "#ec4899", "#8b5cf6", "#22c55e", "#0ea5e9", "#eab308"][i % 6] }} />{t}
  </span>
);

/* ------------------------------------------------------------------ */
/* Every business: pick an industry, see the video ad and the website  */
/* (or poster) Vibly makes for it.                                     */
/* ------------------------------------------------------------------ */
type Industry = { name: string; icon: LucideIcon; accent: string; clip: string; imgs?: string[]; posterImg?: string; pos?: string; hook: string; gets: string[]; site?: string; poster?: { tag: string; title: string; price: string } };
const INDUSTRIES: Industry[] = [
  { name: "Restaurants", icon: UtensilsCrossed, accent: "#e8590c", clip: "ai/burger", hook: "Fresh off the grill", site: "restaurant", gets: ["Dish reels for Instagram", "Menu website with table booking", "Weekend offer posters"] },
  { name: "Cafés", icon: Coffee, accent: "#b7791f", clip: "ai/coffee", hook: "Your morning, sorted", site: "cafe", gets: ["Coffee and bakes reels", "Menu site with WhatsApp orders", "Daily specials posters"] },
  { name: "Fashion & sarees", icon: Shirt, accent: "#be123c", clip: "ai/saree", pos: "60% 35%", hook: "The festive edit is here", site: "fashion", gets: ["New arrival video ads", "Online store with categories", "Festive sale posters"] },
  { name: "Interiors", icon: Sofa, accent: "#8a6a4a", clip: "ai/living-room", hook: "Homes that feel calm", site: "home-interiors", gets: ["Room walkthrough videos", "Portfolio site with enquiry form", "Before and after posts"] },
  { name: "Photographers", icon: Camera, accent: "#475569", clip: "ai/india-woman", hook: "Portraits that feel like you", site: "portfolio", gets: ["Showreel clips", "Gallery portfolio website", "Booking season posts"] },
  { name: "Jewellery", icon: Gem, accent: "#a16207", clip: "hero/rings", pos: "50% 45%", hook: "Made to be noticed", site: "jewellery", gets: ["Close-up product films", "Collection launch posters", "Wedding season posts"], poster: { tag: "New collection", title: "The solitaire edit", price: "From ₹38,000" } },
  { name: "Beauty & skincare", icon: Sparkles, accent: "#db2777", clip: "ai/skincare", hook: "Glow, every day", gets: ["Product launch reels", "Offer posters for every size", "Tips posts that build trust"], poster: { tag: "Launch offer", title: "Vitamin C glow cream", price: "₹699" } },
  { name: "Gyms & fitness", icon: Dumbbell, accent: "#16a34a", clip: "", imgs: ["1552106", "3253501", "2247179", "3289711"], posterImg: "1229356", hook: "Your first week is free", site: "fitness", gets: ["Workout reels with captions", "New batch posters", "Member offer posts"], poster: { tag: "New batch", title: "6-week body reset", price: "₹2,999" } },
];

/** A reel cut from photos: each shot slowly pushes in, then cross-fades to the next. */
function Slides({ ids }: { ids: string[] }) {
  const [k, setK] = useState(0);
  useEffect(() => { const t = setInterval(() => setK((v) => (v + 1) % ids.length), 2600); return () => clearInterval(t); }, [ids.length]);
  return (
    <div className="absolute inset-0">
      {ids.map((id, j) => (
        <img key={id} src={px(id, 700)} alt="" className="absolute inset-0 size-full object-cover"
          style={{ opacity: j === k ? 1 : 0, transform: j === k ? "scale(1.12)" : "scale(1)", transition: "opacity .7s ease, transform 3.2s linear" }} />
      ))}
    </div>
  );
}

export function Industries() {
  const [i, setI] = useState(0);
  const [touched, setTouched] = useState(false);
  const [ref, on] = useInView<HTMLElement>(0.2, false);
  // Cycles through businesses until the visitor picks one.
  useEffect(() => {
    if (!on || touched) return;
    const id = setInterval(() => setI((v) => (v + 1) % INDUSTRIES.length), 5000);
    return () => clearInterval(id);
  }, [on, touched]);
  const pick = (k: number) => { setI(k); setTouched(true); };
  const d = INDUSTRIES[i];
  const site = d.site ? WORK.find((w) => w.slug === d.site) : undefined;
  const Icon = d.icon;
  return (
    <section ref={ref} id="industries" className="overflow-hidden py-24 sm:py-28" style={{ background: PAPER, color: INK, fontFamily: F }}>
      <div className="mx-auto max-w-[1320px] px-4 sm:px-8">
        <div className="text-center">
          <Label className="text-black/50">Every business</Label>
          <h2 className="mt-4 text-[clamp(36px,4.6vw,70px)] font-medium leading-[.92] tracking-[-.05em]"><BlurIn text="Whatever you sell," className="block" /><BlurIn text="we make it shine." className="block text-black/40" delay={160} /></h2>
          <p className="mx-auto mt-5 max-w-[460px] text-[15px] leading-relaxed text-black/60">Choose your kind of business to see what Vibly makes for it.</p>
        </div>

        {/* Business picker */}
        <div className="-mx-4 mt-10 overflow-x-auto px-4 pb-2 [scrollbar-width:none] sm:mx-0 sm:px-0">
          <div role="tablist" aria-label="Kind of business" className="mx-auto flex w-max gap-2 sm:flex-wrap sm:justify-center lg:w-auto">
            {INDUSTRIES.map((x, k) => {
              const I = x.icon, act = k === i;
              return (
                <button key={x.name} role="tab" aria-selected={act} onClick={() => pick(k)}
                  className={`relative flex items-center gap-2 overflow-hidden whitespace-nowrap rounded-full py-2.5 pl-2.5 pr-4 text-[14px] transition duration-300 ${act ? "text-white shadow-lg" : "bg-white text-black/70 ring-1 ring-black/[.07] hover:-translate-y-0.5 hover:text-black hover:shadow-md"}`}
                  style={act ? { background: x.accent } : undefined}>
                  <span className={`grid size-7 place-items-center rounded-full ${act ? "bg-white/20" : "bg-black/[.05]"}`}><I className="size-4" /></span>{x.name}
                  {act && !touched && <span key={i} className="absolute inset-x-0 bottom-0 h-[3px] origin-left bg-white/60" style={{ animation: "lp-bar 5s linear both" }} />}
                </button>
              );
            })}
          </div>
        </div>

        {/* Stage: what you get, the video ad, and the website or poster */}
        <div className="relative mt-8 overflow-hidden rounded-[32px] p-5 transition-colors duration-700 sm:p-8 lg:p-10" style={{ background: `linear-gradient(135deg, ${d.accent}26, ${d.accent}0d 45%, #fff 100%)` }}>
          <div className="grid items-center gap-8 lg:grid-cols-[.9fr_1.4fr] lg:gap-12">
            <div key={`t${i}`} style={{ animation: `lp-rise .7s ${EASE} both` }}>
              <span className="grid size-14 place-items-center rounded-[18px] text-white shadow-lg" style={{ background: d.accent }}><Icon className="size-6" /></span>
              <p className="mt-6 text-[13px] uppercase tracking-[.14em] text-black/45">For {d.name.toLowerCase()}</p>
              <h3 className="mt-2 text-[clamp(28px,3vw,44px)] font-medium leading-[1] tracking-[-.04em]">Everything you need to get noticed.</h3>
              <ul className="mt-6 space-y-3 text-[15px]">
                {d.gets.map((g, k) => (
                  <li key={g} className="flex items-center gap-3" style={{ animation: `lp-rise .6s ${0.15 + k * 0.1}s ${EASE} both` }}>
                    <span className="grid size-6 shrink-0 place-items-center rounded-full text-white" style={{ background: d.accent }}><Check className="size-3.5" strokeWidth={3} /></span>{g}
                  </li>
                ))}
              </ul>
              <div className="mt-8 flex flex-wrap gap-2.5">
                <Link href="/contact" className="group inline-flex items-center gap-2 rounded-full bg-[#171512] px-5 py-3 text-[14px] font-medium text-white transition hover:-translate-y-0.5">Ask for mine <ArrowUpRight className="size-4 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5" /></Link>
                {site && <Link href={`/work/${site.slug}`} target="_blank" className="inline-flex items-center gap-1.5 rounded-full bg-white px-5 py-3 text-[14px] ring-1 ring-black/10 transition hover:ring-black/30">See the sample website <ArrowUpRight className="size-4" /></Link>}
              </div>
            </div>

            <div className="grid grid-cols-[.72fr_1.28fr] items-center gap-4 sm:gap-6">
              {/* Reel */}
              <div key={`r${i}`} className="relative aspect-[9/16] w-full min-w-0 overflow-hidden rounded-[24px] bg-black shadow-[0_30px_60px_-25px_rgba(0,0,0,.55)] ring-4 ring-white" style={{ animation: `lp-rise .8s .1s ${EASE} both` }}>
                {d.imgs ? <Slides ids={d.imgs} /> : <video src={vid(d.clip)} autoPlay muted loop playsInline preload="auto" className="size-full object-cover" style={{ objectPosition: d.pos, animation: "lp-push 10s linear both" }} />}
                <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(0,0,0,.35),transparent_30%,transparent_55%,rgba(0,0,0,.75))]" />
                <span className="absolute left-3 top-3 flex items-center gap-1.5 rounded-full bg-white/90 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[.12em] text-black"><span className="size-1.5 animate-pulse rounded-full bg-red-500" />Video ad</span>
                <p className="absolute inset-x-4 bottom-5 text-[clamp(17px,1.8vw,24px)] font-semibold leading-[1.05] tracking-[-.03em] text-white" style={{ animation: `lp-rise .8s .35s ${EASE} both` }}>{d.hook}</p>
              </div>
              {/* Website or poster */}
              <div key={`s${i}`} className="min-w-0" style={{ animation: `lp-rise .8s .2s ${EASE} both` }}>
                {site ? (
                  <Link href={`/work/${site.slug}`} target="_blank" className="group block overflow-hidden rounded-[18px] bg-white shadow-[0_30px_60px_-25px_rgba(0,0,0,.45)] ring-1 ring-black/10">
                    <div className="flex items-center gap-1.5 border-b border-black/[.06] bg-[#f7f5f1] px-3 py-2">
                      {["#ff5f57", "#febc2e", "#28c840"].map((c) => <span key={c} className="size-2 rounded-full" style={{ background: c }} />)}
                      <span className="ml-2 truncate text-[10.5px] text-black/45">{site.name.toLowerCase().replace(/[^a-z0-9]+/g, "")}.com</span>
                      <span className="ml-auto rounded-full px-2 py-0.5 text-[9.5px] font-semibold uppercase tracking-[.12em] text-white" style={{ background: d.accent }}>Website</span>
                    </div>
                    <div className="relative h-[min(430px,70vw)] overflow-hidden" style={{ background: site.theme.bg }}>
                      <img src={shot(site.slug)} alt={`${site.name} website`} className="w-full group-hover:[animation-play-state:paused]" style={{ animation: "lp-scrollshot 18s ease-in-out infinite alternate" }} />
                      <span className="absolute bottom-3 right-3 flex items-center gap-1 rounded-full bg-black/80 px-3 py-1.5 text-[11px] font-medium text-white backdrop-blur transition group-hover:bg-black">Open website <ArrowUpRight className="size-3" /></span>
                    </div>
                  </Link>
                ) : d.poster && (
                  <div className="relative mx-auto aspect-[4/5] max-h-[470px] overflow-hidden rounded-[18px] bg-black shadow-[0_30px_60px_-25px_rgba(0,0,0,.45)] ring-4 ring-white">
                    {d.posterImg
                      ? <img src={px(d.posterImg, 900)} alt="" className="size-full object-cover" />
                      : <video src={`${vid(d.clip)}#t=2`} muted playsInline preload="auto" className="size-full object-cover" style={{ objectPosition: d.pos, filter: "saturate(1.1) contrast(1.05)" }} />}
                    <div className="absolute inset-0 bg-[linear-gradient(180deg,transparent_40%,rgba(0,0,0,.8))]" />
                    <span className="absolute left-3 top-3 rounded-full bg-white/90 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[.12em] text-black">Poster</span>
                    <div className="absolute inset-x-0 bottom-0 p-5 text-white">
                      <span className="rounded-full px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[.12em]" style={{ background: d.accent }}>{d.poster.tag}</span>
                      <p className="mt-2.5 text-[clamp(22px,2.6vw,34px)] font-semibold leading-[.95] tracking-[-.04em]">{d.poster.title}</p>
                      <span className="mt-3 inline-block rounded-full bg-white px-3 py-1 text-[13px] font-semibold text-black">{d.poster.price}</span>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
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
