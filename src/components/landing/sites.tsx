"use client";
/* eslint-disable @next/next/no-img-element */
/**
 * "Websites we've built" — the seven sample sites, each as a browser window that scrolls through a
 * miniature of the real page (same photos, fonts, colours and copy) on hover, with a link to open it.
 */
import Link from "next/link";
import { ArrowUpRight, Globe, MessageCircle, Smartphone, Zap } from "lucide-react";
import { useInView } from "@/components/work/kit";
import { WORK, px, type WorkSite } from "@/content/work";
import { BlurIn, INK, Label, PAPER } from "./editorial";

const F = "var(--l-sans)";
const EASE = "cubic-bezier(.2,.75,.2,1)";
// 7 cards on a 6-column grid: 2 large, 3 medium, 2 large.
const SPANS = ["lg:col-span-3", "lg:col-span-3", "lg:col-span-2", "lg:col-span-2", "lg:col-span-2", "lg:col-span-3", "lg:col-span-3"];

/** A miniature of the site's real home page, drawn from its own content. */
function MiniPage({ s }: { s: WorkSite }) {
  const t = s.theme;
  return (
    <div className="w-full" style={{ background: t.bg, color: t.ink, fontFamily: t.body }}>
      <div className="flex items-center justify-between px-5 py-3 text-[10px]" style={{ color: t.ink }}>
        <span className="text-[13px] font-semibold" style={{ fontFamily: t.heading }}>{s.name}</span>
        <span className="hidden gap-3 opacity-70 sm:flex"><span>About</span><span>{s.itemsTitle.split(" ").slice(-1)[0]}</span><span>Contact</span></span>
      </div>
      <div className="relative mx-3 h-[230px] overflow-hidden rounded-[10px]">
        <img src={px(s.photos[0], 900)} alt="" loading="lazy" className="absolute inset-0 size-full object-cover" />
        <div className="absolute inset-0 bg-[linear-gradient(0deg,rgba(0,0,0,.6),rgba(0,0,0,.05)_60%)]" />
        <p className="absolute bottom-4 left-4 right-4 text-[22px] leading-[1.02] text-white" style={{ fontFamily: t.heading, textTransform: t.upper ? "uppercase" : undefined }}>
          {s.title[0]}<span style={{ fontStyle: t.italic ? "italic" : undefined }}>{s.title[1]}</span>{s.title[2]}
        </p>
      </div>
      <div className="px-5 pt-4">
        <p className="text-[10.5px] leading-snug opacity-75">{s.intro}</p>
        <span className="mt-3 inline-block rounded-full px-3 py-1.5 text-[10px] font-medium" style={{ background: t.accent, color: t.dark ? "#000" : "#fff" }}>{s.cta}</span>
      </div>
      <p className="px-5 pt-5 text-[14px]" style={{ fontFamily: t.heading }}>{s.itemsTitle}</p>
      <div className="grid grid-cols-2 gap-2 px-3 pt-2">
        {s.items.map((it) => (
          <div key={it.name} className="overflow-hidden rounded-[8px]" style={{ background: t.soft }}>
            <img src={px(s.photos[it.photo % s.photos.length], 400)} alt="" loading="lazy" className="h-[80px] w-full object-cover" />
            <div className="p-2 text-[9.5px]"><b className="block">{it.name}</b>{it.price && <span className="opacity-70">{it.price}</span>}</div>
          </div>
        ))}
      </div>
      <div className="mx-3 my-4 rounded-[10px] p-4 text-[10px]" style={{ background: t.dark ? "rgba(255,255,255,.06)" : "rgba(0,0,0,.05)" }}>
        <p className="text-[13px]" style={{ fontFamily: t.heading }}>{s.about.title}</p>
        <div className="mt-2 flex gap-4">{s.about.stats.map(([a, b]) => <span key={b}><b className="block text-[13px]">{a}</b><span className="opacity-60">{b}</span></span>)}</div>
      </div>
    </div>
  );
}

