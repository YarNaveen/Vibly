"use client";
/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { ArrowLeft, ArrowRight, ArrowUpRight, Clock, MapPin, Phone, Quote, Star } from "lucide-react";
import { px, type WorkSite } from "@/content/work";
import { ReelAd } from "./media";

/** Fades sections in as they scroll into view. */
function Reveal({ children, className = "", delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const [on, setOn] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setOn(true); io.disconnect(); } }, { threshold: 0.12 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return <div ref={ref} className={className} style={{ opacity: on ? 1 : 0, transform: on ? "none" : "translateY(28px)", transition: `opacity .9s ${delay}ms cubic-bezier(.2,.7,.2,1), transform .9s ${delay}ms cubic-bezier(.2,.7,.2,1)` }}>{children}</div>;
}

export function DemoSite({ site }: { site: WorkSite }) {
  const t = site.theme;
  const P = (i: number, w = 1400) => px(site.photos[i % site.photos.length], w);
  const H: CSSProperties = { fontFamily: t.heading, textTransform: t.upper ? "uppercase" : undefined, letterSpacing: t.upper ? "0.01em" : "-0.02em" };
  const line = t.dark ? "rgba(255,255,255,.12)" : "rgba(0,0,0,.1)";
  const em = (w: string) => t.italic ? <em className="font-normal italic" style={{ color: t.accent }}>{w}</em> : <span style={{ color: t.accent }}>{w}</span>;
  const btn = "inline-flex items-center gap-2 rounded-full px-6 py-3.5 text-[14.5px] font-medium transition hover:-translate-y-0.5";

  return (
    <div style={{ background: t.bg, color: t.ink, fontFamily: t.body }} className="min-h-screen">
      {/* Vibly sample bar */}
      <div className="sticky top-0 z-50 flex items-center justify-between gap-3 bg-[#111] px-4 py-2 text-[12.5px] text-white/85">
        <Link href="/#work" className="flex items-center gap-1.5 hover:text-white"><ArrowLeft className="size-3.5" /> Back to Vibly</Link>
        <span className="hidden sm:block">Sample website for a {site.label.toLowerCase()} · made with <b className="text-white">Vibly</b></span>
        <Link href="/signup" className="rounded-full bg-white px-3 py-1 font-medium text-[#111]">Make mine</Link>
      </div>

      {/* Nav */}
      <header className="absolute inset-x-0 top-[37px] z-40">
        <div className="mx-auto flex max-w-[1280px] items-center justify-between px-6 py-5" style={{ color: site.layout === "editorial" ? "#fff" : t.ink }}>
          <span className="text-[22px] font-semibold" style={H}>{site.name}</span>
          <nav className="hidden items-center gap-8 text-[14px] opacity-90 md:flex">
            <a href="#about">About</a><a href="#items">{site.itemsTitle}</a><a href="#reels">Videos</a><a href="#contact">Contact</a>
          </nav>
          <a href="#contact" className="rounded-full border px-4 py-2 text-[13.5px]" style={{ borderColor: site.layout === "editorial" ? "rgba(255,255,255,.5)" : line }}>{site.cta}</a>
        </div>
      </header>

      {/* Hero */}
      {site.layout === "editorial" && (
        <section className="relative flex h-[92vh] min-h-[640px] items-end overflow-hidden">
          <img src={P(0, 2000)} alt="" className="hero-zoom absolute inset-0 size-full object-cover" />
          <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(0,0,0,.35),rgba(0,0,0,.15)_40%,rgba(0,0,0,.7))]" />
          <div className="relative mx-auto w-full max-w-[1280px] px-6 pb-16 text-white">
            <p className="mb-4 text-[13px] uppercase tracking-[0.3em] opacity-80">{site.label} · {site.city}</p>
            <h1 className="max-w-[980px] text-[clamp(48px,8vw,118px)] font-medium leading-[0.95]" style={H}>{site.title[0]}{t.italic ? <em className="font-normal italic" style={{ color: t.accent }}>{site.title[1]}</em> : site.title[1]}{site.title[2]}</h1>
            <div className="mt-8 flex flex-wrap items-end justify-between gap-6">
              <p className="max-w-[460px] text-[16px] leading-relaxed text-white/85">{site.intro}</p>
              <a href="#contact" className={btn} style={{ background: t.accent, color: "#fff" }}>{site.cta}<ArrowUpRight className="size-4" /></a>
            </div>
          </div>
        </section>
      )}
      {site.layout === "split" && (
        <section className="mx-auto grid max-w-[1280px] items-center gap-10 px-6 pb-16 pt-36 lg:grid-cols-[1.05fr_1fr]">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-[12.5px]" style={{ background: t.soft }}><Star className="size-3.5" style={{ color: t.accent }} fill={t.accent} /> 4.9 rating · {site.city}</span>
            <h1 className="mt-6 text-[clamp(44px,6.2vw,88px)] font-semibold leading-[1]" style={H}>{site.title[0]}{em(site.title[1])}{site.title[2]}</h1>
            <p className="mt-6 max-w-[500px] text-[17px] leading-relaxed" style={{ color: t.muted }}>{site.intro}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a href="#contact" className={btn} style={{ background: t.accent, color: "#fff" }}>{site.cta}<ArrowRight className="size-4" /></a>
              <a href="#items" className={btn} style={{ background: t.soft }}>{site.itemsTitle}</a>
            </div>
          </div>
          <div className="relative h-[560px]">
            <img src={P(0)} alt="" className="absolute right-0 top-0 h-[480px] w-[82%] rounded-[32px] object-cover shadow-2xl" />
            <img src={P(1, 700)} alt="" className="float-y absolute bottom-0 left-0 h-[250px] w-[46%] rounded-[24px] border-[6px] object-cover shadow-2xl" style={{ borderColor: t.bg }} />
            <div className="float-y-slow absolute right-6 top-8 rounded-2xl px-4 py-3 text-[13px] shadow-xl" style={{ background: t.bg }}><b className="block text-[20px]" style={{ ...H, color: t.accent }}>{site.about.stats[0][0]}</b>{site.about.stats[0][1]}</div>
          </div>
        </section>
      )}
      {site.layout === "bold" && (
        <section className="pt-32">
          <div className="mx-auto max-w-[1280px] px-6">
            <h1 className="text-center text-[clamp(64px,15vw,230px)] font-normal leading-[0.85]" style={{ ...H, letterSpacing: "-0.03em" }}>{site.name.split(" ")[0]}{site.name.split(" ").length > 1 && <span style={{ color: t.accent }}> {site.name.split(" ").slice(1).join(" ")}</span>}</h1>
            <div className="mt-8 grid items-end gap-6 md:grid-cols-[1fr_auto]">
              <p className="max-w-[520px] text-[clamp(20px,2.2vw,30px)] leading-tight" style={H}>{site.title[0]}{em(site.title[1])}{site.title[2]}</p>
              <a href="#items" className={btn} style={{ background: t.ink, color: t.bg }}>{site.cta}<ArrowRight className="size-4" /></a>
            </div>
          </div>
          <div className="mt-10 grid grid-cols-2 gap-2 px-2 md:grid-cols-4">
            {[0, 1, 2, 3].map((i) => <img key={i} src={P(i, 900)} alt="" className={`h-[52vh] min-h-[340px] w-full object-cover ${i % 2 ? "md:translate-y-10" : ""}`} />)}
          </div>
        </section>
      )}

      {/* Marquee */}
      <div className="mt-16 overflow-hidden border-y py-5" style={{ borderColor: line }}>
        <div className="marquee flex w-max gap-12 whitespace-nowrap text-[clamp(22px,3vw,38px)]" style={H}>
          {[...site.marquee, ...site.marquee].map((m, i) => <span key={i} className="flex items-center gap-12">{m}<span style={{ color: t.accent }}>✦</span></span>)}
        </div>
      </div>

      {/* About */}
      <section id="about" className="mx-auto grid max-w-[1280px] gap-12 px-6 py-24 lg:grid-cols-2">
        <Reveal className="grid grid-cols-2 gap-4">
          <img src={P(2, 800)} alt="" className="h-[420px] w-full rounded-[24px] object-cover" />
          <img src={P(3, 800)} alt="" className="mt-16 h-[420px] w-full rounded-[24px] object-cover" />
        </Reveal>
        <Reveal delay={120} className="flex flex-col justify-center">
          <p className="text-[13px] uppercase tracking-[0.25em]" style={{ color: t.accent }}>About us</p>
          <h2 className="mt-4 text-[clamp(36px,4.4vw,62px)] font-medium leading-[1.02]" style={H}>{site.about.title}</h2>
          <p className="mt-6 max-w-[520px] text-[17px] leading-relaxed" style={{ color: t.muted }}>{site.about.text}</p>
          <div className="mt-10 grid grid-cols-3 gap-4 border-t pt-8" style={{ borderColor: line }}>
            {site.about.stats.map(([n, l]) => <div key={l}><p className="text-[clamp(26px,3vw,40px)]" style={H}>{n}</p><p className="mt-1 text-[13px]" style={{ color: t.muted }}>{l}</p></div>)}
          </div>
        </Reveal>
      </section>

      {/* Items */}
      <section id="items" className="py-24" style={{ background: t.soft }}>
        <div className="mx-auto max-w-[1280px] px-6">
          <Reveal className="flex flex-wrap items-end justify-between gap-4">
            <h2 className="text-[clamp(36px,5vw,72px)] font-medium leading-none" style={H}>{site.itemsTitle}</h2>
            <a href="#contact" className="flex items-center gap-2 text-[15px] underline underline-offset-4">{site.cta}<ArrowUpRight className="size-4" /></a>
          </Reveal>
          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {site.items.map((it, i) => (
              <Reveal key={it.name} delay={i * 90}>
                <div className="group">
                  <div className="overflow-hidden rounded-[22px]"><img src={P(it.photo, 800)} alt={it.name} className="aspect-[4/5] w-full object-cover transition duration-700 group-hover:scale-105" /></div>
                  <div className="mt-4 flex items-start justify-between gap-3">
                    <div className="min-w-0"><p className="text-[19px] font-medium leading-tight" style={H}>{it.name}</p><p className="mt-1 text-[14px]" style={{ color: t.muted }}>{it.text}</p></div>
                    {it.price && <span className="shrink-0 rounded-full px-3 py-1 text-[13px] font-medium" style={{ background: t.bg }}>{it.price}</span>}
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Reels */}
      <section id="reels" className="mx-auto max-w-[1280px] px-6 py-24">
        <Reveal className="grid items-end gap-6 md:grid-cols-[1fr_auto]">
          <div><p className="text-[13px] uppercase tracking-[0.25em]" style={{ color: t.accent }}>Watch</p><h2 className="mt-3 text-[clamp(36px,5vw,68px)] font-medium leading-none" style={H}>See it in {em("motion")}</h2></div>
          <p className="max-w-[360px] text-[15px]" style={{ color: t.muted }}>Short reels we post every week on Instagram and WhatsApp.</p>
        </Reveal>
        <div className="mt-12 grid grid-cols-2 gap-4 md:grid-cols-4">
          {site.reels.map((r, i) => <Reveal key={i} delay={i * 90}><ReelAd site={site} reel={r} /></Reveal>)}
        </div>
      </section>

      {/* Quote */}
      <section className="mx-auto max-w-[1000px] px-6 py-20 text-center">
        <Reveal>
          <Quote className="mx-auto size-10" style={{ color: t.accent }} />
          <p className="mt-6 text-[clamp(26px,3.4vw,44px)] leading-[1.2]" style={{ ...H, textTransform: "none" }}>“{site.quote.text}”</p>
          <p className="mt-6 text-[14px]" style={{ color: t.muted }}>{site.quote.who}</p>
        </Reveal>
      </section>

      {/* Gallery */}
      <section className="px-2 pb-24">
        <div className="grid grid-cols-2 gap-2 md:grid-cols-4">
          {[4, 5, 6, 7].map((i, k) => <Reveal key={i} delay={k * 80}><img src={P(i, 900)} alt="" className="aspect-square w-full rounded-[18px] object-cover" /></Reveal>)}
        </div>
      </section>

      {/* Contact */}
      <section id="contact" className="relative overflow-hidden">
        <img src={P(site.photos.length > 8 ? 8 : 1, 2000)} alt="" className="absolute inset-0 size-full object-cover" />
        <div className="absolute inset-0 bg-black/60" />
        <div className="relative mx-auto grid max-w-[1280px] gap-10 px-6 py-28 text-white lg:grid-cols-[1.2fr_1fr]">
          <div>
            <h2 className="text-[clamp(44px,6vw,92px)] font-medium leading-[0.95]" style={H}>{site.cta}</h2>
            <a href={`tel:${site.contact.phone.replace(/\s/g, "")}`} className={`${btn} mt-8`} style={{ background: t.accent, color: "#fff" }}>Call {site.contact.phone}<ArrowUpRight className="size-4" /></a>
          </div>
          <div className="space-y-5 self-end text-[15px]">
            <p className="flex gap-3"><MapPin className="mt-0.5 size-5 shrink-0" />{site.contact.address}</p>
            <p className="flex gap-3"><Clock className="mt-0.5 size-5 shrink-0" />{site.contact.hours}</p>
            <p className="flex gap-3"><Phone className="mt-0.5 size-5 shrink-0" />{site.contact.phone}</p>
          </div>
        </div>
      </section>

      <footer className="mx-auto flex max-w-[1280px] flex-wrap items-center justify-between gap-3 px-6 py-8 text-[13px]" style={{ color: t.muted }}>
        <span style={H} className="text-[18px]">{site.name}</span>
        <span>Sample website made with <Link href="/" className="underline">Vibly</Link> · Photos & video: Pexels</span>
      </footer>
    </div>
  );
}
