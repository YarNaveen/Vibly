"use client";
/* eslint-disable @next/next/no-img-element */
/*
 * Nestwell Interiors: a calm, airy, white-and-warm-grey studio site.
 * Layout, type scale and motion follow a premium Framer service template:
 * Inter / Inter Display, near-black ink, warm off-white panels, a single coral dot accent,
 * bracketed section labels, pill buttons and soft fade-and-rise reveals.
 */
import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { Inter } from "next/font/google";
import { ArrowUpRight, Box, Check, Home as HomeIcon, IndianRupee, Menu, Plus, Sparkles, X } from "lucide-react";
import { px, type WorkSite } from "@/content/work";
import { CountUp, Marquee, P, Reveal, SampleBadge, useProgress } from "../kit";

const inter = Inter({ subsets: ["latin"], axes: ["opsz"], display: "swap" });

const INK = "#121212";
const MUTED = "#6e6e69";
const SOFT = "#f4f4f1";
const LINE = "#e6e6e2";
const ACC = "#e0483e";

/* Extra bright, white-and-oak interiors (Pexels) that match the template's airy image style. */
const EX = {
  openLiving: px("1571460", 2000), // open-plan living room with oak stair
  kitchenIsland: px("2724749", 1200), // white kitchen with island and pendants
  kitchenWhite: px("1080721", 1400), // white kitchen, quartz island, garden light
  dining: px("1571463", 1200), // light dining corner by glass doors
  kids: px("1648768", 1200), // white kids' room with tree mural
  apartment: px("1643383", 1400), // bright apartment living + dining
};

const NAV = [["About", "#about"], ["Services", "#services"], ["Process", "#process"], ["Projects", "#projects"], ["FAQ", "#faq"], ["Contact", "#contact"]] as const;

const Dot = ({ c = ACC, className = "" }: { c?: string; className?: string }) => (
  <span className={`inline-block size-[6px] shrink-0 rounded-full transition-transform duration-500 ${className}`} style={{ background: c }} />
);

/** [Bracketed] section label with the coral dot. */
const Tag = ({ children, light = false, center = false }: { children: string; light?: boolean; center?: boolean }) => (
  <p className={`flex items-center gap-2 text-[12px] font-medium uppercase leading-none tracking-[0.08em] ${center ? "justify-center" : ""}`} style={{ color: light ? "#fff" : INK }}>
    <Dot />[{children}]
  </p>
);

type BtnKind = "dark" | "light" | "outline" | "ghost";
const BTN: Record<BtnKind, string> = {
  dark: "bg-[#121212] text-white hover:bg-[#2b2b29]",
  light: "bg-white text-[#121212] hover:bg-[#f4f4f1]",
  outline: "border border-[#e6e6e2] bg-white text-[#121212] hover:border-[#121212]/25 hover:bg-[#f4f4f1]",
  ghost: "border border-white/20 bg-transparent text-white hover:border-white/50 hover:bg-white/[.06]",
};
function Btn({ children, kind = "dark", href = "#contact", onClick, type }: { children: ReactNode; kind?: BtnKind; href?: string; onClick?: () => void; type?: "submit" }) {
  const cls = `nw-btn group inline-flex h-[44px] items-center gap-2.5 whitespace-nowrap rounded-full px-5 text-[14px] font-medium leading-none transition-colors duration-300 ${BTN[kind]}`;
  const inner = (
    <>
      <Dot className="group-hover:scale-[1.7]" />
      <span className="relative block overflow-hidden">
        <span className="block transition-transform duration-500 [transition-timing-function:cubic-bezier(.22,1,.36,1)] group-hover:-translate-y-full">{children}</span>
        <span aria-hidden className="absolute inset-0 block translate-y-full transition-transform duration-500 [transition-timing-function:cubic-bezier(.22,1,.36,1)] group-hover:translate-y-0">{children}</span>
      </span>
    </>
  );
  if (type) return <button type={type} className={cls}>{inner}</button>;
  return <a href={href} onClick={onClick} className={cls}>{inner}</a>;
}

