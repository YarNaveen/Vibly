"use client";
/* eslint-disable @next/next/no-img-element */
/* Editorial sections under the hero: cream paper, tall serif with italic capitals, scroll-driven motion. */
import Link from "next/link";
import { VibMark } from "@/components/brand";
import { PICK, POSTER_PICK, type PickKey } from "./picks";
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { ArrowRight, ArrowUpRight, CalendarCheck, Mail, MessageSquareText, Phone, Plus, TrendingUp } from "lucide-react";
import { CONTACT } from "@/lib/contact";
import { WorkPosterCard } from "@/components/work/media";
import { useInView, useProgress } from "@/components/work/kit";
import { WORK, px } from "@/content/work";
import { BASE_PATH } from "@/lib/base-path";

export const PAPER = "#f3efe7";
export const INK = "#171512";
const DISPLAY = "var(--l-sans)"; // headings use the hero slider's font (Geist)
const SANS = "var(--l-sans)";
const EASE = "cubic-bezier(.2,.75,.2,1)";
export const vid = (n: string) => `${BASE_PATH}/videos/${n}.mp4`;

/* ------------------------------------------------------------------ */
/* Type helpers                                                        */
/* ------------------------------------------------------------------ */

/** A heading word (kept as a component so the type treatment can change in one place). */
function W({ w }: { w: string }) {
  return <>{w}</>;
}

/** Words that unblur and rise one after another when the line scrolls into view. */
function BlurIn({ text, className = "", style, delay = 0, caps = true }: { text: string; className?: string; style?: CSSProperties; delay?: number; caps?: boolean }) {
  const [ref, on] = useInView<HTMLSpanElement>(0.3);
  return (
    <span ref={ref} className={className} style={style}>
      {text.split(" ").map((w, i) => (
        <span key={i} className="inline-block whitespace-pre" style={{ opacity: on ? 1 : 0, filter: on ? "blur(0)" : "blur(12px)", transform: on ? "none" : "translateY(.25em)", transition: `opacity 1s ${EASE} ${delay + i * 70}ms, filter 1s ${EASE} ${delay + i * 70}ms, transform 1s ${EASE} ${delay + i * 70}ms` }}>
          {caps ? <W w={w} /> : w}{" "}
        </span>
      ))}
    </span>
  );
}

const Label = ({ children, className = "" }: { children: ReactNode; className?: string }) => (
  <span className={`text-[11px] font-medium uppercase tracking-[.14em] ${className}`} style={{ fontFamily: SANS }}>{children}</span>
);

/** Progress through a tall section: 0 when its top reaches the viewport top, 1 when its bottom reaches the viewport bottom. */
export function useStickyProgress<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [p, setP] = useState(0);
  useEffect(() => {
    let raf = 0;
    const tick = () => {
      raf = 0;
      const el = ref.current; if (!el) return;
      const r = el.getBoundingClientRect();
      setP(Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - window.innerHeight))));
    };
    const on = () => { if (!raf) raf = requestAnimationFrame(tick); };
    tick();
    window.addEventListener("scroll", on, { passive: true });
    window.addEventListener("resize", on);
    return () => { window.removeEventListener("scroll", on); window.removeEventListener("resize", on); cancelAnimationFrame(raf); };
  }, []);
  return [ref, p] as const;
}

/** Muted looping video that only plays while on screen. */
export function LoopVideo({ src, className = "", style }: { src: string; className?: string; style?: CSSProperties }) {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const v = ref.current; if (!v) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) v.play().catch(() => {}); else v.pause(); }, { threshold: 0.05 });
    io.observe(v);
    return () => io.disconnect();
  }, []);
  return <video ref={ref} src={src} muted loop playsInline preload="metadata" className={className} style={style} />;
}

/* ------------------------------------------------------------------ */
/* 2 · Four formats bento                                              */
/* ------------------------------------------------------------------ */
type Tile = { n: string; title: string; note: string; href: string; img?: string; video?: string; art?: "posters" | "social"; span: string };

