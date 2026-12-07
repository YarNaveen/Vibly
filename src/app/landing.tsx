"use client";
/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { ArrowDown, ArrowRight, ArrowUpRight, Check, Clapperboard, Globe, Languages, LayoutTemplate, Menu, MessageCircle, Palette, Plus, Sparkles, X, CalendarDays, Wand2 } from "lucide-react";
import { VibelyLogo } from "@/components/brand";
import { ReelAd, WorkPosterCard } from "@/components/work/media";
import { WORK, px, type WorkSite } from "@/content/work";

/* ------------------------------------------------------------------ */
/* Content                                                             */
/* ------------------------------------------------------------------ */
const ROTATE = ["café", "clinic", "boutique", "restaurant", "studio", "showroom", "brand"];

const SERVICES = [
  { icon: Globe, title: "Websites", text: "A fast, beautiful website for your business, written and designed by AI from your details. Live in one click.", href: "#websites", link: "See 7 sample websites", photo: { site: 1, i: 0 } },
  { icon: Palette, title: "Posters", text: "Offer, festival and product posters with your real prices and logo, in every social size.", href: "#posters", link: "See posters", photo: { site: 4, i: 1 } },
  { icon: Clapperboard, title: "Video reels", text: "Scroll-stopping reels from your photos and clips, with captions, music and a clear call to action.", href: "#reels", link: "Watch reels", photo: { site: 5, i: 0 } },
  { icon: CalendarDays, title: "Social calendar", text: "A month of posts planned for you. Approve it and Vibly publishes to Instagram, Facebook and WhatsApp.", href: "/signup", link: "Start free", photo: { site: 6, i: 4 } },
];

const STEPS = [
  { n: "01", title: "Tell us about your business", text: "Chat in English, Hindi or Telugu. Add your photos, prices and offers once; Vibly remembers them." },
  { n: "02", title: "Vibly designs everything", text: "Website, posters, reels and captions, made in minutes in your colours, fonts and voice." },
  { n: "03", title: "Approve and go live", text: "Nothing is published until you say yes. Edit anything in plain words, then share everywhere." },
];

const PLANS = [
  { name: "Starter", desc: "One campaign for one offer", price: "₹499", per: "/campaign", items: ["2 posters in every size", "1 short video reel", "Captions & hashtags", "1 revision round"] },
  { name: "Growth", desc: "Steady marketing every month", price: "₹1,499", per: "/month", items: ["Your business website", "8 posters", "2 video reels", "Monthly content calendar", "Instagram & Facebook publishing"], hot: true },
  { name: "Pro", desc: "Full social presence, done for you", price: "₹3,999", per: "/month", items: ["Everything in Growth", "12 posters · 4 reels", "Stories & WhatsApp campaigns", "Monthly strategy", "Priority revisions"] },
];

const FAQS = [
  { q: "What do I need to get started?", a: "Just your business name and a few photos. Vibly asks you everything else in a short chat: what you sell, where you are and who your customers are." },
  { q: "Will the AI make up prices or offers?", a: "No. Prices, discounts, phone numbers and dates come only from what you confirm. A quality check flags anything that doesn't match your business profile." },
  { q: "Are these real client projects?", a: "The work on this page is sample work for fictional businesses, made with Vibly to show what it can do. Photos and video footage are free stock from Pexels." },
  { q: "Can I use Hindi, Telugu or other languages?", a: "Yes. Chat by typing or voice in English, Hindi, Telugu, Tamil and more, and choose the language for your posters, captions and voice-overs." },
  { q: "Can I edit what Vibly creates?", a: "Everything. Change text, colours and layout yourself, or ask for a revision in plain words." },
];

/* ------------------------------------------------------------------ */
/* Building blocks                                                     */
/* ------------------------------------------------------------------ */
function Reveal({ children, className = "", delay = 0, style }: { children: ReactNode; className?: string; delay?: number; style?: CSSProperties }) {
  const ref = useRef<HTMLDivElement>(null);
  const [on, setOn] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setOn(true); io.disconnect(); } }, { threshold: 0.1 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return <div ref={ref} className={className} style={{ ...style, opacity: on ? 1 : 0, transform: on ? "none" : "translateY(32px)", transition: `opacity .9s ${delay}ms cubic-bezier(.2,.7,.2,1), transform .9s ${delay}ms cubic-bezier(.2,.7,.2,1)` }}>{children}</div>;
}

