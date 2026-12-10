"use client";
/* eslint-disable @next/next/no-img-element */
/**
 * "Websites we've built": the sample sites as a deck of cards that stack as you scroll.
 * Each card shows a real full-page screenshot of the site scrolling inside a browser window,
 * with what the site includes and a link to the live preview.
 */
import Link from "next/link";
import { useEffect, useRef } from "react";
import { ArrowUpRight, Check, MessageCircle, Smartphone, Zap } from "lucide-react";
import { useInView } from "@/components/work/kit";
import { WORK, type WorkSite } from "@/content/work";
import { BlurIn, Label } from "./editorial";
import { shot } from "./more";

const F = "var(--l-sans)";
const EASE = "cubic-bezier(.2,.75,.2,1)";
const BG = "radial-gradient(60% 40% at 10% 0%, rgba(249,115,22,.16), transparent 70%), radial-gradient(50% 35% at 95% 8%, rgba(139,92,246,.16), transparent 70%), radial-gradient(60% 40% at 50% 100%, rgba(236,72,153,.12), transparent 70%), #ece6dc";

/** What each sample site shows off, in plain words. */
const ABOUT: Record<string, { style: string; has: string[]; tint: string }> = {
  "home-interiors": { style: "Airy and calm, with soft neutrals and big room photos.", has: ["Services with photos", "Step-by-step process", "Free home visit form"], tint: "#efece6" },
  furniture: { style: "A warm catalogue with collections and product cards.", has: ["Product catalogue", "Shop by room", "Store visit details"], tint: "#ece6dc" },
  "health-clinic": { style: "Clean and trustworthy, built around booking.", has: ["Doctors and specialities", "Appointment booking", "Timings and location"], tint: "#e7eef0" },
  portfolio: { style: "Dark, cinematic and image-first.", has: ["Project gallery", "Client list", "Enquiry form"], tint: "#e6e4e1" },
  restaurant: { style: "Moody fine dining with a full menu.", has: ["Menu with prices", "Table booking", "Guest reviews"], tint: "#ede5dc" },
  cafe: { style: "Playful and colourful, made for regulars.", has: ["Menu and specials", "Order on WhatsApp", "Events and hours"], tint: "#f3eadb" },
  fashion: { style: "A bold online store with new arrivals up front.", has: ["Shop by category", "New arrivals", "Bag and checkout"], tint: "#efe6e6" },
  jewellery: { style: "Quiet luxury with cinematic AI video and 3D collection cards.", has: ["Collections and new arrivals", "Store services", "Enquire on WhatsApp"], tint: "#f1e9dc" },
  "play-school": { style: "Warm and playful, built for parents choosing a school.", has: ["Programs by age", "A day at school", "Fees and FAQs"], tint: "#e3eedf" },
  fitness: { style: "Dark, loud and high-energy, made to sell memberships.", has: ["Programs and coaches", "Member results", "Passes and free trial"], tint: "#efe3de" },
};

const PERKS = [
  { icon: Smartphone, title: "Made for phones", text: "Looks right on every screen your customers use." },
  { icon: MessageCircle, title: "WhatsApp & call buttons", text: "One tap to message or call you from any page." },
  { icon: Zap, title: "Your photos, your words", text: "Built from your business details in a short chat." },
];

const host = (s: WorkSite) => `${s.name.toLowerCase().replace(/[^a-z0-9]+/g, "")}.com`;