/** Real Vibly posters in three sizes, fanned out like prints on a table. */
function PostersArt({ on }: { on: boolean }) {
  const cards = [
    { site: WORK[5], poster: WORK[5].posters[0], photo: "33217892", h: 250, x: -78, r: -9, z: 1 },
    { site: WORK[6], poster: WORK[6].posters[0], photo: PICK.fashion, h: 300, x: 0, r: 0, z: 3 },
    { site: WORK[4], poster: WORK[4].posters[0], photo: PICK.restaurant, h: 190, x: 78, r: 8, z: 2 },
  ];
  return (
    <div className="absolute inset-0" style={{ background: "radial-gradient(120% 90% at 15% 0%, #ffb88c, transparent 60%), radial-gradient(100% 80% at 100% 100%, #c9a7ff, transparent 60%), #ff8fab" }}>
      <div className="absolute inset-x-0 top-[8%] flex justify-center">
        {cards.map((c, k) => (
          <div key={k} className="absolute top-0 overflow-hidden rounded-[10px] shadow-[0_30px_60px_-25px_rgba(60,20,40,.55)] transition-transform duration-700 group-hover:[transform:var(--hov)]"
            style={{ zIndex: c.z, transform: on ? `translateX(${c.x}%) rotate(${c.r}deg)` : "translateY(30%) rotate(0deg)", ["--hov" as string]: `translateX(${c.x * 1.35}%) rotate(${c.r * 1.4}deg) translateY(-4%)`, transition: `transform 1.1s ${EASE} ${k * 120}ms` }}>
            <WorkPosterCard site={c.site} poster={c.poster} photoId={c.photo} maxHeight={c.h} />
          </div>
        ))}
      </div>
    </div>
  );
}

/** A business's Instagram feed: posts Vibly designed and scheduled. */
function SocialArt({ on }: { on: boolean }) {
  const posts = [
    { site: WORK[1], poster: { ...WORK[1].posters[1], format: "1:1" as const }, photo: PICK.furniture, likes: "1,284", cap: "Big sofa sale is on. Visit us this weekend!" },
    { site: WORK[5], poster: WORK[5].posters[1], photo: PICK.cafe, likes: "2,031", cap: "Morning combo, every day till 11 am." },
    { site: WORK[2], poster: { ...WORK[2].posters[0], format: "1:1" as const }, photo: "5998443", likes: "864", cap: "Full body check-up, results in 24 hours." },
  ];
  return (
    <div className="absolute inset-0" style={{ background: "radial-gradient(90% 80% at 0% 100%, #fcb045, transparent 60%), radial-gradient(90% 80% at 100% 0%, #833ab4, transparent 60%), #fd1d1d" }}>
      <div className="absolute inset-x-0 top-[7%] flex items-start justify-center gap-4 px-6">
        {posts.map((p, k) => (
          <div key={k} className={`w-[min(31%,210px)] shrink-0 overflow-hidden rounded-[14px] bg-white text-black shadow-[0_30px_60px_-25px_rgba(0,0,0,.6)] ${k === 1 ? "" : "max-sm:hidden"}`}
            style={{ transform: on ? `translateY(${k === 1 ? 0 : 7}%)` : "translateY(40%)", opacity: on ? 1 : 0, transition: `transform 1.1s ${EASE} ${k * 130}ms, opacity .8s ${k * 130}ms` }}>
            <div className="flex items-center gap-2 px-2.5 py-2">
              <span className="grid size-6 place-items-center rounded-full bg-[linear-gradient(45deg,#fcb045,#fd1d1d,#833ab4)] p-[2px]"><span className="grid size-full place-items-center rounded-full bg-white text-[9px] font-bold">{p.site.name[0]}</span></span>
              <span className="min-w-0 flex-1 truncate text-[10.5px] font-semibold">{p.site.name.toLowerCase().replace(/[^a-z]+/g, "")}</span>
              <span className="text-[13px] leading-none text-black/40">•••</span>
            </div>
            <div className="pointer-events-none aspect-square overflow-hidden [&>*]:!w-full"><WorkPosterCard site={p.site} poster={p.poster} photoId={p.photo} maxHeight={210} /></div>
            <div className="px-2.5 pb-2.5 pt-2 text-[10px] leading-snug">
              <div className="flex gap-2.5 text-[14px]"><span className="text-[#ed4956]" style={{ animation: on ? `ig-like 1.2s ${0.8 + k * 0.4}s both` : undefined }}>♥</span><span>💬</span><span>➤</span></div>
              <p className="mt-1 font-semibold">{p.likes} likes</p>
              <p className="mt-0.5 line-clamp-2 text-black/70"><b className="text-black">{p.site.name.split(" ")[0].toLowerCase()}</b> {p.cap}</p>
            </div>
          </div>
        ))}
      </div>
      <style>{`@keyframes ig-like { 0% { transform: scale(1); } 30% { transform: scale(1.6); } 60% { transform: scale(.9); } 100% { transform: scale(1); } }`}</style>
    </div>
  );
}
const TILES: Tile[] = [
  { n: "01", title: "Videos.", note: "AI reels that stop the scroll.", href: "#videos", video: vid("ai/saree"), span: "md:col-span-7" },
  { n: "02", title: "Websites.", note: "Live in one click.", href: "#sites", img: `${BASE_PATH}/sites/restaurant-hero.jpg`, span: "md:col-span-5" },
  { n: "03", title: "Posters.", note: "Every size, one design.", href: "#posters", art: "posters", span: "md:col-span-5" },
  { n: "04", title: "Social posts.", note: "A month, planned for you.", href: "#posters", art: "social", span: "md:col-span-7" },
];