const H2 = ({ children, className = "", light = false }: { children: ReactNode; className?: string; light?: boolean }) => (
  <h2 className={`text-[clamp(34px,4.2vw,52px)] font-medium leading-[1.04] tracking-[-0.035em] ${className}`} style={{ color: light ? "#fff" : INK }}>{children}</h2>
);

export function HomeSite({ site }: { site: WorkSite }) {
  const [scrolled, setScrolled] = useState(false);
  const [menu, setMenu] = useState(false);
  const [open, setOpen] = useState(0);
  const [joined, setJoined] = useState(false);
  const [featRef, featP] = useProgress();

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 8);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);

  const rail: { src: string; w: string; alt: string }[] = [
    { src: P(site, 0, 900), w: "w-[300px] md:w-[400px]", alt: "Sunlit white living room" },
    { src: EX.kitchenWhite, w: "w-[260px] md:w-[300px]", alt: "White kitchen with quartz island" },
    { src: P(site, 13, 900), w: "w-[300px] md:w-[380px]", alt: "Marble bathroom with walnut vanity" },
    { src: P(site, 12, 900), w: "w-[240px] md:w-[300px]", alt: "Calm bedroom with art prints" },
    { src: P(site, 1, 900), w: "w-[300px] md:w-[400px]", alt: "Living room with sheer curtains" },
    { src: P(site, 5, 900), w: "w-[240px] md:w-[300px]", alt: "Curved sofa on herringbone floor" },
    { src: P(site, 10, 900), w: "w-[300px] md:w-[380px]", alt: "Modular kitchen with fluted shutters" },
    { src: P(site, 11, 900), w: "w-[240px] md:w-[300px]", alt: "Bedroom with plants and pendant light" },
  ];

  const services = [
    { t: "Living Rooms", d: "Layered lighting, soft textures and storage that keeps everyday clutter out of sight.", price: "From ₹2.4 L", src: P(site, 2, 900) },
    { t: "Modular Kitchens", d: "Quartz tops, soft-close drawers and task lighting planned around how you cook.", price: "From ₹1.8 L", src: EX.kitchenIsland },
    { t: "Bedrooms", d: "Quiet palettes, wardrobes that fit everything and lighting made for winding down.", price: "From ₹1.5 L", src: P(site, 12, 900) },
    { t: "Bathrooms", d: "Stone, brass and proper waterproofing, detailed once and done right.", price: "From ₹95,000", src: P(site, 13, 900) },
    { t: "Kids' Rooms", d: "Playful, safe rooms that grow with them, from first cot to study desk.", price: "From ₹1.2 L", src: EX.kids },
    { t: "Full Home Interiors", d: "Turnkey design and build for your apartment or villa: one team, one bill.", price: "From ₹9 L", src: EX.dining },
  ];

  const steps = [
    ["Book a free home visit", "Share your floor plan, budget and the rooms you want to start with. We visit, measure and listen."],
    ["Approve your 3D design", "Walk through every room in 3D, change what you like, and sign off on a fixed, itemised quote."],
    ["Move into a finished home", "Our own carpenters and painters build it, then we deep-clean, style and hand over the keys."],
  ];

  const why = [
    { I: IndianRupee, t: "A plan for your budget", d: "Three price options for every room, so you decide where to spend and where to save." },
    { I: Sparkles, t: "Details matter", d: "Hinges, edges, switch heights and grout lines: the small things that make a home feel finished." },
    { I: Box, t: "See it in 3D first", d: "A realistic walkthrough of every room before a single wall is touched. No surprises later." },
    { I: HomeIcon, t: "Respect for your home", d: "Covered floors, a tidy site every evening and one site manager who answers your calls." },
  ];

  const projects = [
    { t: "Bright Kitchen Refit", s: "Modular kitchen", a: "Villa, Kokapet", src: EX.kitchenWhite },
    { t: "Reading-Nook Living Room", s: "Living room", a: "Apartment, Kondapur", src: P(site, 5, 1400) },
    { t: "Soft-White Master Suite", s: "Bedroom", a: "Jubilee Hills", src: P(site, 11, 1400) },
    { t: "Calm 2 BHK, Ready to Move", s: "Full home", a: "Gachibowli", src: EX.apartment },
  ];

  const quotes = [
    { t: "The 3D walkthrough meant zero surprises. What we approved on screen is exactly the home we live in today.", n: "Priya & Karthik", w: "3 BHK · Gachibowli" },
    { t: "One site manager, one bill and no chasing carpenters. Our kitchen was ready a week before Diwali.", n: "Farhan Qureshi", w: "Villa · Kokapet" },
    { t: "They listened more than they talked. The bedroom finally feels quiet, and the storage fits everything.", n: "Lakshmi Varma", w: "Apartment · Jubilee Hills" },
  ];

  const faqs = [
    ["How long does a full home take?", "Most 2 and 3 BHK homes are handed over in 40 to 50 days from design sign-off. We share a week-by-week schedule before work starts."],
    ["Can I see the design before you build?", "Yes. You get a 3D walkthrough of every room and can change layouts, finishes and colours until you are happy."],
    ["Will my quote change halfway through?", "No. Your quote is fixed and itemised once you approve the design. Anything new you add is priced and agreed in writing first."],
    ["Do you work on single rooms?", "Absolutely. Many clients start with a kitchen or a bedroom and come back for the rest of the home later."],
    ["What does the warranty cover?", "Ten years on carpentry and modular work, and one year on civil, electrical and painting, with a free check-up after six months."],
  ];

  const go = () => setMenu(false);
  const subscribe = (e: FormEvent) => { e.preventDefault(); setJoined(true); };

  return (
    <div className={`${inter.className} nw min-h-screen overflow-x-clip bg-white antialiased`} style={{ color: INK }}>
      <style>{`
        .nw { scroll-behavior: smooth; }
        html:has(.nw) { scroll-behavior: smooth; scroll-padding-top: 84px; }
        @keyframes nw-up { from { opacity: 0; transform: translateY(24px); } to { opacity: 1; transform: none; } }
        @keyframes nw-fade { from { opacity: 0; } to { opacity: 1; } }
        .nw-up { opacity: 0; animation: nw-up 1s cubic-bezier(.22,1,.36,1) forwards; }
        .nw-fade { opacity: 0; animation: nw-fade 1.2s cubic-bezier(.22,1,.36,1) forwards; }
        .nw-rail:hover > div { animation-play-state: paused; }
        @media (prefers-reduced-motion: reduce) { .nw-up, .nw-fade { animation: none; opacity: 1; } }
      `}</style>

      {/* Navigation */}
      <header className={`fixed inset-x-0 top-0 z-50 border-b bg-white/90 backdrop-blur-md transition-colors duration-300 ${scrolled ? "border-[#e6e6e2]" : "border-transparent"}`}>
        <div className="flex h-[72px] items-center justify-between px-5 md:px-10">
          <a href="#top" className="text-[21px] font-semibold tracking-[-0.045em]" onClick={go}>Nestwell<span style={{ color: ACC }}>.</span></a>
          <nav className="absolute left-1/2 hidden -translate-x-1/2 gap-8 text-[14px] font-medium lg:flex">
            {NAV.map(([l, h]) => <a key={l} href={h} className="text-[#6e6e69] transition-colors hover:text-[#121212]">{l}</a>)}
          </nav>
          <div className="flex items-center gap-2">
            <span className="hidden sm:block"><Btn>Book a Free Visit</Btn></span>
            <button aria-label={menu ? "Close menu" : "Open menu"} onClick={() => setMenu(!menu)} className="grid size-11 place-items-center rounded-full border border-[#e6e6e2] transition-colors hover:bg-[#f4f4f1] lg:hidden">
              {menu ? <X className="size-5" /> : <Menu className="size-5" />}
            </button>
          </div>
        </div>
        <div className="grid transition-[grid-template-rows] duration-500 lg:hidden" style={{ gridTemplateRows: menu ? "1fr" : "0fr" }}>
          <div className="overflow-hidden">
            <nav className="flex flex-col gap-1 px-5 pb-6 pt-2">
              {NAV.map(([l, h]) => <a key={l} href={h} onClick={go} className="rounded-2xl px-4 py-3 text-[18px] font-medium tracking-[-0.02em] transition-colors hover:bg-[#f4f4f1]">{l}</a>)}
              <div className="mt-3 px-1 sm:hidden"><Btn onClick={go}>Book a Free Visit</Btn></div>
            </nav>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section id="top" className="px-5 pb-16 pt-[150px] text-center md:pb-20 md:pt-[170px]">
        <div className="nw-up" style={{ animationDelay: "0s" }}><Tag center>Calm homes. Clear plans.</Tag></div>
        <h1 className="nw-up mx-auto mt-6 max-w-[860px] text-[clamp(42px,5.6vw,68px)] font-medium leading-[1.04] tracking-[-0.035em]" style={{ animationDelay: ".08s" }}>
          A home that feels like you,<br className="hidden sm:block" /> without the stress.
        </h1>
        <p className="nw-up mx-auto mt-6 max-w-[620px] text-[17px] leading-[1.6] tracking-[-0.01em] md:text-[18px]" style={{ color: MUTED, animationDelay: ".16s" }}>
          From a single bedroom to a full villa, {site.name} designs and builds light-filled interiors across {site.city}. See every room in 3D, approve one fixed quote, and let our team handle the rest.
        </p>
        <div className="nw-up mt-8 flex flex-wrap justify-center gap-3" style={{ animationDelay: ".24s" }}>
          <Btn>Book a Free Visit</Btn>
          <Btn kind="outline" href="#services">Explore Our Services</Btn>
        </div>
        <ul className="nw-up mt-7 flex flex-wrap justify-center gap-x-6 gap-y-2 text-[13px]" style={{ color: MUTED, animationDelay: ".32s" }}>
          {["Free 3D design", "Fixed quotes", "10-year warranty"].map((t) => <li key={t} className="flex items-center gap-1.5"><Check className="size-3.5" style={{ color: ACC }} strokeWidth={2.2} />{t}</li>)}
        </ul>
      </section>

      {/* Photo rail */}
      <section className="nw-fade" style={{ animationDelay: ".35s" }} aria-label="Recent interiors">
        <Marquee seconds={70} className="nw-rail">
          {rail.map((r, i) => (
            <div key={i} className={`mr-3 h-[300px] shrink-0 overflow-hidden rounded-[20px] md:mr-4 md:h-[400px] ${r.w}`}>
              <img src={r.src} alt={r.alt} className="size-full object-cover transition-transform duration-[1.2s] hover:scale-[1.04]" />
            </div>
          ))}
        </Marquee>
      </section>

      {/* Stats */}
      <section className="mx-auto grid max-w-[1160px] grid-cols-2 gap-y-12 px-5 py-20 md:grid-cols-4 md:px-5 md:py-24">
        {[["120+", "Homes delivered"], ["98%", "Clients who refer us"], ["45", "Days, average handover"], ["10 yr", "Warranty on carpentry"]].map(([n, l], i) => (
          <Reveal key={l} delay={i * 80} y={36} duration={1000} className="border-l pl-5" style={{ borderColor: LINE }}>
            <CountUp value={n} className="block text-[clamp(40px,4.2vw,56px)] font-medium leading-none tracking-[-0.04em]" />
            <span className="mt-3 block text-[15px]" style={{ color: MUTED }}>{l}</span>
          </Reveal>
        ))}
      </section>

      {/* The Nestwell difference */}
      <section id="about" className="mx-auto max-w-[1160px] px-5 pb-24 pt-6 md:pb-32">
        <div className="grid gap-8 md:grid-cols-2 md:gap-16">
          <Reveal y={36} duration={1000}>
            <Tag>The Nestwell difference</Tag>
            <H2 className="mt-5 max-w-[480px] !text-[clamp(32px,3.4vw,44px)]">More room for the life that happens at home.</H2>
          </Reveal>
          <Reveal y={36} duration={1000} delay={100}>
            <p className="text-[17px] leading-[1.6] tracking-[-0.01em] md:text-[18px]" style={{ color: MUTED }}>
              A well-planned home changes how a day feels. We start with how your family actually lives, then plan light, storage and materials around it, so mornings run smoother and evenings feel slower.
            </p>
            <div className="mt-7"><Btn kind="outline" href="#process">See How We Work</Btn></div>
          </Reveal>
        </div>
        <Reveal y={60} duration={1200} className="mt-14 md:mt-20">
          <div ref={featRef} className="relative h-[420px] overflow-hidden rounded-[24px] md:h-[620px]">
            <img src={EX.openLiving} alt="Open-plan living room with oak staircase and soft daylight" className="absolute inset-0 size-full object-cover will-change-transform" style={{ transform: `scale(${1.14 - featP * 0.14})` }} />
            <div className="absolute bottom-4 left-4 flex items-center gap-2.5 rounded-full border border-white/40 bg-white/60 px-4 py-2.5 text-[14px] font-medium backdrop-blur-[10px] md:bottom-6 md:left-6">
              <Dot />One designer with you, from sketch to styling
            </div>
          </div>
        </Reveal>
      </section>

      {/* Services */}
      <section id="services" className="px-5 py-24 md:py-32" style={{ background: SOFT }}>
        <Reveal y={36} duration={1000} className="mx-auto max-w-[760px] text-center">
          <Tag center>Our services</Tag>
          <H2 className="mt-5">The right design for every room.</H2>
          <p className="mx-auto mt-5 max-w-[600px] text-[17px] leading-[1.6] md:text-[18px]" style={{ color: MUTED }}>Start with one room or plan the whole home. Every service includes a free 3D design and a fixed, itemised quote.</p>
        </Reveal>
        <div className="mx-auto mt-14 grid max-w-[1160px] gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {services.map((s, i) => (
            <Reveal key={s.t} delay={(i % 3) * 90} y={36} duration={1000}>
              <a href="#contact" className="group block h-full rounded-[22px] border bg-white p-2 transition-[box-shadow,transform] duration-500 hover:-translate-y-1 hover:shadow-[0_24px_50px_-28px_rgba(18,18,18,.28)]" style={{ borderColor: "rgba(18,18,18,.06)" }}>
                <div className="relative h-[240px] overflow-hidden rounded-[16px]">
                  <img src={s.src} alt={s.t} className="size-full object-cover transition-transform duration-[900ms] [transition-timing-function:cubic-bezier(.22,1,.36,1)] group-hover:scale-[1.06]" />
                  <span className="absolute left-3 top-3 rounded-full bg-white/85 px-3 py-1.5 text-[12px] font-medium leading-none backdrop-blur-[10px]">0{i + 1}</span>
                </div>
                <div className="px-4 pb-5 pt-5">
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="text-[22px] font-medium leading-[1.25] tracking-[-0.02em]">{s.t}</h3>
                    <ArrowUpRight className="mt-1 size-5 shrink-0 -translate-x-1 translate-y-1 opacity-0 transition duration-500 group-hover:translate-x-0 group-hover:translate-y-0 group-hover:opacity-100" />
                  </div>
                  <p className="mt-2.5 text-[15px] leading-[1.6]" style={{ color: MUTED }}>{s.d}</p>
                  <p className="mt-4 text-[13px] font-medium">{s.price}</p>
                </div>
              </a>
            </Reveal>
          ))}
        </div>
        <div className="mt-12 flex justify-center"><Btn>Get a Free Quote</Btn></div>
      </section>

      {/* How it works */}
      <section id="process" className="px-5 py-24 md:py-32">
        <Reveal y={36} duration={1000} className="text-center">
          <Tag center>How it works</Tag>
          <H2 className="mt-5">A simpler way to a finished home.</H2>
        </Reveal>
        <div className="mx-auto mt-14 grid max-w-[1160px] gap-4 md:grid-cols-3">
          {steps.map(([t, d], i) => (
            <Reveal key={t} delay={i * 100} y={36} duration={1000} className="h-full">
              <div className="group h-full rounded-[22px] p-7 transition-colors duration-500 hover:bg-[#ecece8]" style={{ background: SOFT }}>
                <div className="flex items-center justify-between">
                  <span className="grid size-10 place-items-center rounded-full bg-white text-[14px] font-medium">0{i + 1}</span>
                  <Dot className="group-hover:scale-[1.7]" />
                </div>
                <h3 className="mt-12 text-[22px] font-medium leading-[1.25] tracking-[-0.02em]">{t}</h3>
                <p className="mt-2.5 text-[15px] leading-[1.6]" style={{ color: MUTED }}>{d}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Why Nestwell (dark) */}
      <section className="px-5 py-24 md:py-32" style={{ background: INK }}>
        <Reveal y={36} duration={1000} className="text-center">
          <Tag center light>Why Nestwell</Tag>
          <H2 light className="mt-5">Thoughtful design. Dependable build.</H2>
        </Reveal>
        <div className="mx-auto mt-14 grid max-w-[1160px] gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {why.map(({ I, t, d }, i) => (
            <Reveal key={t} delay={i * 90} y={36} duration={1000} className="h-full">
              <div className="group h-full rounded-[22px] bg-white p-7 transition-transform duration-500 hover:-translate-y-1">
                <span className="grid size-12 place-items-center rounded-full transition-colors duration-500 group-hover:bg-[#121212] group-hover:text-white" style={{ background: SOFT }}><I className="size-[18px]" strokeWidth={1.7} /></span>
                <h3 className="mt-10 text-[19px] font-medium leading-[1.3] tracking-[-0.015em]">{t}</h3>
                <p className="mt-2.5 text-[15px] leading-[1.6]" style={{ color: MUTED }}>{d}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Featured projects */}
      <section id="projects" className="px-5 py-24 md:py-32">
        <Reveal y={36} duration={1000} className="mx-auto max-w-[760px] text-center">
          <Tag center>Featured projects</Tag>
          <H2 className="mt-5">Lighter homes, made simple.</H2>
          <p className="mx-auto mt-5 max-w-[600px] text-[17px] leading-[1.6] md:text-[18px]" style={{ color: MUTED }}>A few recent homes we designed and built across {site.city}, from single rooms to complete apartments.</p>
        </Reveal>
        <div className="mx-auto mt-14 grid max-w-[1160px] gap-4 md:grid-cols-2">
          {projects.map((p, i) => (
            <Reveal key={p.t} delay={(i % 2) * 100} y={36} duration={1000}>
              <div className="group relative h-[380px] overflow-hidden rounded-[22px] md:h-[460px]">
                <img src={p.src} alt={p.t} className="absolute inset-0 size-full object-cover transition-transform duration-[1.2s] [transition-timing-function:cubic-bezier(.22,1,.36,1)] group-hover:scale-[1.05]" />
                <div className="absolute inset-0 bg-[linear-gradient(160deg,rgba(18,18,18,.28),transparent_50%)]" />
                <div className="absolute left-3 top-3 w-[min(250px,calc(100%-24px))] rounded-[16px] border border-white/25 bg-white/15 p-4 text-white backdrop-blur-[14px] md:left-4 md:top-4">
                  <p className="text-[21px] font-medium leading-[1.15] tracking-[-0.02em]">{p.t}</p>
                  <dl className="mt-4 text-[12.5px]">
                    <div className="flex justify-between gap-3 border-t border-white/25 py-2"><dt className="opacity-75">Service</dt><dd className="font-medium">{p.s}</dd></div>
                    <div className="flex justify-between gap-3 border-t border-white/25 pt-2"><dt className="opacity-75">Space</dt><dd className="font-medium">{p.a}</dd></div>
                  </dl>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Kind words */}
      <section className="px-5 pb-24 md:pb-32">
        <Reveal y={36} duration={1000} className="text-center">
          <Tag center>Kind words</Tag>
          <H2 className="mt-5">A little more room to breathe.</H2>
        </Reveal>
        <div className="mx-auto mt-14 grid max-w-[1160px] gap-4 md:grid-cols-3">
          {quotes.map((q, i) => (
            <Reveal key={q.n} delay={i * 100} y={36} duration={1000} className="h-full">
              <figure className="flex h-full flex-col justify-between rounded-[22px] p-7 md:p-8" style={{ background: SOFT }}>
                <div>
                  <span className="block text-[44px] font-semibold leading-[.6]" style={{ color: ACC }} aria-hidden>&ldquo;</span>
                  <blockquote className="mt-5 text-[17px] leading-[1.55] tracking-[-0.01em]">&ldquo;{q.t}&rdquo;</blockquote>
                </div>
                <figcaption className="mt-10 flex items-center gap-3">
                  <span className="grid size-10 place-items-center rounded-full text-[13px] font-semibold text-white" style={{ background: INK }}>{q.n.split(" ").filter((w) => w !== "&").map((w) => w[0]).slice(0, 2).join("")}</span>
                  <span><span className="block text-[16px] font-medium leading-tight">{q.n}</span><span className="mt-0.5 block text-[13px]" style={{ color: MUTED }}>{q.w}</span></span>
                </figcaption>
              </figure>
            </Reveal>
          ))}
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="px-5 py-24 md:py-32" style={{ background: SOFT }}>
        <div className="mx-auto grid max-w-[1160px] gap-12 md:grid-cols-[1fr_1.15fr] md:gap-16">
          <Reveal y={36} duration={1000} className="md:sticky md:top-28 md:self-start">
            <Tag>FAQ</Tag>
            <H2 className="mt-5 max-w-[440px]">Good to know before your visit.</H2>
            <p className="mt-5 max-w-[420px] text-[17px] leading-[1.6] md:text-[18px]" style={{ color: MUTED }}>Quick answers to the questions homeowners ask us most. Anything else, ask us on WhatsApp or during your free home visit.</p>
            <div className="mt-7"><Btn kind="outline">Ask a Question</Btn></div>
          </Reveal>
          <div className="flex flex-col gap-3">
            {faqs.map(([q, a], i) => (
              <Reveal key={q} delay={i * 60} y={36} duration={1000}>
                <button onClick={() => setOpen(open === i ? -1 : i)} aria-expanded={open === i} className="block w-full rounded-[18px] bg-white px-5 py-5 text-left transition-shadow duration-300 hover:shadow-[0_14px_30px_-20px_rgba(18,18,18,.25)] md:px-6">
                  <span className="flex items-center justify-between gap-6 text-[17px] font-medium leading-snug tracking-[-0.01em]">
                    {q}
                    <span className="grid size-8 shrink-0 place-items-center rounded-full transition-colors duration-300" style={{ background: open === i ? INK : SOFT, color: open === i ? "#fff" : INK }}>
                      <Plus className="size-4 transition-transform duration-500" style={{ transform: open === i ? "rotate(45deg)" : "none" }} />
                    </span>
                  </span>
                  <span className="grid transition-[grid-template-rows] duration-500 [transition-timing-function:cubic-bezier(.22,1,.36,1)]" style={{ gridTemplateRows: open === i ? "1fr" : "0fr" }}>
                    <span className="overflow-hidden"><span className="block max-w-[520px] pt-3 text-[15px] leading-[1.6]" style={{ color: MUTED }}>{a}</span></span>
                  </span>
                </button>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Get started */}
      <section id="contact" className="px-5 py-24 md:py-32">
        <Reveal y={48} duration={1200} className="relative mx-auto max-w-[1160px] overflow-hidden rounded-[24px]">
          <img src={P(site, 1, 2000)} alt="Airy living room with sheer white curtains" className="absolute inset-0 size-full object-cover" />
          <div className="absolute inset-0 bg-[#121212]/45" />
          <div className="relative px-6 py-24 text-center text-white md:py-32">
            <Tag center light>Get started</Tag>
            <h2 className="mx-auto mt-5 max-w-[640px] text-[clamp(34px,4.2vw,52px)] font-medium leading-[1.04] tracking-[-0.035em]">Ready for a calmer home?</h2>
            <p className="mx-auto mt-5 max-w-[520px] text-[17px] leading-[1.6] text-white/80 md:text-[18px]">Tell us a little about your space. We will visit, measure and share first ideas, free of charge, anywhere in {site.city}.</p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <Btn kind="light" href={`tel:${site.contact.phone.replace(/\s/g, "")}`}>Book Your Free Home Visit</Btn>
            </div>
            <p className="mt-6 text-[13px] text-white/70">Or call {site.contact.phone} · {site.contact.hours}</p>
          </div>
        </Reveal>
      </section>

      {/* Footer */}
      <footer className="overflow-hidden px-5 pb-24 pt-20 text-white md:px-10 md:pt-24" style={{ background: INK }}>
        <div className="flex flex-col justify-between gap-8 md:flex-row md:items-end">
          <Reveal y={36} duration={1000}>
            <Tag light>Nestwell Interiors</Tag>
            <h2 className="mt-5 max-w-[520px] text-[clamp(32px,3.4vw,44px)] font-medium leading-[1.1] tracking-[-0.03em]">A calmer home starts with one simple visit.</h2>
          </Reveal>
          <div className="flex flex-wrap gap-3 md:flex-col md:items-end">
            <Btn kind="light">Book a Free Visit</Btn>
            <Btn kind="ghost" href="#services">Explore Services</Btn>
          </div>
        </div>
        <div className="mt-14 grid gap-10 border-t border-white/10 pt-12 text-[15px] sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <p className="text-[12px] font-medium uppercase tracking-[0.08em] text-white/45">Explore</p>
            <ul className="mt-5 space-y-3">{[["Home", "#top"], ["About", "#about"], ["Services", "#services"], ["Projects", "#projects"]].map(([l, h], i) => <li key={l}><a href={h} className={`transition-colors hover:text-white ${i === 0 ? "text-white" : "text-white/65"}`}>{l}</a></li>)}</ul>
          </div>
          <div>
            <p className="text-[12px] font-medium uppercase tracking-[0.08em] text-white/45">Company</p>
            <ul className="mt-5 space-y-3">{[["Process", "#process"], ["FAQ", "#faq"], ["Contact", "#contact"]].map(([l, h]) => <li key={l}><a href={h} className="text-white/65 transition-colors hover:text-white">{l}</a></li>)}
              <li><a href="https://www.instagram.com/" target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-white/65 transition-colors hover:text-white">Instagram<ArrowUpRight className="size-3.5" /></a></li>
            </ul>
          </div>
          <div>
            <p className="text-[12px] font-medium uppercase tracking-[0.08em] text-white/45">Get in touch</p>
            <ul className="mt-5 space-y-3 text-white/65">
              <li><a href="mailto:hello@nestwell.example" className="transition-colors hover:text-white">hello@nestwell.example</a></li>
              <li><a href={`tel:${site.contact.phone.replace(/\s/g, "")}`} className="transition-colors hover:text-white">{site.contact.phone}</a></li>
              <li>{site.contact.hours}</li>
              <li>{site.contact.address}</li>
            </ul>
          </div>
          <div>
            <p className="text-[12px] font-medium uppercase tracking-[0.08em] text-white/45">Newsletter</p>
            <p className="mt-5 max-w-[280px] text-white/65">Storage ideas, festive styling tips and new projects, once a month.</p>
            {joined ? (
              <p className="mt-5 flex items-center gap-2 text-white"><Check className="size-4" style={{ color: ACC }} />Thanks, you are on the list.</p>
            ) : (
              <form onSubmit={subscribe} className="mt-5 flex flex-col items-start gap-3">
                <input type="email" required placeholder="Your email address" aria-label="Email address" className="h-[44px] w-full rounded-full border border-white/10 bg-white/[.06] px-5 text-[14px] text-white outline-none transition-colors placeholder:text-white/40 focus:border-white/35" />
                <Btn kind="light" type="submit">Subscribe</Btn>
              </form>
            )}
          </div>
        </div>
        <Reveal y={60} duration={1400}>
          <p aria-hidden className="mt-16 select-none text-center text-[clamp(88px,22.5vw,330px)] font-semibold leading-[.8] tracking-[-0.06em] md:mt-20">Nestwell</p>
        </Reveal>
        <div className="mt-10 flex flex-col justify-between gap-3 text-[13px] text-white/50 md:flex-row">
          <p>© 2026 Nestwell Interiors, {site.city}. Sample website made with Vibly.</p>
          <p>Free 3D design • Fixed quotes • 10-year warranty</p>
        </div>
      </footer>
      <SampleBadge site={site} />
    </div>
  );
}