function SiteCard({ s, i, total }: { s: WorkSite; i: number; total: number }) {
  const a = ABOUT[s.slug];
  return (
    <div className="sticky" style={{ top: `calc(88px + ${i * 14}px)`, zIndex: i + 1 }}>
      <div data-card className="origin-top overflow-hidden rounded-[28px] shadow-[0_-10px_50px_-20px_rgba(60,40,20,.35)] ring-1 ring-black/[.05] will-change-transform" style={{ background: `linear-gradient(160deg, #fff, ${a?.tint ?? "#efe9df"})`, color: "#171512" }}>
        <div className="grid min-h-[min(640px,calc(100svh-150px))] gap-6 p-5 sm:p-8 lg:grid-cols-[.85fr_1.15fr] lg:gap-10 lg:p-10">
          {/* About the site */}
          <div className="flex flex-col">
            <div className="flex items-center justify-between text-[13px] text-black/50">
              <span className="font-medium tabular-nums">{String(i + 1).padStart(2, "0")} / {String(total).padStart(2, "0")}</span>
              <span className="rounded-full bg-black/[.06] px-3 py-1">{s.label} · {s.city}</span>
            </div>
            <span aria-hidden className="mt-6 hidden select-none text-[clamp(96px,11vw,176px)] font-semibold leading-[.8] tracking-[-.07em] text-transparent lg:block" style={{ WebkitTextStroke: "1.5px rgba(23,21,18,.14)", backgroundImage: `linear-gradient(160deg, ${a?.tint ?? "#efe9df"}, transparent)`, WebkitBackgroundClip: "text" }}>{String(i + 1).padStart(2, "0")}</span>
            <h3 className="mt-6 text-[clamp(34px,4.2vw,64px)] font-medium leading-[.95] tracking-[-.045em] lg:mt-auto">{s.name}</h3>
            {a && <p className="mt-3 max-w-[380px] text-[15px] leading-relaxed text-black/60">{a.style}</p>}
            {a && (
              <ul className="mt-5 hidden space-y-2 text-[14px] text-black/75 sm:block">
                {a.has.map((h) => <li key={h} className="flex items-center gap-2.5"><span className="grid size-5 place-items-center rounded-full bg-black text-white"><Check className="size-3" strokeWidth={3} /></span>{h}</li>)}
              </ul>
            )}
            <div className="mt-7 flex flex-wrap gap-2.5">
              <Link href={`/work/${s.slug}`} target="_blank" className="group inline-flex items-center gap-2 rounded-full bg-[#171512] px-5 py-3 text-[14px] font-medium text-white transition hover:-translate-y-0.5 hover:shadow-lg">
                Open live site <ArrowUpRight className="size-4 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </Link>
              <Link href="/contact" className="inline-flex items-center rounded-full px-5 py-3 text-[14px] ring-1 ring-black/15 transition hover:bg-black/5">Make one like this</Link>
            </div>
          </div>

          {/* Browser window with the real page scrolling inside */}
          <Link href={`/work/${s.slug}`} target="_blank" className="group relative block overflow-hidden rounded-[16px] bg-white shadow-[0_30px_70px_-35px_rgba(0,0,0,.5)] ring-1 ring-black/10">
            <div className="flex items-center gap-2 border-b border-black/[.06] bg-[#f7f5f1] px-3.5 py-2.5">
              <span className="flex gap-1.5">{["#ff5f57", "#febc2e", "#28c840"].map((c) => <span key={c} className="size-2.5 rounded-full" style={{ background: c }} />)}</span>
              <span className="mx-auto max-w-[70%] truncate rounded-full bg-white px-3 py-1 text-[11px] text-black/50 ring-1 ring-black/[.06]">{host(s)}</span>
            </div>
            <div className="relative h-[clamp(300px,52svh,520px)] overflow-hidden bg-[#f4f2ee]">
              <img src={shot(s.slug)} alt={`${s.name}: full page`} loading="lazy" className="w-full group-hover:[animation-play-state:paused]"
                style={{ animation: `lp-scrollpage 22s ${i * -3}s ease-in-out infinite alternate`, ["--vh" as string]: "clamp(300px,52svh,520px)" }} />
              <span className="absolute bottom-4 right-4 flex translate-y-2 items-center gap-1.5 rounded-full bg-black/85 px-3.5 py-2 text-[12px] font-medium text-white opacity-0 backdrop-blur transition duration-500 group-hover:translate-y-0 group-hover:opacity-100">Open live preview <ArrowUpRight className="size-3.5" /></span>
            </div>
          </Link>
        </div>
      </div>
    </div>
  );
}