function TileCard({ t, i }: { t: Tile; i: number }) {
  const [ref, on] = useInView<HTMLAnchorElement>(0.2);
  const inner = (
    <>
      <div className="absolute inset-0 transition-transform duration-[1.4s] group-hover:scale-[1.05]" style={{ transform: on ? undefined : "scale(1.18)", transition: `transform 1.6s ${EASE} ${i * 90}ms` }}>
        {t.art === "posters" ? <PostersArt on={on} /> : t.art === "social" ? <SocialArt on={on} /> : t.video ? <LoopVideo src={t.video} className="size-full object-cover" /> : <img src={t.img} alt="" className="size-full object-cover" />}
      </div>
      <div className="absolute inset-0 bg-[linear-gradient(0deg,rgba(0,0,0,.5),transparent_45%)]" />
      <span className="absolute left-5 top-4 text-[13px] text-white opacity-0 transition duration-500 group-hover:opacity-100" style={{ fontFamily: DISPLAY }}>{t.n}</span>
      <span className="absolute bottom-6 right-5 max-w-[120px] translate-y-2 text-right text-[11.5px] leading-snug text-white opacity-0 transition duration-500 group-hover:translate-y-0 group-hover:opacity-100" style={{ fontFamily: SANS }}>{t.note}</span>
      <div className="absolute bottom-5 left-5 text-white">
        <p className="text-[clamp(28px,2.8vw,44px)] font-medium leading-none tracking-[-.04em]" style={{ fontFamily: DISPLAY }}><W w={t.title} /></p>
        <span className="mt-3 flex max-h-0 items-center gap-2 overflow-hidden border-b border-white/0 opacity-0 transition-all duration-500 group-hover:max-h-8 group-hover:border-white/60 group-hover:pb-1 group-hover:opacity-100"><Label>Explore</Label><ArrowRight className="size-3.5" /></span>
      </div>
    </>
  );
  const cls = `group relative block h-[clamp(300px,38vw,560px)] overflow-hidden rounded-[20px] bg-[#d9d2c4] ${t.span}`;
  const st: CSSProperties = { clipPath: on ? "inset(0 0 0 0 round 20px)" : "inset(14% 0 0 0 round 20px)", opacity: on ? 1 : 0, transition: `clip-path 1.2s ${EASE} ${i * 90}ms, opacity .8s ease ${i * 90}ms` };
  return t.href.startsWith("/") ? <Link ref={ref} href={t.href} className={cls} style={st}>{inner}</Link> : <a ref={ref} href={t.href} className={cls} style={st}>{inner}</a>;
}