function Eyebrow({ children, dark }: { children: ReactNode; dark?: boolean }) {
  return <p className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-[12.5px] font-medium ${dark ? "border-white/15 text-white/80" : "border-black/10 text-[#555]"}`}><Sparkles className="size-3.5 text-[#ff3d8b]" />{children}</p>;
}

function SectionTitle({ eyebrow, title, text, dark }: { eyebrow: string; title: ReactNode; text?: string; dark?: boolean }) {
  return (
    <Reveal className="mx-auto max-w-[820px] text-center">
      <Eyebrow dark={dark}>{eyebrow}</Eyebrow>
      <h2 className="mt-5 text-[clamp(38px,5.4vw,76px)] font-bold leading-[0.98] tracking-[-0.045em]" style={{ fontFamily: "var(--font-jakarta)" }}>{title}</h2>
      {text && <p className={`mx-auto mt-5 max-w-[580px] text-[17px] leading-relaxed ${dark ? "text-white/65" : "text-[#666]"}`}>{text}</p>}
    </Reveal>
  );
}

const Serif = ({ children }: { children: ReactNode }) => <em className="font-normal italic tracking-[-0.02em]" style={{ fontFamily: "var(--font-playfair)" }}>{children}</em>;

/** Browser-window preview of a sample website. */
function SiteMock({ site, big }: { site: WorkSite; big?: boolean }) {
  const t = site.theme;
  return (
    <div className="overflow-hidden rounded-[18px] border border-black/10 bg-white shadow-[0_30px_70px_-35px_rgba(0,0,0,.55)]">
      <div className="flex items-center gap-1.5 border-b border-black/5 bg-[#f4f3f1] px-3 py-2">
        <span className="size-2.5 rounded-full bg-[#ff5f57]" /><span className="size-2.5 rounded-full bg-[#febc2e]" /><span className="size-2.5 rounded-full bg-[#28c840]" />
        <span className="ml-2 truncate rounded-md bg-white px-2 py-0.5 text-[10.5px] text-[#888]">{site.slug}.vibly.site</span>
      </div>
      <div className={`relative ${big ? "aspect-[16/10]" : "aspect-[16/11]"} overflow-hidden`} style={{ background: t.bg }}>
        <img src={px(site.photos[0], big ? 1400 : 800)} alt="" className="absolute inset-0 size-full object-cover transition duration-[1.2s] group-hover:scale-[1.06]" />
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(0,0,0,.2),rgba(0,0,0,.05)_40%,rgba(0,0,0,.65))]" />
        <div className="absolute inset-x-0 top-0 flex items-center justify-between px-4 py-3 text-white"><span className="text-[13px] font-semibold" style={{ fontFamily: t.heading, textTransform: t.upper ? "uppercase" : undefined }}>{site.name}</span><span className="hidden gap-3 text-[9.5px] opacity-80 sm:flex"><span>About</span><span>{site.itemsTitle}</span><span>Contact</span></span></div>
        <div className="absolute inset-x-4 bottom-4 text-white">
          <p className={`${big ? "text-[clamp(22px,3vw,40px)]" : "text-[clamp(18px,1.9vw,24px)]"} font-medium leading-[1]`} style={{ fontFamily: t.heading, textTransform: t.upper ? "uppercase" : undefined }}>{site.title[0]}{t.italic ? <em className="italic" style={{ color: t.accent }}>{site.title[1]}</em> : <span style={{ color: t.accent }}>{site.title[1]}</span>}{site.title[2]}</p>
          <span className="mt-2 inline-block rounded-full px-2.5 py-1 text-[9.5px] font-medium" style={{ background: t.accent }}>{site.cta}</span>
        </div>
      </div>
    </div>
  );
}

function Tabs({ value, onChange, dark }: { value: number; onChange: (i: number) => void; dark?: boolean }) {
  return (
    <div className="no-scrollbar mx-auto flex max-w-full gap-1.5 overflow-x-auto rounded-full p-1.5" style={{ background: dark ? "rgba(255,255,255,.06)" : "#f1eee9" }}>
      {WORK.map((w, i) => (
        <button key={w.slug} onClick={() => onChange(i)} className={`shrink-0 rounded-full px-4 py-2 text-[14px] font-medium transition ${i === value ? (dark ? "bg-white text-[#111]" : "bg-[#111] text-white") : dark ? "text-white/70 hover:text-white" : "text-[#555] hover:text-[#111]"}`}>{w.kind}</button>
      ))}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Page                                                                */
/* ------------------------------------------------------------------ */
export default function Landing() {
  const [word, setWord] = useState(0);
  const [menu, setMenu] = useState(false);
  const [posterTab, setPosterTab] = useState(4);
  const [reelTab, setReelTab] = useState(5);
  const [faq, setFaq] = useState<number | null>(0);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const t = setInterval(() => setWord((w) => (w + 1) % ROTATE.length), 2200);
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => { clearInterval(t); window.removeEventListener("scroll", onScroll); };
  }, []);

  const cafe = WORK[5], resto = WORK[4], furn = WORK[1], fash = WORK[6], health = WORK[2];
  const nav = [["#work", "Work"], ["#services", "Services"], ["#how", "How it works"], ["#pricing", "Pricing"], ["#faq", "FAQ"]];

  return (
    <div className="min-h-screen overflow-x-hidden bg-[#faf8f5] text-[#111]" style={{ fontFamily: "var(--font-jakarta)" }}>
      {/* ---------------- Nav ---------------- */}
      <header className={`fixed inset-x-0 top-0 z-50 transition ${scrolled ? "bg-[#faf8f5]/80 shadow-[0_1px_0_rgba(0,0,0,.06)] backdrop-blur-xl" : ""}`}>
        <div className="mx-auto flex max-w-[1320px] items-center justify-between px-5 py-4">
          <Link href="/"><VibelyLogo /></Link>
          <nav className="hidden items-center gap-1 rounded-full bg-white/70 p-1 text-[14px] shadow-[0_1px_0_rgba(0,0,0,.04),0_8px_24px_-16px_rgba(0,0,0,.3)] backdrop-blur md:flex">
            {nav.map(([h, l]) => <a key={h} href={h} className="rounded-full px-4 py-2 text-[#444] transition hover:bg-[#111] hover:text-white">{l}</a>)}
          </nav>
          <div className="flex items-center gap-2">
            <Link href="/login" className="hidden rounded-full px-4 py-2 text-[14px] font-medium sm:block">Sign in</Link>
            <Link href="/signup" className="rounded-full bg-[#111] px-5 py-2.5 text-[14px] font-medium text-white transition hover:-translate-y-0.5">Start free</Link>
            <button onClick={() => setMenu(!menu)} className="grid size-10 place-items-center rounded-full bg-white md:hidden" aria-label="Menu">{menu ? <X className="size-5" /> : <Menu className="size-5" />}</button>
          </div>
        </div>
        {menu && <div className="mx-5 mb-3 grid rounded-3xl bg-white p-3 shadow-xl md:hidden">{nav.map(([h, l]) => <a key={h} href={h} onClick={() => setMenu(false)} className="rounded-2xl px-4 py-3">{l}</a>)}</div>}
      </header>

      {/* ---------------- Hero ---------------- */}
      <section className="relative pt-28">
        <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="absolute -left-40 top-10 size-[560px] rounded-full bg-[#ffb199]/35 blur-[120px]" />
          <div className="absolute -right-40 top-40 size-[560px] rounded-full bg-[#c4b5fd]/40 blur-[120px]" />
          <div className="absolute left-1/3 top-[520px] size-[420px] rounded-full bg-[#ff9ec7]/25 blur-[120px]" />
        </div>
        <div className="relative mx-auto max-w-[1320px] px-5 text-center">
          <div className="rise-in"><Eyebrow>AI marketing studio for local businesses</Eyebrow></div>
          <h1 className="rise-in mx-auto mt-6 max-w-[1180px] text-[clamp(46px,6.6vw,108px)] font-extrabold leading-[0.92] tracking-[-0.06em]" style={{ animationDelay: "80ms" }}>
            Make your{" "}
            <span className="relative inline-block min-w-[3.2ch] [perspective:600px]">
              <em key={word} className="word-in text-shine pr-[0.06em] font-normal italic tracking-[-0.03em]" style={{ fontFamily: "var(--font-playfair)" }}>{ROTATE[word]}</em>
            </span>
            <br />impossible to <span className="relative whitespace-nowrap">scroll past.<svg viewBox="0 0 300 20" className="absolute -bottom-[0.12em] left-0 h-[0.18em] w-full" preserveAspectRatio="none"><path d="M3 15 C 80 3, 200 3, 297 12" stroke="#ff3d8b" strokeWidth="6" fill="none" strokeLinecap="round" /></svg></span>
          </h1>
          <p className="rise-in mx-auto mt-6 max-w-[640px] text-[clamp(16px,1.5vw,19px)] leading-relaxed text-[#555]" style={{ animationDelay: "180ms" }}>
            Vibly builds your website, designs your posters and edits your video reels with AI. In minutes, not weeks. You just approve.
          </p>
          <div className="rise-in mt-8 flex flex-wrap justify-center gap-3" style={{ animationDelay: "260ms" }}>
            <Link href="/signup" className="group inline-flex items-center gap-2 rounded-full bg-[#111] px-7 py-4 text-[15.5px] font-semibold text-white shadow-[0_18px_40px_-18px_rgba(0,0,0,.6)] transition hover:-translate-y-0.5">Start free <ArrowRight className="size-4 transition group-hover:translate-x-1" /></Link>
            <a href="#work" className="inline-flex items-center gap-2 rounded-full border border-black/10 bg-white px-7 py-4 text-[15.5px] font-semibold transition hover:-translate-y-0.5">See our work <ArrowDown className="size-4" /></a>
          </div>
          <p className="rise-in mt-6 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-[13px] text-[#777]" style={{ animationDelay: "320ms" }}>
            {["No designer needed", "Free to start", "English, हिंदी, తెలుగు & more"].map((t) => <span key={t} className="flex items-center gap-1.5"><Check className="size-3.5 text-[#22a06b]" strokeWidth={3} />{t}</span>)}
          </p>
        </div>

        {/* Floating collage of real sample work */}
        <div className="relative mx-auto mt-16 h-[clamp(420px,52vw,640px)] max-w-[1320px] px-5">
          <Link href={`/work/${furn.slug}`} className="group absolute left-1/2 top-[6%] z-20 w-[min(660px,64%)] -translate-x-1/2"><div className="rise-in" style={{ animationDelay: "380ms" }}><SiteMock site={furn} big /></div></Link>
          <div className="drift absolute left-[1%] top-[14%] z-10 hidden w-[15%] min-w-[150px] md:block" style={{ "--r": "-7deg", "--d": "8s" } as CSSProperties}><ReelAd site={cafe} reel={cafe.reels[1]} /></div>
          <div className="drift absolute left-[5%] top-[50%] z-30 hidden w-[15%] min-w-[150px] md:block" style={{ "--r": "5deg", "--d": "9s" } as CSSProperties}><div className="overflow-hidden rounded-[14px] shadow-2xl"><WorkPosterCard site={resto} poster={resto.posters[0]} /></div></div>
          <div className="drift absolute right-[5%] top-[52%] z-30 hidden w-[14%] min-w-[140px] md:block" style={{ "--r": "-5deg", "--d": "7.5s" } as CSSProperties}><div className="overflow-hidden rounded-[14px] shadow-2xl"><WorkPosterCard site={fash} poster={fash.posters[0]} /></div></div>
          <div className="drift absolute right-[1%] top-[10%] z-10 hidden w-[15%] min-w-[150px] md:block" style={{ "--r": "7deg", "--d": "8.5s" } as CSSProperties}><ReelAd site={health} reel={health.reels[0]} /></div>
        </div>
      </section>

      {/* ---------------- Business marquee ---------------- */}
      <div className="marquee-wrap mt-6 overflow-hidden border-y border-black/5 bg-white py-6">
        <div className="marquee gap-14" style={{ "--speed": "45s" } as CSSProperties}>
          {[...WORK, ...WORK].map((w, i) => <Link key={i} href={`/work/${w.slug}`} className="flex shrink-0 items-center gap-14 text-[28px] text-[#333] transition hover:text-[#ff3d8b]" style={{ fontFamily: w.theme.heading, textTransform: w.theme.upper ? "uppercase" : undefined }}>{w.name}<span className="text-[#ff3d8b]">✦</span></Link>)}
        </div>
      </div>

      {/* ---------------- Services ---------------- */}
      <section id="services" className="mx-auto max-w-[1320px] scroll-mt-24 px-5 py-28">
        <SectionTitle eyebrow="What we make" title={<>Everything your business <Serif>needs</Serif> to be seen</>} text="One studio for your website, posters, reels and posts. Tap any service to see real samples." />
        <div className="mt-16 grid gap-4 md:grid-cols-2">
          {SERVICES.map((s, i) => {
            const site = WORK[s.photo.site];
            return (
              <Reveal key={s.title} delay={i * 80}>
                <Link href={s.href} className="group relative flex h-full min-h-[300px] overflow-hidden rounded-[32px] bg-white p-8 shadow-[0_1px_0_rgba(0,0,0,.04),0_24px_60px_-40px_rgba(0,0,0,.35)] transition hover:-translate-y-1">
                  <div className="relative z-10 flex max-w-[56%] flex-col">
                    <span className="grid size-12 place-items-center rounded-2xl bg-[#111] text-white"><s.icon className="size-5" /></span>
                    <h3 className="mt-6 text-[32px] font-bold tracking-[-0.04em]">{s.title}</h3>
                    <p className="mt-3 text-[15.5px] leading-relaxed text-[#666]">{s.text}</p>
                    <span className="mt-auto inline-flex items-center gap-1.5 pt-6 text-[14.5px] font-semibold">{s.link}<ArrowUpRight className="size-4 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" /></span>
                  </div>
                  <img src={px(site.photos[s.photo.i], 700)} alt="" className="absolute -right-6 bottom-0 top-0 h-full w-[44%] rounded-l-[28px] object-cover transition duration-700 group-hover:scale-105" />
                </Link>
              </Reveal>
            );
          })}
        </div>
      </section>

      {/* ---------------- Work: websites ---------------- */}
      <section id="work" className="scroll-mt-20 bg-[#0e0e10] py-28 text-white">
        <div id="websites" className="mx-auto max-w-[1320px] scroll-mt-24 px-5">
          <SectionTitle dark eyebrow="Our work · Websites" title={<>Websites that look <Serif>expensive</Serif>.<br />Built in one click.</>} text="Seven sample websites for seven kinds of business. Open any of them: they are real, working pages." />
          <div className="mt-16 grid gap-x-5 gap-y-10 md:grid-cols-2 lg:grid-cols-6">
            {WORK.map((w, i) => (
              <Reveal key={w.slug} delay={(i % 3) * 90} className={i >= 2 && i <= 4 ? "lg:col-span-2" : "lg:col-span-3"}>
                <Link href={`/work/${w.slug}`} className="group block">
                  <SiteMock site={w} big={i < 2 || i > 4} />
                  <div className="mt-4 flex items-center justify-between gap-3">
                    <div className="min-w-0"><p className="truncate text-[18px] font-semibold">{w.name}</p><p className="text-[13.5px] text-white/55">{w.label} · {w.city}</p></div>
                    <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-white/10 px-3.5 py-2 text-[13px] transition group-hover:bg-white group-hover:text-[#111]">Open site<ArrowUpRight className="size-3.5" /></span>
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ---------------- Work: posters ---------------- */}
      <section id="posters" className="mx-auto max-w-[1320px] scroll-mt-20 px-5 py-28">
        <SectionTitle eyebrow="Our work · Posters" title={<>Posters that <Serif>sell</Serif> the offer</>} text="Designed by Vibly's poster studio with each business's photos, prices and colours. Every size from one design." />
        <div className="mt-10"><Tabs value={posterTab} onChange={setPosterTab} /></div>
        <div key={posterTab} className="mt-12 grid items-center gap-6 md:grid-cols-[1fr_1fr_1.1fr]">
          {WORK[posterTab].posters.map((p, i) => (
            <Reveal key={i} delay={i * 100}><div className="overflow-hidden rounded-[16px]"><WorkPosterCard site={WORK[posterTab]} poster={p} maxHeight={560} /></div></Reveal>
          ))}
          <Reveal delay={220} className="rounded-[32px] bg-white p-8 shadow-[0_24px_60px_-40px_rgba(0,0,0,.35)]">
            <p className="text-[13px] font-medium uppercase tracking-[0.2em] text-[#ff3d8b]">{WORK[posterTab].label}</p>
            <p className="mt-3 text-[30px] font-bold leading-tight tracking-[-0.04em]">{WORK[posterTab].name}</p>
            <ul className="mt-6 space-y-3 text-[15px] text-[#555]">
              {["Real prices and offer terms", "Brand colours and fonts", "Instagram, story & WhatsApp sizes", "Ready in about 2 minutes"].map((t) => <li key={t} className="flex items-center gap-2.5"><Check className="size-4 text-[#22a06b]" strokeWidth={3} />{t}</li>)}
            </ul>
            <div className="mt-8 flex flex-wrap gap-2">
              <Link href={`/work/${WORK[posterTab].slug}`} className="inline-flex items-center gap-1.5 rounded-full bg-[#111] px-5 py-3 text-[14px] font-semibold text-white">See their website<ArrowUpRight className="size-4" /></Link>
              <Link href="/signup" className="inline-flex items-center gap-1.5 rounded-full border border-black/10 px-5 py-3 text-[14px] font-semibold">Make my poster</Link>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ---------------- Work: reels ---------------- */}
      <section id="reels" className="scroll-mt-20 bg-[#0e0e10] py-28 text-white">
        <div className="mx-auto max-w-[1320px] px-5">
          <SectionTitle dark eyebrow="Our work · Video reels" title={<>Reels that stop the <Serif>scroll</Serif></>} text="Short vertical ads with hooks, captions and a clear call to action. Footage plays live; tap the speaker for sound." />
          <div className="mt-10"><Tabs dark value={reelTab} onChange={setReelTab} /></div>
          <div key={reelTab} className="mt-12 grid grid-cols-2 gap-4 lg:grid-cols-4">
            {WORK[reelTab].reels.map((r, i) => <Reveal key={i} delay={i * 90}><ReelAd site={WORK[reelTab]} reel={r} /></Reveal>)}
          </div>
          <div className="mt-10 text-center"><Link href={`/work/${WORK[reelTab].slug}`} className="inline-flex items-center gap-1.5 rounded-full bg-white px-6 py-3.5 text-[14.5px] font-semibold text-[#111]">Visit {WORK[reelTab].name}&apos;s website<ArrowUpRight className="size-4" /></Link></div>
        </div>
      </section>

      {/* ---------------- How it works ---------------- */}
      <section id="how" className="mx-auto max-w-[1320px] scroll-mt-24 px-5 py-28">
        <SectionTitle eyebrow="How it works" title={<>From chat to <Serif>live</Serif> in minutes</>} />
        <div className="mt-16 grid gap-4 md:grid-cols-3">
          {STEPS.map((s, i) => (
            <Reveal key={s.n} delay={i * 100} className="rounded-[32px] bg-white p-8 shadow-[0_24px_60px_-40px_rgba(0,0,0,.35)]">
              <p className="text-shine text-[64px] font-extrabold leading-none tracking-[-0.06em]">{s.n}</p>
              <h3 className="mt-6 text-[24px] font-bold tracking-[-0.03em]">{s.title}</h3>
              <p className="mt-3 text-[15.5px] leading-relaxed text-[#666]">{s.text}</p>
            </Reveal>
          ))}
        </div>
        <div className="mt-6 grid gap-4 md:grid-cols-4">
          {[[MessageCircle, "WhatsApp assistant"], [Languages, "10+ Indian languages"], [Wand2, "Brand memory"], [LayoutTemplate, "Every social size"]].map(([Icon, t], i) => {
            const I = Icon as typeof Globe;
            return <Reveal key={i} delay={i * 70} className="flex items-center gap-3 rounded-[24px] bg-white px-5 py-4 text-[15px] font-medium"><I className="size-5 text-[#ff3d8b]" />{t as string}</Reveal>;
          })}
        </div>
      </section>

      {/* ---------------- Pricing ---------------- */}
      <section id="pricing" className="mx-auto max-w-[1320px] scroll-mt-24 px-5 pb-28">
        <SectionTitle eyebrow="Pricing" title={<>Simple plans. <Serif>Real</Serif> results.</>} text="Start free. Upgrade when you're ready. Cancel anytime." />
        <div className="mt-16 grid gap-4 lg:grid-cols-3">
          {PLANS.map((p, i) => (
            <Reveal key={p.name} delay={i * 90} className={`relative rounded-[32px] p-8 ${p.hot ? "bg-[#111] text-white" : "bg-white"} shadow-[0_24px_60px_-40px_rgba(0,0,0,.35)]`}>
              {p.hot && <span className="absolute right-6 top-6 rounded-full bg-[conic-gradient(from_200deg,#ff6b3d,#ff3d8b,#8b5cf6,#ff6b3d)] px-3 py-1 text-[12px] font-semibold">Most popular</span>}
              <p className="text-[22px] font-bold">{p.name}</p>
              <p className={`mt-1 text-[14.5px] ${p.hot ? "text-white/60" : "text-[#777]"}`}>{p.desc}</p>
              <p className="mt-7 text-[54px] font-extrabold leading-none tracking-[-0.05em]">{p.price}<span className={`ml-1 text-[15px] font-medium tracking-normal ${p.hot ? "text-white/60" : "text-[#777]"}`}>{p.per}</span></p>
              <Link href="/signup" className={`mt-7 flex items-center justify-center gap-2 rounded-full py-3.5 text-[15px] font-semibold ${p.hot ? "bg-white text-[#111]" : "bg-[#111] text-white"}`}>Get started<ArrowRight className="size-4" /></Link>
              <ul className="mt-7 space-y-3 text-[15px]">{p.items.map((it) => <li key={it} className="flex items-center gap-2.5"><Check className={`size-4 ${p.hot ? "text-[#7ee0a8]" : "text-[#22a06b]"}`} strokeWidth={3} />{it}</li>)}</ul>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ---------------- FAQ ---------------- */}
      <section id="faq" className="mx-auto max-w-[900px] scroll-mt-24 px-5 pb-28">
        <SectionTitle eyebrow="FAQ" title={<>Questions, <Serif>answered</Serif></>} />
        <div className="mt-12 space-y-3">
          {FAQS.map((f, i) => (
            <div key={f.q} className="rounded-[24px] bg-white">
              <button onClick={() => setFaq(faq === i ? null : i)} className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left text-[17px] font-semibold">{f.q}<Plus className={`size-5 shrink-0 transition ${faq === i ? "rotate-45" : ""}`} /></button>
              {faq === i && <p className="px-6 pb-6 text-[15.5px] leading-relaxed text-[#666]">{f.a}</p>}
            </div>
          ))}
        </div>
      </section>

      {/* ---------------- CTA ---------------- */}
      <section className="px-5 pb-10">
        <div className="relative mx-auto max-w-[1320px] overflow-hidden rounded-[40px] bg-[#111] px-6 py-24 text-center text-white">
          <div aria-hidden className="absolute -left-20 -top-20 size-[420px] rounded-full bg-[#ff3d8b]/30 blur-[110px]" />
          <div aria-hidden className="absolute -bottom-24 -right-10 size-[420px] rounded-full bg-[#8b5cf6]/35 blur-[110px]" />
          <h2 className="relative text-[clamp(44px,7vw,104px)] font-extrabold leading-[0.92] tracking-[-0.06em]">Your business,<br /><span className="text-shine font-normal italic" style={{ fontFamily: "var(--font-playfair)" }}>beautifully</span> marketed.</h2>
          <p className="relative mx-auto mt-6 max-w-[520px] text-[17px] text-white/65">Start free today. Your first poster can be ready before your chai gets cold.</p>
          <Link href="/signup" className="relative mt-9 inline-flex items-center gap-2 rounded-full bg-white px-8 py-4 text-[16px] font-semibold text-[#111] transition hover:-translate-y-0.5">Start free with Vibly<ArrowRight className="size-4" /></Link>
        </div>
      </section>

      <footer className="mx-auto flex max-w-[1320px] flex-wrap items-center justify-between gap-4 px-5 py-10 text-[13.5px] text-[#777]">
        <VibelyLogo size={20} />
        <span>Sample work shows fictional businesses. Photos & video footage: <a href="https://www.pexels.com" target="_blank" rel="noreferrer" className="underline">Pexels</a>.</span>
        <span>© {new Date().getFullYear()} Vibly</span>
      </footer>
    </div>
  );
}
