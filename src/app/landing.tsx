"use client";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import {
  ArrowUpRight, ArrowUp, Camera, ThumbsUp, MessageCircle, PlaySquare, Play, Clock, Check, Plus, Gem, UtensilsCrossed, Shirt,
  Building2, Dumbbell, Scissors, Store, Clapperboard, Brain, CalendarDays, ShieldCheck, Mic, Languages, Sparkles,
} from "lucide-react";
import { PosterCanvas, SAMPLE_DATA, type FormatId } from "@/components/poster/engine";
import { SAMPLES, svgUrl } from "./showcase";

/* ------------------------------------------------------------------ */
/* Content                                                             */
/* ------------------------------------------------------------------ */
const NAV = [{ href: "#services", label: "Services" }, { href: "#benefits", label: "Benefits" }, { href: "#work", label: "Work" }, { href: "#pricing", label: "Pricing" }, { href: "#faq", label: "FAQ" }];

const SERVICES = [
  { n: "01", title: "AI Poster Design", text: "Offer, festival and product posters with your exact prices and contact details. Every social size from one design.", icons: [Camera, ThumbsUp, MessageCircle], wide: true },
  { n: "02", title: "AI Video Production", text: "Short promo reels built from your real product photos. Script, scenes, music, captions and voice-over.", icons: [Clapperboard] },
  { n: "03", title: "Strategy & Business Memory", text: "It learns your shop, products and customers once, then plans the right campaign for each season.", icons: [Brain] },
  { n: "04", title: "Scheduling & Publishing", text: "A monthly content calendar with captions and hashtags. Approve it and it posts to Instagram and Facebook for you.", icons: [CalendarDays, Camera, ThumbsUp], wide: true },
];

const FAQS = [
  { q: "What do I need to get started?", a: "Just your business name and a few photos of your products. The AI assistant asks you everything else in a short chat: what you sell, where you are, who your customers are and which platforms you use." },
  { q: "Will the AI make up prices or offers?", a: "No. Prices, discounts, phone numbers and offer dates come only from what you confirm. A quality check flags anything that doesn't match your business profile before you download or publish." },
  { q: "Can I use it in Hindi, Telugu or other languages?", a: "Yes. You can chat in English, Hindi, Telugu, Tamil and more, by typing or by voice, and choose the language for your posters, captions and voice-overs." },
  { q: "Does it work on WhatsApp?", a: "Yes. Connect your WhatsApp number and send messages or product photos to your assistant just like you would to a designer." },
  { q: "Can I edit what the AI creates?", a: "Everything is editable. Change text, colours, fonts and layout in the poster editor, rearrange video scenes, or ask the AI for a revision in plain words." },
  { q: "How do credits work?", a: "Each package includes credits. Posters, AI images and video clips each use a set number of credits, shown before you create anything. Failed generations are refunded automatically." },
];

const PLANS = [
  { badge: "Pay as you go", name: "Starter Campaign", desc: "One campaign for a single offer", price: "₹499", per: "/campaign", cta: "Get started", items: ["2 promotional posters", "1 short promo video", "2 captions with hashtags", "1 revision round", "All social sizes"] },
  { badge: "Most popular", name: "Business Growth", desc: "Steady marketing every month", price: "₹1,499", per: "/month", cta: "Subscribe", items: ["8 posters", "2 short videos", "Captions & hashtags", "Monthly content calendar", "2 revision rounds", "Instagram & Facebook publishing"] },
  { badge: "For busy shops", name: "Marketing Pro", desc: "Full social presence, done for you", price: "₹3,999", per: "/month", cta: "Subscribe", items: ["12 posters", "4 videos", "Stories & captions", "Monthly strategy", "Priority revisions", "WhatsApp assistant"] },
];

const ASKS = [
  { who: "Jewellery shop", icon: Gem, text: "Make a Diwali poster for our bridal collection. 15% off making charges till 31 October." },
  { who: "Restaurant", icon: UtensilsCrossed, text: "I need a weekend biryani reel for Instagram with our family pack price of ₹899." },
  { who: "Boutique", icon: Shirt, text: "End of season sale on sarees and lehengas, up to 40% off. Posters in Telugu please." },
  { who: "Gym", icon: Dumbbell, text: "Plan next month's posts. We're launching an 8-week transformation challenge." },
  { who: "Salon", icon: Scissors, text: "Create a bridal glow package poster and a story for our pre-bridal sessions." },
  { who: "Real estate", icon: Building2, text: "Site visit weekend for our 3 BHK lake-view homes. Need a video tour from these photos." },
  { who: "Kirana store", icon: Store, text: "Festive combo offers poster for WhatsApp status. Free home delivery within 3 km." },
];