export function Formats() {
  return (
    <section id="work" className="scroll-mt-16 px-4 pb-24 pt-24 sm:px-8 sm:pb-28" style={{ background: PAPER, color: INK }}>
      <div className="mx-auto max-w-[1320px]">
      <div className="flex flex-wrap items-end justify-between gap-6 pb-8">
        <h2 className="text-[clamp(40px,5.4vw,84px)] font-medium leading-[.95] tracking-[-.045em]" style={{ fontFamily: DISPLAY }}>
          <BlurIn text="Four Formats." className="block" /><BlurIn text="Endless Stories." className="block" delay={180} />
        </h2>
        <p className="max-w-[260px] text-right text-[13px] leading-snug" style={{ fontFamily: SANS }}>Video ads, websites, posters and social posts, each written and designed for your business.</p>
      </div>
      <div className="grid gap-2.5 md:grid-cols-12">{TILES.map((t, i) => <TileCard key={t.n} t={t} i={i} />)}</div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* 3 · Sticky showcase: one sample business per scroll step            */
/* ------------------------------------------------------------------ */
/** The AI demo clip shown for each sample business in the showcase. */
const SHOW_CLIP: Record<string, string> = {
  "home-interiors": "demo/living-room-family", furniture: "demo/furniture-assemble", "health-clinic": "demo/doctor-care",
  portfolio: "demo/wedding-couple", restaurant: "demo/chef-family", cafe: "demo/friends-cafe", fashion: "demo/silk-saree-portrait",
  jewellery: "demo/bride-jewellery",
};

/** A clip that only loads when it is close to being shown and only plays while it is shown. */
function ShowClip({ src, on, near, style }: { src: string; on: boolean; near: boolean; style: CSSProperties }) {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => { const v = ref.current; if (!v) return; if (on) v.play().catch(() => {}); else v.pause(); }, [on]);
  return <video ref={ref} src={near || on ? src : undefined} muted loop playsInline preload={near ? "auto" : "none"} className="absolute inset-0 size-full object-cover" style={style} />;
}

export function Showcase() {
  const [ref, p] = useStickyProgress<HTMLElement>();
  const N = WORK.length;
  const pos = p * (N - 1); // continuous position through the businesses
  const active = Math.round(pos);
  const site = WORK[active];
  return (
    <section id="posters" ref={ref} className="relative" style={{ height: `${N * 60 + 60}vh`, background: PAPER }}>
      <span id="reels" className="absolute top-[40%]" />
      <div className="sticky top-0 grid h-[100svh] gap-2.5 px-3 pb-3 pt-[84px] sm:px-6 lg:grid-cols-2">
        {/* Left: the business, its photo and the facts */}
        <div className="relative hidden overflow-hidden rounded-[20px] bg-[#cfc6b6] lg:block">
          {WORK.map((w, i) => {
            const st: CSSProperties = { opacity: i === active ? 1 : 0, transform: i === active ? "scale(1)" : "scale(1.08)", transition: `opacity .8s ${EASE}, transform 1.4s ${EASE}` };
            const clip = SHOW_CLIP[w.slug];
            return clip
              ? <ShowClip key={w.slug} src={vid(clip)} on={i === active} near={Math.abs(i - pos) < 1.6} style={st} />
              : <img key={w.slug} src={px(PICK[w.slug as PickKey] ?? w.photos[0], 1400)} alt="" className="absolute inset-0 size-full object-cover" style={st} />;
          })}
          <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(0,0,0,.45),transparent_32%,transparent_58%,rgba(0,0,0,.55))]" />
          <p key={site.slug} className="absolute inset-x-0 top-7 text-center text-[clamp(26px,2.4vw,38px)] font-medium tracking-[-.04em] text-white" style={{ fontFamily: DISPLAY, textShadow: "0 2px 24px rgba(0,0,0,.35)", animation: `ed-in .8s ${EASE} both` }}><W w={`${site.name.split(" ")[0]}.`} /></p>
          <div className="absolute inset-x-0 bottom-6 flex flex-col items-center gap-3 text-white">
            <div className="flex items-center gap-1.5">
              <Link href={`/work/${site.slug}`} className="flex items-center gap-1.5 rounded-full bg-white/85 px-3 py-1.5 text-[11px] font-medium uppercase tracking-[.08em] text-black backdrop-blur transition hover:bg-white" style={{ fontFamily: SANS }}><ArrowUpRight className="size-3.5" />Visit site</Link>
              <span className="rounded-full bg-white/85 px-3 py-1.5 text-[11px] font-medium text-black backdrop-blur" style={{ fontFamily: SANS }}>{site.kind}</span>
            </div>
            <p className="flex items-center gap-2 text-[12.5px]" style={{ fontFamily: SANS }}>{site.label}<span className="opacity-60">•</span>{site.city}<span className="opacity-60">•</span>Site, posters & reels</p>
          </div>
        </div>
        {/* Right: the posters on a turning carousel */}
        <div className="relative overflow-hidden rounded-[20px] bg-[#0b0a09] text-white">
          <span className="absolute left-1/2 top-5 z-10 flex -translate-x-1/2 items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5 text-white/85"><span className="size-2 rounded-full border border-white/70" /><Label>Scroll to explore</Label></span>
          {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([x, y], i) => <Plus key={i} aria-hidden className="absolute size-3 text-white/30" style={{ left: `calc(50% + ${x * 34}%)`, top: `calc(50% + ${y * 28}%)` }} strokeWidth={1.2} />)}
          <div className="absolute inset-0 grid place-items-center" style={{ perspective: 1300 }}>
            {WORK.map((w, i) => {
              const d = i - pos;
              const ad = Math.abs(d);
              if (ad > 2.6) return null;
              return (
                <div key={w.slug} className="absolute" style={{ transform: `translateX(calc(${d} * min(340px, 26vw))) translateZ(${-ad * 200}px) rotateY(${-d * 34}deg) scale(${1 - Math.min(0.4, ad * 0.2)})`, opacity: Math.max(0, 1 - ad * 0.5), zIndex: 10 - Math.round(ad), filter: `brightness(${1 - Math.min(0.6, ad * 0.35)})` }}>
                  <div style={{ animation: ad < 0.5 ? "ed-float 6s ease-in-out infinite" : undefined }}>
                    <div className="overflow-hidden rounded-[10px] shadow-[0_40px_80px_-30px_rgba(0,0,0,.9)]"><WorkPosterCard site={w} poster={w.posters[0]} maxHeight={360} photoId={POSTER_PICK[w.slug]} /></div>
                  </div>
                </div>
              );
            })}
          </div>
          <p className="absolute inset-x-0 bottom-12 text-center text-[13px] text-white/60 lg:hidden" style={{ fontFamily: SANS }}>{site.name} · {site.label}</p>
          <div className="absolute inset-x-0 bottom-6 flex justify-center gap-1.5">{WORK.map((w, i) => <span key={w.slug} className="h-1 rounded-full transition-all duration-500" style={{ width: i === active ? 18 : 4, background: i === active ? "#fff" : "rgba(255,255,255,.3)" }} />)}</div>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* 4 · Editorial statement                                             */