export function Sites() {
  const deck = useRef<HTMLDivElement>(null);

  // As each card is covered by the next one, it shrinks back and dims a little, like a deck.
  useEffect(() => {
    let raf = 0;
    const tick = () => {
      raf = 0;
      const cards = [...(deck.current?.querySelectorAll<HTMLElement>("[data-card]") ?? [])];
      cards.forEach((c, k) => {
        const next = cards[k + 1];
        if (!next) return;
        const h = c.offsetHeight || 1;
        const t = Math.min(1, Math.max(0, (c.getBoundingClientRect().top + h - next.getBoundingClientRect().top) / h));
        c.style.transform = `scale(${1 - t * 0.06})`;
        c.style.filter = `brightness(${1 - t * 0.12})`;
      });
    };
    const on = () => { if (!raf) raf = requestAnimationFrame(tick); };
    tick();
    window.addEventListener("scroll", on, { passive: true });
    window.addEventListener("resize", on);
    return () => { window.removeEventListener("scroll", on); window.removeEventListener("resize", on); cancelAnimationFrame(raf); };
  }, []);

  return (
    <section id="sites" className="scroll-mt-16 px-3 pb-24 pt-24 text-[#171512] sm:px-6 sm:pb-28 sm:pt-28" style={{ background: BG, fontFamily: F }}>
      <div className="mx-auto max-w-[1320px]">
        <div className="grid items-end gap-8 px-1 lg:grid-cols-[1.1fr_1fr]">
          <div>
            <Label className="text-black/50">Websites</Label>
            <h2 className="mt-4 text-[clamp(38px,5.4vw,84px)] font-medium leading-[.92] tracking-[-.05em]">
              <BlurIn text="Not just videos." className="block" /><BlurIn text="Your website, too." className="block bg-[linear-gradient(90deg,#f97316,#ec4899_50%,#8b5cf6)] bg-clip-text text-transparent" delay={160} />
            </h2>
          </div>
          <p className="max-w-[460px] text-[15.5px] leading-relaxed text-black/60 lg:pb-2">Ten websites Vibly made for sample businesses, each in its own style. Every one is a real, working site: scroll on to see them all, or open any of them live.</p>
        </div>

        <div className="mt-10 grid gap-3 px-1 sm:grid-cols-3">
          {PERKS.map((p, i) => <Perk key={p.title} p={p} i={i} />)}
        </div>

        <div ref={deck} className="mt-14 space-y-[12vh]">
          {WORK.map((s, i) => <SiteCard key={s.slug} s={s} i={i} total={WORK.length} />)}
        </div>

        <div className="mt-20 flex flex-col items-center gap-4 text-center">
          <p className="text-[clamp(22px,2.4vw,32px)] font-medium tracking-[-.03em]">Want one like these for your business?</p>
          <Link href="/contact" className="group inline-flex items-center gap-2 rounded-full bg-[#171512] px-7 py-3.5 text-[15px] font-medium text-white transition hover:-translate-y-0.5">Build my website <ArrowUpRight className="size-4 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5" /></Link>
        </div>
      </div>
    </section>
  );
}

function Perk({ p, i }: { p: (typeof PERKS)[number]; i: number }) {
  const [ref, on] = useInView<HTMLDivElement>(0.3);
  const Icon = p.icon;
  return (
    <div ref={ref} className="flex items-start gap-3.5 rounded-[18px] bg-white/70 p-5 ring-1 ring-black/[.05] backdrop-blur" style={{ opacity: on ? 1 : 0, transform: on ? "none" : "translateY(20px)", transition: `opacity .8s ${EASE} ${i * 120}ms, transform .9s ${EASE} ${i * 120}ms` }}>
      <span className="grid size-10 shrink-0 place-items-center rounded-[12px] bg-[#171512] text-white"><Icon className="size-[18px]" /></span>
      <div><p className="text-[15px] font-medium tracking-[-.01em]">{p.title}</p><p className="mt-1 text-[13px] leading-snug text-black/55">{p.text}</p></div>
    </div>
  );
}