const INDUSTRY_MARKS = [
  { t: "Royal Jewellers", f: "var(--font-playfair)", w: 700 }, { t: "Spice Route", f: "var(--font-poppins)", w: 800 },
  { t: "Vastra", f: "var(--font-cormorant)", w: 600, i: true }, { t: "IRON TEMPLE", f: "var(--font-bebas)", w: 400 },
  { t: "Bloom Studio", f: "var(--font-montserrat)", w: 700 }, { t: "Skyline Homes", f: "var(--font-jakarta)", w: 800 },
  { t: "Chai Point", f: "var(--font-poppins)", w: 600 }, { t: "Lotus Spa", f: "var(--font-cormorant)", w: 700 },
];

/* ------------------------------------------------------------------ */
/* Small building blocks                                               */
/* ------------------------------------------------------------------ */
function useReveal(root: React.RefObject<HTMLElement | null>) {
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    el.querySelectorAll(".reveal").forEach((n) => io.observe(n));
    return () => io.disconnect();
  }, [root]);
}

function ArrowPill({ href, children, tone = "accent", className = "" }: { href: string; children: ReactNode; tone?: "accent" | "dark" | "light"; className?: string }) {
  const styles = {
    accent: "bg-[var(--l-accent)] text-white",
    dark: "bg-[#363837] text-white",
    light: "bg-[var(--l-line)] text-[var(--l-ink)]",
  }[tone];
  const circle = tone === "light" ? "bg-[var(--l-ink)] text-white" : tone === "dark" ? "bg-white text-[var(--l-ink)]" : "bg-white/25 text-white";
  return (
    <Link href={href} className={`group inline-flex items-center gap-4 rounded-full py-2 pl-6 pr-2 text-[16px] font-medium transition hover:-translate-y-0.5 hover:shadow-lg ${styles} ${className}`}>
      {children}
      <span className={`grid size-10 place-items-center rounded-full transition duration-300 group-hover:rotate-45 ${circle}`}><ArrowUpRight className="size-5" /></span>
    </Link>
  );
}

function SectionHead({ label, title, n, dark }: { label: string; title: ReactNode; n: string; dark?: boolean }) {
  return (
    <div className="reveal grid grid-cols-[1fr_auto] items-start gap-6 md:grid-cols-[200px_1fr_auto]">
      <p className={`flex items-center gap-3 pt-4 text-sm font-medium ${dark ? "text-white/70" : "text-[var(--l-body)]"}`}><span className={`h-px w-10 ${dark ? "bg-white/40" : "bg-[var(--l-body)]"}`} />{label}</p>
      <h2 className={`order-last col-span-2 text-[40px] font-medium leading-[1.05] md:order-none md:col-span-1 md:text-[68px] ${dark ? "text-white" : ""}`}>{title}</h2>
      <p className={`pt-4 text-sm ${dark ? "text-white/60" : "text-[var(--l-body)]"}`}>({n})</p>
    </div>
  );
}

const PLATFORM_TILES = [
  { icon: Camera, bg: "linear-gradient(135deg,#feda75,#d62976 50%,#4f5bd5)", r: "-8deg" },
  { icon: ThumbsUp, bg: "#1877f2", r: "4deg" },
  { icon: MessageCircle, bg: "#25d366", r: "-3deg" },
  { icon: PlaySquare, bg: "#ff0033", r: "8deg" },
];

function PlatformTiles({ size = 56 }: { size?: number }) {
  return (
    <span className="mx-2 inline-flex translate-y-[-0.08em] align-middle">
      {PLATFORM_TILES.map((t, i) => (
        <span key={i} className="tile-pop -ml-2 grid place-items-center rounded-2xl border-[3px] border-white text-white shadow-lg first:ml-0"
          style={{ width: size, height: size, background: t.bg, "--r": t.r, "--d": `${300 + i * 120}ms` } as CSSProperties}>
          <t.icon style={{ width: size * 0.45, height: size * 0.45 }} />
        </span>
      ))}
    </span>
  );
}