function SiteCard({ s, i }: { s: WorkSite; i: number }) {
  const [ref, on] = useInView<HTMLDivElement>(0.15);
  const big = SPANS[i].includes("3");
  return (
    <div ref={ref} className={`${SPANS[i]} md:col-span-1`} style={{ opacity: on ? 1 : 0, transform: on ? "none" : "translateY(50px) scale(.97)", transition: `opacity .9s ${EASE} ${(i % 3) * 110}ms, transform 1.1s ${EASE} ${(i % 3) * 110}ms` }}>
      <Link href={`/work/${s.slug}`} target="_blank" className="group block">
        {/* browser window */}
        <div className="overflow-hidden rounded-[16px] bg-white shadow-[0_30px_60px_-35px_rgba(40,30,20,.45)] ring-1 ring-black/[.06] transition duration-500 group-hover:-translate-y-1.5 group-hover:shadow-[0_40px_70px_-30px_rgba(40,30,20,.55)]">
          <div className="flex items-center gap-2 border-b border-black/[.06] bg-[#f7f5f1] px-3.5 py-2.5">
            <span className="flex gap-1.5">{["#ff5f57", "#febc2e", "#28c840"].map((c) => <span key={c} className="size-2.5 rounded-full" style={{ background: c }} />)}</span>
            <span className="mx-auto flex max-w-[70%] items-center gap-1.5 truncate rounded-full bg-white px-3 py-1 text-[11px] text-black/50 ring-1 ring-black/[.06]"><Globe className="size-3 shrink-0" />{s.name.toLowerCase().replace(/[^a-z0-9]+/g, "")}.com</span>
          </div>
          <div className={`relative overflow-hidden ${big ? "h-[clamp(260px,26vw,380px)]" : "h-[clamp(240px,22vw,320px)]"}`} style={{ background: s.theme.bg }}>
            {/* the page scrolls inside the window on hover, like a visitor reading it */}
            <div className="transition-transform duration-[4s] ease-in-out group-hover:-translate-y-[calc(100%-var(--h))]" style={{ ["--h" as string]: big ? "clamp(260px,26vw,380px)" : "clamp(240px,22vw,320px)" }}>
              <MiniPage s={s} />
            </div>
            <span className="absolute bottom-3 right-3 flex translate-y-2 items-center gap-1.5 rounded-full bg-black/80 px-3 py-1.5 text-[11.5px] font-medium text-white opacity-0 backdrop-blur transition duration-500 group-hover:translate-y-0 group-hover:opacity-100">Open live preview <ArrowUpRight className="size-3.5" /></span>
          </div>
        </div>
        {/* caption */}
        <div className="mt-3.5 flex items-start justify-between gap-3 px-1">
          <div>
            <p className="text-[17px] font-medium tracking-[-.02em]">{s.name}</p>
            <p className="text-[13px] text-black/55">{s.label} · {s.city}</p>
          </div>
          <span className="mt-0.5 flex shrink-0 items-center gap-1 rounded-full border border-black/15 px-3 py-1.5 text-[12px] transition group-hover:border-black group-hover:bg-black group-hover:text-white">Preview <ArrowUpRight className="size-3.5" /></span>
        </div>
      </Link>
    </div>
  );
}

const PERKS = [
  { icon: Smartphone, title: "Made for phones", text: "Looks right on every screen your customers use." },
  { icon: MessageCircle, title: "WhatsApp & call buttons", text: "One tap to message or call you from any page." },
  { icon: Zap, title: "Your photos, your words", text: "Built from your business details in a short chat." },
];

export function Sites() {
  return (
    <section id="sites" className="scroll-mt-16 px-4 py-24 sm:px-8 sm:py-28" style={{ background: PAPER, color: INK, fontFamily: F }}>
      <div className="mx-auto max-w-[1320px]">
        <div className="grid items-end gap-8 lg:grid-cols-[1.1fr_1fr]">
          <div>
            <Label className="text-black/50">Websites</Label>
            <h2 className="mt-4 text-[clamp(38px,5.4vw,84px)] font-medium leading-[.92] tracking-[-.05em]">
              <BlurIn text="Not just videos." className="block" /><BlurIn text="Your website, too." className="block" delay={160} />
            </h2>
          </div>
          <div className="lg:pb-2">
            <p className="max-w-[460px] text-[15.5px] leading-relaxed text-black/65">Here are seven websites Vibly made for sample businesses. Each one is a real, working site. Hover to scroll through it, or open the live preview.</p>
          </div>
        </div>

        <div className="mt-10 grid gap-3 sm:grid-cols-3">
          {PERKS.map((p, i) => <Perk key={p.title} p={p} i={i} />)}
        </div>

        <div className="mt-14 grid gap-x-6 gap-y-12 md:grid-cols-2 lg:grid-cols-6">
          {WORK.map((s, i) => <SiteCard key={s.slug} s={s} i={i} />)}
        </div>

        <div className="mt-16 flex flex-col items-center gap-4 text-center">
          <p className="text-[clamp(22px,2.4vw,32px)] font-medium tracking-[-.03em]">Want one like these for your business?</p>
          <Link href="/signup" className="group inline-flex items-center gap-2 rounded-full bg-[#171512] px-7 py-3.5 text-[15px] font-medium text-white transition hover:-translate-y-0.5">Build my website <ArrowUpRight className="size-4 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5" /></Link>
        </div>
      </div>
    </section>
  );
}

function Perk({ p, i }: { p: (typeof PERKS)[number]; i: number }) {
  const [ref, on] = useInView<HTMLDivElement>(0.3);
  const Icon = p.icon;
  return (
    <div ref={ref} className="flex items-start gap-3.5 rounded-[18px] bg-[#fbf9f5] p-5" style={{ opacity: on ? 1 : 0, transform: on ? "none" : "translateY(20px)", transition: `opacity .8s ${EASE} ${i * 120}ms, transform .9s ${EASE} ${i * 120}ms` }}>
      <span className="grid size-10 shrink-0 place-items-center rounded-[12px] bg-[#171512] text-white"><Icon className="size-[18px]" /></span>
      <div><p className="text-[15px] font-medium tracking-[-.01em]">{p.title}</p><p className="mt-1 text-[13px] leading-snug text-black/55">{p.text}</p></div>
    </div>
  );
}