/* ------------------------------------------------------------------ */
const STEPS = [
  { icon: MessageSquareText, title: "Tell us once", text: "Share your prices, photos and style in one short chat. Vibly remembers them, so every new post matches.", tint: "#fde7d6", ink: "#c2410c" },
  { icon: CalendarCheck, title: "Post every day", text: "Fresh video ads, posters and posts, ready for Instagram, WhatsApp and Facebook, every single day.", tint: "#fbe3ef", ink: "#be185d" },
  { icon: TrendingUp, title: "Grow every week", text: "More people see you, message you and visit you. Your website brings them all to one place.", tint: "#ebe4fb", ink: "#6d28d9" },
];

export function Statement() {
  const [ref, p] = useProgress<HTMLElement>();
  const show = (i: number): CSSProperties => { const o = Math.min(1, Math.max(0, (p - 0.18 - i * 0.05) * 6)); return { opacity: o, transform: `translateY(${(1 - o) * 24}px)` }; };
  return (
    <section id="story" ref={ref} className="relative scroll-mt-16 overflow-hidden px-4 py-[12vh] sm:px-8">
      <div className="absolute inset-0" style={{ transform: `translateY(${(p - 0.5) * -120}px) scale(1.15)` }}>
        <img src={px(PICK.diningRoom, 1800)} alt="" className="size-full object-cover" />
      </div>
      <div className="absolute inset-0 bg-black/25" />
      <div className="relative mx-auto max-w-[1180px] rounded-[26px] px-5 py-10 sm:px-10 sm:py-14 lg:px-14" style={{ background: PAPER, color: INK, transform: `translateY(${(0.5 - p) * 60}px)` }}>
        {/* one clear sentence */}
        <div className="mx-auto max-w-[820px] text-center" style={show(0)}>
          <h2 className="text-[clamp(32px,4.6vw,64px)] font-medium leading-[1.02] tracking-[-.045em]" style={{ fontFamily: DISPLAY }}>
            Great marketing shouldn&apos;t take <span className="whitespace-nowrap bg-[linear-gradient(90deg,#f97316,#ec4899_55%,#8b5cf6)] bg-clip-text text-transparent">all week.</span>
          </h2>
          <p className="mx-auto mt-4 max-w-[560px] text-[16px] leading-relaxed text-black/60" style={{ fontFamily: SANS }}>
            No designer, no editor, no agency. Vibly makes your video ads, posters and website in one chat, in your own colours.
          </p>
        </div>

        <div className="mt-10 grid items-stretch gap-5 md:grid-cols-[1fr_1.15fr] lg:gap-7">
          {/* the video */}
          <div className="relative min-h-[280px] overflow-hidden rounded-[20px]" style={show(1)}>
            <LoopVideo src={vid("ai/coffee")} className="absolute inset-0 size-full scale-[1.06] object-cover" />
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent p-5 pt-16 text-white" style={{ fontFamily: SANS }}>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-[12px] backdrop-blur"><span className="size-1.5 rounded-full bg-[#4ade80]" />Made with Vibly</span>
              <p className="mt-2 text-[18px] font-medium leading-snug">A café reel, made in minutes.</p>
            </div>
          </div>

          {/* three simple steps */}
          <ol className="flex flex-col gap-3.5" style={{ fontFamily: SANS }}>
            {STEPS.map((st, i) => (
              <li key={st.title} className="flex flex-1 items-start gap-4 rounded-[20px] bg-white p-5 ring-1 ring-black/[.06] transition hover:-translate-y-0.5 hover:shadow-[0_18px_40px_-24px_rgba(0,0,0,.35)] sm:p-6" style={show(2 + i)}>
                <span className="grid size-12 shrink-0 place-items-center rounded-[14px]" style={{ background: st.tint, color: st.ink }}><st.icon className="size-[22px]" /></span>
                <span>
                  <span className="flex items-center gap-2 text-[12px] font-medium uppercase tracking-[.12em] text-black/40">Step {i + 1}</span>
                  <span className="mt-0.5 block text-[22px] font-medium tracking-[-.02em]" style={{ fontFamily: DISPLAY }}>{st.title}</span>
                  <span className="mt-1 block text-[15px] leading-relaxed text-black/60">{st.text}</span>
                </span>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* 5 · Footer                                                          */
/* ------------------------------------------------------------------ */
const FOOT_CLIPS = ["ai/saree", "ai/burger", "hero/rings", "ai/coffee", "ai/beauty"];

/** Footer: a closing call to action with a fan of reels, link columns, and a giant wordmark filled with live AI footage. */
export function EdFooter({ home = true }: { home?: boolean }) {
  const [ref, on] = useInView<HTMLDivElement>(0.25);
  const [wref, won] = useInView<HTMLDivElement>(0.2);
  const cols: [string, [string, string][]][] = [
    ["Create", [["AI video ads", "#videos"], ["Websites", "#sites"], ["Posters", "#posters"], ["Social posts", "#posters"]]],
    ["Sample websites", WORK.map((w) => [w.name, `/work/${w.slug}`] as [string, string])],
    ["Vibly", [["How it works", "#how"], ["FAQ", "#faq"], ["Contact us", "/contact"]]],
  ];
  const link = (l: string, href: string) => {
    const cls = "group inline-flex items-center gap-1.5 transition hover:text-white";
    const inner = <><span className="bg-[linear-gradient(currentColor,currentColor)] bg-[length:0%_1px] bg-left-bottom bg-no-repeat pb-0.5 transition-[background-size] duration-500 group-hover:bg-[length:100%_1px]">{l}</span>{href.startsWith("/work") && <ArrowUpRight className="size-3 opacity-0 transition group-hover:opacity-100" />}</>;
    return href.startsWith("/") ? <Link href={href} className={cls} target={href.startsWith("/work") ? "_blank" : undefined}>{inner}</Link> : <a href={home ? href : `${BASE_PATH}/${href}`} className={cls}>{inner}</a>;
  };
  return (
    <footer className="overflow-hidden bg-[#0b0b0f] px-4 pt-6 text-white sm:px-6" style={{ fontFamily: SANS }}>
      {/* Closing call to action */}
      <div ref={ref} className="relative mx-auto max-w-[1360px] overflow-hidden rounded-[28px] bg-[radial-gradient(120%_120%_at_0%_0%,#2a1640_0%,#120c1c_45%,#0b0b0f_100%)] px-6 py-14 ring-1 ring-white/10 sm:px-12 sm:py-16">
        <div className="pointer-events-none absolute -right-24 -top-24 size-[420px] rounded-full bg-[radial-gradient(circle,rgba(236,72,153,.35),transparent_65%)] blur-2xl" />
        <div className="relative grid items-center gap-12 lg:grid-cols-[1.1fr_1fr]">
          <div>
            <Label className="text-white/50">Your next post is one chat away</Label>
            <h2 className="mt-4 text-[clamp(38px,5.4vw,84px)] font-medium leading-[.92] tracking-[-.055em]">
              <BlurIn text="Videos, posters" className="block" /><BlurIn text="and a website." className="block text-white/55" delay={140} />
            </h2>
            <p className="mt-5 max-w-[440px] text-[15px] leading-relaxed text-white/60">Tell Vibly about your business once. Get scroll-stopping video ads, posters for every platform and a website your customers can find, in minutes.</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/contact" className="group inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-[14px] font-medium text-black transition hover:bg-[#f3efe7]">Contact us <ArrowUpRight className="size-4 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5" /></Link>
              <a href={home ? "#sites" : `${BASE_PATH}/#sites`} className="inline-flex items-center gap-2 rounded-full px-6 py-3 text-[14px] text-white ring-1 ring-white/25 transition hover:bg-white/10">See our websites</a>
            </div>
          </div>
          {/* A fan of reels that spreads as it scrolls in */}
          <div className="relative mx-auto h-[340px] w-full max-w-[460px] sm:h-[400px]">
            {FOOT_CLIPS.map((c, i) => {
              const k = i - 2;
              return (
                <div key={c} className="absolute left-1/2 top-1/2 aspect-[9/16] w-[38%] overflow-hidden rounded-[18px] bg-black shadow-[0_20px_60px_-20px_rgba(0,0,0,.8)] ring-1 ring-white/15 transition duration-[1100ms] hover:z-10 hover:!scale-105"
                  style={{ transform: on ? `translate(-50%,-50%) translateX(${k * 52}%) rotate(${k * 7}deg) translateY(${Math.abs(k) * 6}%)` : "translate(-50%,-50%) scale(.85)", zIndex: 5 - Math.abs(k), opacity: on ? 1 : 0, transitionTimingFunction: EASE, transitionDelay: `${Math.abs(k) * 90}ms` }}>
                  <LoopVideo src={vid(c)} className="size-full object-cover" />
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Links */}
      <div className="mx-auto grid max-w-[1360px] gap-12 px-2 pb-6 pt-16 md:grid-cols-[1.1fr_2.4fr] sm:px-6">
        <div>
          <p className="flex items-center gap-2.5 text-[26px] font-semibold tracking-[-.04em]"><VibMark size={40} />vibly</p>
          <p className="mt-4 max-w-[300px] text-[13.5px] leading-relaxed text-white/50">The AI marketing studio for local businesses in India. Video ads, posters and websites, made in a chat.</p>
          <div className="mt-6 space-y-2 text-[14px] text-white/70">
            <a href={`mailto:${CONTACT.email}`} className="flex items-center gap-2.5 transition hover:text-white"><Mail className="size-4 text-white/40" />{CONTACT.email}</a>
            <a href={`tel:${CONTACT.tel}`} className="flex items-center gap-2.5 transition hover:text-white"><Phone className="size-4 text-white/40" />{CONTACT.phone}</a>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-8 sm:grid-cols-3">
          {cols.map(([h, links]) => (
            <div key={h} className={h === "Sample websites" ? "col-span-2 sm:col-span-1" : ""}>
              <Label className="text-white/40">{h}</Label>
              <ul className="mt-4 space-y-2.5 text-[14px] text-white/70">{links.map(([l, href]) => <li key={l}>{link(l, href)}</li>)}</ul>
            </div>
          ))}
        </div>
      </div>

      {/* Giant wordmark filled with live AI footage */}
      <div ref={wref} className="relative mx-auto max-w-[1360px] select-none overflow-hidden" aria-hidden>
        <LoopVideo src={vid("ai/saree")} className="absolute inset-0 size-full object-cover" />
        <div className="relative flex justify-center bg-black text-[clamp(120px,31vw,460px)] font-semibold leading-[.8] tracking-[-.07em] text-white mix-blend-multiply">
          {"vibly".split("").map((c, i) => (
            <span key={i} className="inline-block pb-[.06em]" style={{ transform: won ? "none" : "translateY(60%)", opacity: won ? 1 : 0, transition: `transform 1.1s ${i * 70}ms ${EASE}, opacity .8s ${i * 70}ms` }}>{c}</span>
          ))}
        </div>
      </div>

      <div className="mx-auto flex max-w-[1360px] flex-wrap items-center justify-between gap-3 border-t border-white/10 px-2 py-6 text-[12px] text-white/40 sm:px-6">
        <span>Sample work shows fictional businesses. Photos: <a href="https://www.pexels.com" target="_blank" rel="noreferrer" className="underline hover:text-white">Pexels</a>. AI video clips: <a href="https://pixabay.com" target="_blank" rel="noreferrer" className="underline hover:text-white">Pixabay</a>.</span>
        <span className="flex items-center gap-5">© {new Date().getFullYear()} Vibly<a href="#top" onClick={(e) => { e.preventDefault(); window.scrollTo({ top: 0, behavior: "smooth" }); }} className="rounded-full px-3 py-1 text-white/70 ring-1 ring-white/15 transition hover:bg-white hover:text-black">Back to top ↑</a></span>
      </div>
    </footer>
  );
}

export { BlurIn, W, Label, DISPLAY, SANS };