/** A poster rendered live by our engine, used as "work" imagery everywhere on the page. */
export function Poster({ i, format, video, label, template }: { i: number; format?: FormatId; video?: boolean; label?: string; template?: string }) {
  const s = SAMPLES[i % SAMPLES.length];
  const f = format || s.format;
  const data = useMemo(() => SAMPLE_DATA({ ...s.data, backgroundUrl: svgUrl(s.prompt + i + (template || ""), f) }), [s, f, i, template]);
  return (
    <div className="group relative overflow-hidden rounded-2xl bg-[var(--l-soft)]">
      <div className="pointer-events-none transition duration-700 group-hover:scale-[1.04]"><PosterCanvas template={template || s.template} format={f} data={data} /></div>
      {video && <span className="absolute left-1/2 top-1/2 grid size-12 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-[#232825]/90 text-white shadow-xl transition group-hover:scale-110"><Play className="ml-0.5 size-5 fill-white" /></span>}
      {label && <span className="absolute bottom-3 left-3 rounded-full bg-black/45 px-2.5 py-1 text-xs font-medium text-white backdrop-blur">{label}</span>}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Page                                                                */
/* ------------------------------------------------------------------ */
export default function Landing() {
  const root = useRef<HTMLDivElement>(null);
  useReveal(root);
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 20);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);

  return (
    <div ref={root} className="landing min-h-screen overflow-x-clip">
      {/* ---------------- Nav ---------------- */}
      <header className={`sticky top-0 z-50 transition-all duration-300 ${scrolled ? "bg-[var(--l-bg)]/80 shadow-[0_1px_0_var(--l-line)] backdrop-blur-xl" : ""}`}>
        <div className="mx-auto flex max-w-[1240px] items-center justify-between px-6 py-5">
          <Link href="/" className="text-[30px] font-semibold tracking-[-0.04em] md:text-[34px]">NFC Marketing Mitra</Link>
          <nav className="hidden items-center gap-10 text-[16px] font-medium text-[var(--l-body)] lg:flex">
            {NAV.map((n) => <a key={n.href} href={n.href} className="transition hover:text-[var(--l-ink)]">{n.label}</a>)}
          </nav>
          <div className="flex items-center gap-3">
            <Link href="/login" className="hidden text-[15px] font-medium text-[var(--l-body)] hover:text-[var(--l-ink)] sm:block">Sign in</Link>
            <ArrowPill href="/signup" tone="light">Start free</ArrowPill>
          </div>
        </div>
      </header>

      {/* ---------------- Hero ---------------- */}
      <section className="mx-auto max-w-[1240px] px-6 pb-16 pt-14 text-center md:pt-20">
        <p className="reveal mx-auto inline-flex items-center gap-2 rounded-full bg-[var(--l-soft)] px-3.5 py-1.5 text-[14px] font-medium text-[var(--l-body)]">
          <span className="pulse-dot size-2 rounded-full bg-[var(--l-green)]" /> Your AI marketing team is online
        </p>
        <h1 className="reveal mx-auto mt-6 max-w-[980px] text-[44px] font-medium leading-[1.08] md:text-[72px]" style={{ "--d": "80ms" } as CSSProperties}>
          Posters & videos <PlatformTiles size={64} /> that bring customers to your shop
        </h1>
        <p className="reveal mx-auto mt-6 max-w-[760px] text-[18px] leading-relaxed text-[var(--l-body)] md:text-[22px]" style={{ "--d": "160ms" } as CSSProperties}>
          Chat with AI specialists who learn your business, plan the campaign and deliver ready-to-post creatives with your real products and exact offers.
        </p>
        <div className="reveal mt-10 flex flex-wrap items-center justify-center gap-8" style={{ "--d": "240ms" } as CSSProperties}>
          <ArrowPill href="/signup">Start my marketing</ArrowPill>
          <div className="flex items-center gap-3 text-left">
            <div className="flex">
              {[Gem, UtensilsCrossed, Shirt, Scissors].map((I, i) => (
                <span key={i} className="-ml-2.5 grid size-10 place-items-center rounded-full border-2 border-[var(--l-bg)] bg-white text-[var(--l-ink)] shadow-sm first:ml-0"><I className="size-4" /></span>
              ))}
            </div>
            <div className="text-[14px] leading-tight text-[var(--l-body)]">
              <p className="font-semibold text-[var(--l-ink)]">50 free credits</p>
              <p>No card needed</p>
            </div>
          </div>
        </div>
      </section>

      {/* ---------------- Highlighted creations ---------------- */}
      <section className="pb-10">
        <div className="mx-auto mb-5 flex max-w-[1240px] items-center justify-between px-6 text-sm text-[var(--l-body)]">
          <p className="flex items-center gap-3"><span className="h-px w-10 bg-[var(--l-body)]" />Made with NFC Marketing Mitra</p>
          <p>(01)</p>
        </div>
        <div className="marquee-wrap overflow-hidden">
          <div className="marquee gap-4 px-2" style={{ "--speed": "70s" } as CSSProperties}>
            {[0, 1].map((dup) => (
              <div key={dup} className="flex gap-4" aria-hidden={dup === 1}>
                {SAMPLES.map((_, i) => (
                  <div key={i} className="w-[220px] shrink-0 md:w-[280px]">
                    <Poster i={i} format={i % 3 === 1 ? "4:5" : "9:16"} video={i % 2 === 0} label={i % 2 === 0 ? "Reel · 9:16" : i % 3 === 1 ? "Post · 4:5" : "Story · 9:16"} />
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ---------------- Industries marquee ---------------- */}
      <section className="mx-auto max-w-[1000px] px-6 py-16 text-center">
        <p className="reveal text-[15px] text-[var(--l-body)]">Marketing that fits every kind of local business</p>
        <div className="fade-edges mt-6 overflow-hidden">
          <div className="marquee items-center gap-14" style={{ "--speed": "35s" } as CSSProperties}>
            {[...INDUSTRY_MARKS, ...INDUSTRY_MARKS].map((m, i) => (
              <span key={i} className="shrink-0 whitespace-nowrap text-[26px] text-[var(--l-ink)]/80" style={{ fontFamily: m.f, fontWeight: m.w, fontStyle: m.i ? "italic" : undefined }}>{m.t}</span>
            ))}
          </div>
        </div>
      </section>

      {/* ---------------- Services ---------------- */}
      <section id="services" className="mx-auto max-w-[1240px] scroll-mt-24 px-6 py-20">
        <SectionHead label="Services" title={<>What your AI team<br />does for you</>} n="02" />
        <div className="mt-14 grid gap-3 md:grid-cols-5">
          {SERVICES.map((s, i) => (
            <article key={s.n} className={`reveal group relative flex min-h-[320px] flex-col rounded-3xl bg-[var(--l-card)] p-5 transition duration-500 hover:-translate-y-1 hover:shadow-[0_20px_50px_-20px_rgba(35,40,37,.25)] md:p-6 ${s.wide ? "md:col-span-3" : "md:col-span-2"}`} style={{ "--d": `${i * 90}ms` } as CSSProperties}>
              <p className="text-sm text-[var(--l-body)]">{s.n}</p>
              <div className="mt-8 px-1 md:px-8">
                <h3 className="text-[30px] font-medium leading-tight md:text-[38px]">{s.title}</h3>
                <p className="mt-4 max-w-[420px] text-[17px] leading-relaxed text-[var(--l-body)] md:text-[18px]">{s.text}</p>
              </div>
              <div className="mt-auto flex justify-end gap-1 pt-6">
                {s.icons.map((I, k) => <span key={k} className="grid size-9 place-items-center rounded-full bg-[var(--l-bg)] text-[var(--l-ink)] transition group-hover:bg-[var(--l-ink)] group-hover:text-white" style={{ transitionDelay: `${k * 60}ms` }}><I className="size-4" /></span>)}
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* ---------------- Benefits (bento) ---------------- */}
      <section id="benefits" className="mx-auto max-w-[1240px] scroll-mt-24 px-6 py-20">
        <SectionHead label="Benefits" title={<>So, why choose<br />NFC Marketing Mitra?</>} n="03" />
        <div className="mt-14 grid gap-3 text-white md:grid-cols-3 md:grid-rows-[300px_300px]">
          {/* Ready in minutes */}
          <div className="reveal relative overflow-hidden rounded-3xl bg-[#232825]">
            <div className="absolute inset-0 opacity-40 [&>div]:rounded-none"><Poster i={0} format="1:1" /></div>
            <div className="absolute inset-0 bg-gradient-to-t from-[#232825] via-[#232825]/60 to-transparent" />
            <Clock className="absolute left-6 top-6 size-6" />
            <p className="absolute bottom-7 left-7 right-7 text-[30px] font-medium leading-[1.1]">Campaign ready<br />in minutes</p>
          </div>
          {/* Specialists */}
          <div className="reveal relative flex flex-col items-center justify-center overflow-hidden rounded-3xl bg-[#232825]" style={{ "--d": "90ms" } as CSSProperties}>
            <p className="text-[68px] font-medium leading-none tracking-[-0.04em]">8 AI</p>
            <p className="mt-2 text-[18px] text-white/75">specialists on your team</p>
            <div className="absolute inset-x-0 bottom-0 flex justify-around px-3 pb-3 text-[var(--l-green)]">
              {Array.from({ length: 12 }).map((_, i) => <ArrowUp key={i} className="rise size-5" style={{ animationDelay: `${(i % 4) * 0.35 + (i % 3) * 0.2}s` }} />)}
            </div>
          </div>
          {/* Industries (tall) */}
          <div className="reveal relative overflow-hidden rounded-3xl bg-[#232825] md:row-span-2" style={{ "--d": "180ms" } as CSSProperties}>
            <div className="space-y-3 pt-8">
              {[0, 1, 2].map((row) => (
                <div key={row} className="fade-edges overflow-hidden">
                  <div className={`marquee gap-3 ${row === 1 ? "reverse" : ""}`} style={{ "--speed": `${24 + row * 6}s` } as CSSProperties}>
                    {[...Array(2)].flatMap((_, d) => [Gem, UtensilsCrossed, Shirt, Building2, Dumbbell, Scissors, Store, Sparkles].map((I, k) => (
                      <span key={`${d}-${k}`} className={`grid size-14 shrink-0 place-items-center rounded-full ${(k + row) % 3 === 0 ? "bg-white text-[#232825]" : "bg-white/10 text-white/80"}`}><I className="size-6" /></span>
                    )))}
                  </div>
                </div>
              ))}
            </div>
            <div className="absolute bottom-0 p-7">
              <div className="flex gap-1 text-[var(--l-green)]">{[...Array(6)].map((_, i) => <span key={i} className="size-2 rounded-full bg-current" />)}</div>
              <p className="mt-4 text-[30px] font-medium leading-[1.1]">Playbooks for<br />your industry</p>
              <p className="mt-3 text-[16px] leading-relaxed text-white/70">Jewellery, restaurants, fashion, real estate, gyms and salons each get campaign ideas, styles and wording that fit how their customers buy.</p>
            </div>
          </div>
          {/* Platforms (wide) */}
          <div className="reveal relative overflow-hidden rounded-3xl bg-[#232825] md:col-span-2" style={{ "--d": "120ms" } as CSSProperties}>
            <div className="relative z-10 flex h-full max-w-[420px] flex-col justify-center p-7 md:pl-10">
              <p className="text-[30px] font-medium leading-[1.1]">Perfectly sized for<br />every platform</p>
              <p className="mt-3 text-[16px] leading-relaxed text-white/70">One design becomes a square post, a portrait post, a story and a reel cover, sized for Instagram, Facebook, WhatsApp status and YouTube.</p>
            </div>
            <div className="absolute -top-6 bottom-0 right-6 hidden gap-3 sm:flex">
              {[0, 1].map((col) => (
                <div key={col} className="h-[360px] overflow-hidden">
                  <div className="flex flex-col gap-3" style={{ animation: `marquee-y ${14 + col * 4}s linear infinite ${col ? "reverse" : ""}` }}>
                    {[...PLATFORM_TILES, ...PLATFORM_TILES, ...PLATFORM_TILES, ...PLATFORM_TILES].map((t, i) => (
                      <span key={i} className={`grid size-20 shrink-0 place-items-center rounded-2xl ${i % 2 ? "bg-white/10" : "bg-white"}`}>
                        <t.icon className={`size-8 ${i % 2 ? "text-white/40" : "text-[#232825]"}`} />
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
        <div className="mt-3 grid gap-3 md:grid-cols-3">
          {[{ i: ShieldCheck, t: "Never invents your prices", d: "Offers, prices and phone numbers come only from what you confirm." }, { i: Mic, t: "WhatsApp & voice", d: "Send photos and voice notes, the same way you'd brief a designer." }, { i: Languages, t: "Your language", d: "English, Hindi, Telugu, Tamil and more, for chat and for your ads." }].map((f, k) => (
            <div key={f.t} className="reveal flex gap-4 rounded-3xl bg-[var(--l-card)] p-6" style={{ "--d": `${k * 90}ms` } as CSSProperties}>
              <span className="grid size-11 shrink-0 place-items-center rounded-full bg-[var(--l-bg)]"><f.i className="size-5" /></span>
              <div><p className="text-[18px] font-semibold">{f.t}</p><p className="mt-1 text-[15px] text-[var(--l-body)]">{f.d}</p></div>
            </div>
          ))}
        </div>
      </section>

      {/* ---------------- Work ---------------- */}
      <section id="work" className="mx-auto max-w-[1240px] scroll-mt-24 px-6 py-20">
        <SectionHead label="Work" title={<>Sample campaigns<br />made by the AI</>} n="04" />
        <div className="mt-14 grid gap-6 md:grid-cols-2">
          {[
            { n: "01", kind: "Jewellery", name: "Royal Jewellers", icon: Gem, desc: "Wedding season bridal collection campaign", sample: 0, templates: ["luxe", "story", "minimal"], deliver: [["3", "Posters"], ["1", "Reel"], ["12", "Captions"]] },
            { n: "02", kind: "Restaurant", name: "Spice Route Kitchen", icon: UtensilsCrossed, desc: "Weekend biryani offer for delivery orders", sample: 1, templates: ["splash", "bold", "story"], deliver: [["4", "Posters"], ["2", "Stories"], ["8", "Captions"]] },
            { n: "03", kind: "Fashion", name: "Vastra Boutique", icon: Shirt, desc: "End of season sale and festive arrivals", sample: 3, templates: ["bold", "split", "luxe"], deliver: [["5", "Posters"], ["1", "Reel"], ["30", "Day plan"]] },
            { n: "04", kind: "Real estate", name: "Skyline Homes", icon: Building2, desc: "New launch site-visit weekend", sample: 2, templates: ["estate", "minimal", "story"], deliver: [["2", "Posters"], ["1", "Video tour"], ["6", "Captions"]] },
          ].map((p, k) => (
            <article key={p.n} className={`reveal space-y-2 ${k % 2 ? "md:mt-24" : ""}`}>
              <div className="rounded-3xl bg-[var(--l-card)] p-6">
                <div className="flex items-center justify-between text-sm text-[var(--l-body)]"><span>{p.n}</span><span className="flex items-center gap-3">{p.kind}<span className="h-px w-10 bg-[var(--l-body)]" /></span></div>
                <div className="mt-5 flex items-center gap-3">
                  <span className="grid size-12 place-items-center rounded-full bg-[var(--l-bg)]"><p.icon className="size-5" /></span>
                  <h3 className="text-[30px] font-medium md:text-[38px]">{p.name}</h3>
                </div>
                <p className="mt-3 text-[17px] text-[var(--l-body)]">{p.desc}</p>
              </div>
              <div className="grid grid-cols-3 gap-2">
                {p.templates.map((t, j) => <Poster key={t} i={p.sample} template={t} format="9:16" video={j === 1} />)}
              </div>
              <div className="rounded-3xl bg-[var(--l-card)] p-6">
                <p className="flex items-center gap-3 text-sm text-[var(--l-body)]"><span className="h-px w-10 bg-[var(--l-body)]" />Deliverables</p>
                <div className="mt-4 grid grid-cols-3 gap-4">
                  {p.deliver.map(([v, l]) => <div key={l}><p className="text-[34px] font-medium leading-none md:text-[46px]">{v}</p><p className="mt-2 text-[15px] text-[var(--l-body)]">{l}</p></div>)}
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* ---------------- FAQ (dark) ---------------- */}
      <section id="faq" className="scroll-mt-24 bg-[#232825] py-24 text-white">
        <div className="mx-auto max-w-[1240px] px-6">
          <SectionHead dark label="FAQs" title={<>Answering your<br />questions</>} n="05" />
          <Faq />
        </div>
      </section>

      {/* ---------------- Pricing ---------------- */}
      <section id="pricing" className="mx-auto max-w-[1240px] scroll-mt-24 px-6 py-24">
        <SectionHead label="Pricing" title={<>Choose the right<br />package for you</>} n="06" />
        <div className="mt-14 grid gap-3 lg:grid-cols-4">
          {PLANS.map((p, k) => (
            <div key={p.name} className="reveal rounded-3xl bg-[var(--l-card)] p-2" style={{ "--d": `${k * 90}ms` } as CSSProperties}>
              <div className="rounded-[20px] bg-[var(--l-bg)] p-5">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-2.5 py-1 text-xs font-medium"><span className="size-1.5 rounded-full bg-[var(--l-green)]" />{p.badge}</span>
                <p className="mt-4 text-[24px] font-medium">{p.name}</p>
                <p className="mt-1 text-[15px] text-[var(--l-body)]">{p.desc}</p>
                <p className="mt-6 text-[46px] font-medium leading-none tracking-[-0.04em]">{p.price}<span className="ml-1 text-sm font-normal tracking-normal text-[var(--l-body)]">{p.per}</span></p>
                <ArrowPill href="/signup" className="mt-7">{p.cta}</ArrowPill>
              </div>
              <ul className="space-y-2.5 p-5 text-[15px]">
                {p.items.map((it) => <li key={it} className="flex items-center gap-2.5"><span className="grid size-4 place-items-center rounded-full bg-[var(--l-ink)] text-white"><Check className="size-2.5" strokeWidth={4} /></span>{it}</li>)}
              </ul>
            </div>
          ))}
          <div className="grid gap-3">
            <div className="reveal rounded-3xl bg-[#232825] p-2 text-white" style={{ "--d": "270ms" } as CSSProperties}>
              <div className="rounded-[20px] bg-[#363837] p-5">
                <p className="text-[24px] font-medium">Managed</p>
                <p className="mt-1 text-[15px] text-white/70">Our team plus AI runs your marketing end to end</p>
                <ArrowPill href="/signup" tone="dark" className="mt-6 !bg-[#4a4c4b]">Talk to us</ArrowPill>
              </div>
              <ul className="space-y-2.5 p-5 text-[15px]">
                {["Custom posting volume", "Human review of every post", "Monthly performance call"].map((it) => <li key={it} className="flex items-center gap-2.5"><span className="grid size-4 place-items-center rounded-full bg-white text-[#232825]"><Check className="size-2.5" strokeWidth={4} /></span>{it}</li>)}
              </ul>
            </div>
            <div className="reveal rounded-3xl bg-[#232825] p-6 text-white" style={{ "--d": "330ms" } as CSSProperties}>
              <p className="text-[24px] font-medium">Still can&apos;t decide?</p>
              <p className="mt-1 text-[15px] text-white/70">Start with free credits and see your first poster today.</p>
              <ArrowPill href="/signup" className="mt-6">Try it free</ArrowPill>
            </div>
          </div>
        </div>
      </section>

      {/* ---------------- What owners ask ---------------- */}
      <section className="py-20">
        <div className="mx-auto max-w-[1240px] px-6"><SectionHead label="Examples" title={<>Just tell it what<br />you need</>} n="07" /></div>
        <div className="mt-14 space-y-4">
          {[ASKS, [...ASKS].reverse()].map((row, r) => (
            <div key={r} className="marquee-wrap overflow-hidden">
              <div className={`marquee gap-4 ${r ? "reverse" : ""}`} style={{ "--speed": "60s" } as CSSProperties}>
                {[...row, ...row].map((a, i) => (
                  <div key={i} className={`flex w-[340px] shrink-0 flex-col justify-between rounded-3xl p-6 ${(i + r) % 2 ? "bg-[var(--l-soft)]" : "bg-[var(--l-card)]"}`}>
                    <p className="text-[16px] leading-relaxed text-[var(--l-ink)]">&ldquo;{a.text}&rdquo;</p>
                    <div className="mt-6 flex items-center gap-3">
                      <span className="grid size-9 place-items-center rounded-full bg-[var(--l-ink)] text-white"><a.icon className="size-4" /></span>
                      <div className="text-sm leading-tight"><p className="font-semibold">{a.who}</p><p className="text-[var(--l-body)]">Example request</p></div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ---------------- CTA ---------------- */}
      <section className="mx-auto max-w-[1240px] px-6 pb-28 pt-6">
        <div className="reveal grid overflow-hidden rounded-3xl bg-[var(--l-card)] md:grid-cols-2">
          <div className="flex flex-col justify-center p-8 md:p-16">
            <h2 className="text-[40px] font-medium leading-[1.05] md:text-[58px]">Ready to fill your shop with customers?</h2>
            <p className="mt-5 max-w-[440px] text-[18px] leading-relaxed text-[var(--l-body)]">Tell the AI about your business, confirm the offer, and download your first campaign in minutes.</p>
            <div className="mt-8"><ArrowPill href="/signup">Start my marketing</ArrowPill></div>
          </div>
          <div className="relative hidden h-[460px] gap-3 overflow-hidden px-6 md:flex">
            {[0, 1].map((col) => (
              <div key={col} className="flex-1 overflow-hidden">
                <div className="flex flex-col gap-3" style={{ animation: `marquee-y ${30 + col * 8}s linear infinite ${col ? "reverse" : ""}` }}>
                  {[0, 1, 2, 3, 0, 1, 2, 3].map((k, i) => <Poster key={i} i={k * 2 + col} format={k % 2 ? "4:5" : "9:16"} video={(k + col) % 3 === 0} />)}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ---------------- Footer ---------------- */}
      <footer className="bg-[#232825] text-white">
        <div className="mx-auto grid max-w-[1240px] gap-10 px-6 py-16 md:grid-cols-[1.4fr_1fr_1fr]">
          <div>
            <p className="text-[52px] font-medium leading-none tracking-[-0.04em] md:text-[72px]">NFC Marketing Mitra</p>
            <p className="mt-4 max-w-[360px] text-[16px] text-white/65">An AI marketing team for small businesses. Videos, posters and social campaigns, approved by you before anything goes live.</p>
          </div>
          <div>
            <p className="text-[22px] font-medium">Get started</p>
            <ul className="mt-4 space-y-2 text-[16px] text-white/65">
              <li><Link href="/signup" className="hover:text-white">Create free account</Link></li>
              <li><Link href="/login" className="hover:text-white">Sign in</Link></li>
              <li><Link href="/explore" className="hover:text-white">Explore templates</Link></li>
            </ul>
          </div>
          <div>
            <p className="text-[22px] font-medium">Quick links</p>
            <ul className="mt-4 space-y-2 text-[16px] text-white/65">
              {NAV.map((n) => <li key={n.href}><a href={n.href} className="hover:text-white">{n.label}</a></li>)}
            </ul>
          </div>
        </div>
        <div className="mx-auto flex max-w-[1240px] flex-wrap justify-between gap-3 border-t border-white/10 px-6 py-6 text-sm text-white/50">
          <p>© {new Date().getFullYear()} NFC Marketing Mitra</p>
          <p>AI-generated content is reviewed and approved by you before publishing.</p>
        </div>
      </footer>
    </div>
  );
}

function Faq() {
  const [open, setOpen] = useState(0);
  return (
    <div className="mt-14 border-t border-white/10">
      {FAQS.map((f, i) => {
        const isOpen = open === i;
        return (
          <div key={f.q} className="reveal border-b border-white/10" style={{ "--d": `${i * 60}ms` } as CSSProperties}>
            <button onClick={() => setOpen(isOpen ? -1 : i)} className="grid w-full grid-cols-[48px_1fr_auto] items-center gap-4 py-7 text-left md:grid-cols-[120px_1fr_auto]" aria-expanded={isOpen}>
              <span className="text-sm text-white/60">{String(i + 1).padStart(2, "0")}</span>
              <span className="text-[20px] font-medium md:text-[28px]">{f.q}</span>
              <Plus className={`size-6 text-white/70 transition duration-300 ${isOpen ? "rotate-45" : ""}`} />
            </button>
            <div className={`grid transition-all duration-500 ease-out ${isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`}>
              <div className="overflow-hidden">
                <p className="max-w-[760px] pb-8 pl-[64px] text-[17px] leading-relaxed text-white/70 md:pl-[136px] md:text-[18px]">{f.a}</p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

