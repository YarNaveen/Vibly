"use client";
/* eslint-disable @next/next/no-img-element */
/*
 * Sunrise Family Clinic: a calm, clinical "care network" template. Light grey page with
 * rounded dark panels, a liquid-blue hero, bracketed headlines, Geist Mono labels with
 * square bullets, duotone-blue department photos and dot-matrix numerals.
 */
import { useEffect, useState, type CSSProperties, type ReactNode } from "react";
import { Doto, Geist_Mono, Inter } from "next/font/google";
import { ArrowUpRight, CalendarDays, Clock3, Menu, Phone, X } from "lucide-react";
import type { WorkSite } from "@/content/work";
import { px } from "@/content/work";
import { P, Reveal, SampleBadge, useClock, useInView } from "../kit";

const inter = Inter({ subsets: ["latin"], axes: ["opsz"], display: "swap" });
const geistMono = Geist_Mono({ subsets: ["latin"], weight: ["400", "500", "600"], display: "swap" });
const doto = Doto({ subsets: ["latin"], weight: ["700", "800"], display: "swap" });

const SANS = inter.style.fontFamily;
const MONO = geistMono.style.fontFamily;
const DOT = doto.style.fontFamily;

const C = {
  page: "#e3e4e6", card: "#eeeff1", card2: "#f2f4f7", ink: "#16181c", ink2: "#121316", panel: "#22252b",
  blue: "#1e5a8c", sky: "#8fc4f2", pale: "#d3e7f8", muted: "#5e636b", muted2: "#8d939c",
};
const DISPLAY: CSSProperties = { fontFamily: SANS, fontVariationSettings: "'opsz' 32", fontWeight: 360, letterSpacing: "-0.045em" };
const WA = "https://wa.me/919000033333?text=";
const wa = (t: string) => `${WA}${encodeURIComponent(t)}`;

/* ---------- small pieces ---------- */
const Mono = ({ children, className = "", style }: { children: ReactNode; className?: string; style?: CSSProperties }) => (
  <span className={`text-[11px] uppercase tracking-[0.08em] ${className}`} style={{ fontFamily: MONO, ...style }}>{children}</span>
);
const Sq = ({ c = C.blue, className = "" }: { c?: string; className?: string }) => <span className={`inline-block size-[6px] shrink-0 ${className}`} style={{ background: c }} />;
const Tag = ({ children, dark = false }: { children: ReactNode; dark?: boolean }) => (
  <p className="flex items-center gap-2.5"><Sq c={dark ? C.sky : C.blue} /><Mono style={{ color: dark ? "rgba(242,244,247,.7)" : C.ink }}>{children}</Mono></p>
);
const H2 = ({ children, className = "", dark = false }: { children: ReactNode; className?: string; dark?: boolean }) => (
  <h2 className={`text-[clamp(36px,3.9vw,56px)] leading-[1.03] ${className}`} style={{ ...DISPLAY, color: dark ? "#f2f4f7" : C.ink }}>{children}</h2>
);

type BtnKind = "dark" | "light" | "ghost" | "outline";
function Btn({ href, children, kind = "dark", className = "", external = false }: { href: string; children: ReactNode; kind?: BtnKind; className?: string; external?: boolean }) {
  const styles: Record<BtnKind, string> = {
    dark: "bg-[#16181c] text-[#f2f4f7] hover:bg-[#1e5a8c]",
    light: "bg-[#f2f4f7] text-[#16181c] hover:bg-white shadow-[0_8px_30px_-12px_rgba(0,0,0,.5)]",
    ghost: "border border-white/25 bg-white/[.06] text-[#f2f4f7] backdrop-blur hover:border-white/50 hover:bg-white/[.12]",
    outline: "border border-[#16181c]/20 bg-transparent text-[#16181c] hover:border-[#1e5a8c] hover:bg-[#1e5a8c] hover:text-white",
  };
  const sq = kind === "light" || kind === "outline" ? C.blue : C.sky;
  return (
    <a href={href} target={external ? "_blank" : undefined} rel={external ? "noreferrer" : undefined}
      className={`hc-btn group inline-flex items-center justify-center gap-2.5 rounded-[5px] px-4 py-[11px] text-[11px] font-semibold uppercase tracking-[0.08em] transition-all duration-300 hover:-translate-y-px ${styles[kind]} ${className}`}
      style={{ fontFamily: MONO }}>
      <span className="hc-sq inline-block size-[6px] transition-transform duration-300" style={{ background: sq }} />
      {children}
    </a>
  );
}

/** Thin L-shaped corners around a box. */
const Corners = ({ c = "rgba(255,255,255,.55)", s = 14, inset = 0 }: { c?: string; s?: number; inset?: number }) => (
  <>
    {(["left-top", "right-top", "left-bottom", "right-bottom"] as const).map((k) => {
      const [h, v] = k.split("-");
      return <span key={k} className="pointer-events-none absolute" style={{ [h]: inset, [v]: inset, width: s, height: s, [`border${h === "left" ? "Left" : "Right"}`]: `1px solid ${c}`, [`border${v === "top" ? "Top" : "Bottom"}`]: `1px solid ${c}` } as CSSProperties} />;
    })}
  </>
);

/** Our wordmark: a rising sun drawn in dots over a horizon line. */
function Logo({ light = true, size = 1 }: { light?: boolean; size?: number }) {
  const ink = light ? "#f2f4f7" : C.ink;
  return (
    <span className="inline-flex items-center gap-2.5" style={{ transform: `scale(${size})`, transformOrigin: "left center" }}>
      <svg width="22" height="18" viewBox="0 0 22 18" aria-hidden>
        <path d="M4 13a7 7 0 0 1 14 0Z" fill={C.sky} />
        {[[11, 2], [4.2, 4.8], [17.8, 4.8], [1.4, 10.2], [20.6, 10.2]].map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r="1.35" fill={light ? "#f2f4f7" : C.blue} />)}
        <rect x="0" y="15" width="22" height="1.6" rx=".8" fill={ink} />
      </svg>
      <span className="text-[15px] font-medium tracking-[0.2em]" style={{ fontFamily: SANS, color: ink }}>SUNRISE</span>
    </span>
  );
}

/** Duotone-blue photo, like a hospital brochure. */
function Duo({ src, alt, className = "", tone = C.blue }: { src: string; alt: string; className?: string; tone?: string }) {
  return (
    <div className={`relative overflow-hidden ${className}`} style={{ background: "#0b1c2c" }}>
      <img src={src} alt={alt} loading="lazy" className="size-full object-cover grayscale brightness-[.8] contrast-[1.2] transition-transform duration-[1.2s] ease-[cubic-bezier(.2,.75,.2,1)] group-hover:scale-[1.06]" />
      <div className="absolute inset-0 mix-blend-multiply" style={{ background: tone }} />
      <div className="absolute inset-0 mix-blend-screen opacity-30" style={{ background: "linear-gradient(180deg, rgba(30,90,140,.0), rgba(30,90,140,.35))" }} />
    </div>
  );
}

/** The liquid-blue hero backdrop: displaced colour bands, drawn once and drifted on the GPU. */
function Liquid() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
      <svg className="hc-liquid absolute -inset-[8%] h-[116%] w-[116%]" viewBox="0 0 1440 820" preserveAspectRatio="xMidYMid slice">
        <defs>
          <linearGradient id="hc-bands" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="420" y2="120" spreadMethod="reflect">
            <stop offset="0" stopColor="#03060b" />
            <stop offset=".22" stopColor="#0d2a47" />
            <stop offset=".42" stopColor="#2a6db0" />
            <stop offset=".52" stopColor="#9cc8f0" />
            <stop offset=".6" stopColor="#3577bb" />
            <stop offset=".8" stopColor="#123a63" />
            <stop offset="1" stopColor="#05090f" />
          </linearGradient>
          <filter id="hc-liq" x="-10%" y="-10%" width="120%" height="120%">
            <feTurbulence type="fractalNoise" baseFrequency="0.0011 0.0024" numOctaves="2" seed="11" result="n" />
            <feDisplacementMap in="SourceGraphic" in2="n" scale="640" xChannelSelector="R" yChannelSelector="G" />
            <feGaussianBlur stdDeviation="3" />
          </filter>
        </defs>
        <rect x="-200" y="-200" width="1840" height="1220" fill="url(#hc-bands)" filter="url(#hc-liq)" />
      </svg>
      <div className="hc-glow absolute -left-[10%] top-[10%] size-[620px] rounded-full opacity-60 blur-[110px]" style={{ background: "#2f78c4" }} />
      <div className="hc-glow2 absolute -right-[8%] -top-[20%] size-[520px] rounded-full opacity-40 blur-[120px]" style={{ background: "#7fb6ea" }} />
      <div className="absolute inset-0" style={{ background: "radial-gradient(ellipse at 50% 45%, rgba(10,30,55,.15), rgba(3,6,11,.45) 85%)" }} />
      <div className="hc-grain absolute inset-0 opacity-[.22] mix-blend-overlay" />
    </div>
  );
}

/** Dot-matrix counter that keeps leading zeros ("03") and suffixes ("24H"). */
function DotCount({ value }: { value: string }) {
  const [ref, on] = useInView<HTMLSpanElement>(0.4);
  const m = /\d+/.exec(value)!;
  const target = Number(m[0]);
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!on) return;
    const t0 = performance.now();
    let raf = 0;
    const step = (t: number) => { const k = Math.min(1, (t - t0) / 1400); setN(Math.round(target * (1 - Math.pow(1 - k, 3)))); if (k < 1) raf = requestAnimationFrame(step); };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [on, target]);
  return (
    <span ref={ref} className="block text-[54px] leading-none" style={{ fontFamily: DOT, fontWeight: 800, color: C.sky }}>
      {value.slice(0, m.index)}{String(n).padStart(m[0].length, "0")}{value.slice(m.index + m[0].length)}
    </span>
  );
}

/* ---------- content ---------- */
const NEW = { kidsDr: "32160036", bp: "32417921", blood: "12193090", visit: "18870282", child: "5998443", sugar: "6823415", physio: "4506112", lab: "3735786", bpCheck: "7108334" };

const DEPTS = [
  { t: "Family & General Medicine", d: "Fevers, infections, BP, thyroid and the everyday care your whole family needs.", img: (s: WorkSite) => P(s, 7, 900), alt: "Stethoscope and medicines on a desk" },
  { t: "Heart & BP Clinic", d: "ECG, blood pressure tracking and cardiac risk checks with a clear plan.", img: () => px(NEW.bpCheck, 900), alt: "Nurse checking a patient's blood pressure" },
  { t: "Child Care & Vaccines", d: "Growth checks, vaccine schedules and same-day slots for poorly little ones.", img: () => px(NEW.child, 900), alt: "Doctor talking with a young girl" },
  { t: "Diabetes & Thyroid", d: "Sugar, HbA1c and thyroid tests with diet plans reviewed every quarter.", img: () => px(NEW.sugar, 900), alt: "Hands using a glucose meter" },
  { t: "Bones, Joints & Physio", d: "Back, knee and post-surgery rehab with a weekly exercise plan.", img: () => px(NEW.physio, 900), alt: "Physiotherapist guiding an exercise" },
  { t: "Lab & Diagnostics", d: "Blood tests in-house with home sample pickup and reports on WhatsApp.", img: () => px(NEW.lab, 900), alt: "Lab technician pipetting samples" },
];

const PACKS = [
  { t: "Essential Health Check", d: "A yearly baseline for adults under 40.", inc: "CBC, sugar, lipid profile and TSH.", price: "₹999", tests: ["Complete blood count", "Fasting sugar & HbA1c", "Lipid profile", "Thyroid (TSH)", "Doctor consultation"] },
  { t: "Full Body Check-up", d: "Our most booked package, 60+ tests.", inc: "liver, kidney, vitamin D, B12 and ECG.", price: "₹2,499", tests: ["Everything in Essential", "Liver & kidney function", "Vitamin D & B12", "ECG", "Doctor review + diet plan"] },
  { t: "Heart Health Screening", d: "A focused look at cardiac risk factors.", inc: "ECG, BP review, lipids and hs-CRP.", price: "₹1,999", tests: ["ECG at rest", "BP review with a physician", "Advanced lipid profile", "hs-CRP", "Cardiac risk score"] },
  { t: "Women's Wellness", d: "Preventive checks for every life stage.", inc: "iron, thyroid, vitamin D and a gynae consult.", price: "₹2,199", tests: ["Haemoglobin & iron studies", "Thyroid profile", "Vitamin D & calcium", "Pap smear (on request)", "Gynaecologist consultation"] },
];

const DOCTORS = [
  { n: "Dr. Kavya Mehta", r: "Family Physician", q: "MBBS, MD (Medicine)", tag: "Family medicine", loc: "Shivajinagar", img: (s: WorkSite) => P(s, 8, 700) },
  { n: "Dr. Arjun Rao", r: "Consultant Cardiologist", q: "MBBS, MD, DM (Cardiology)", tag: "Heart & BP", loc: "Shivajinagar", img: (s: WorkSite) => P(s, 9, 700) },
  { n: "Dr. Ananya Deshpande", r: "Consultant Paediatrician", q: "MBBS, DCH, DNB (Paediatrics)", tag: "Child care", loc: "Kothrud", img: () => px(NEW.kidsDr, 700) },
  { n: "Dr. Sameer Kulkarni", r: "Orthopaedic Surgeon", q: "MBBS, MS (Orthopaedics)", tag: "Bones & joints", loc: "Baner", img: (s: WorkSite) => P(s, 10, 700) },
];

const CLINICS = [
  { area: "FC Road, Shivajinagar", n: "Sunrise Shivajinagar Clinic", a: "12 FC Road, Shivajinagar, Pune 411005", ph: "+91 90000 33333", wk: "8:00 AM – 9:00 PM", sun: "9:00 AM – 1:00 PM" },
  { area: "Paud Road, Kothrud", n: "Sunrise Kothrud Child & Family Centre", a: "48 Paud Road, Kothrud, Pune 411038", ph: "+91 90000 33334", wk: "9:00 AM – 8:00 PM", sun: "9:00 AM – 1:00 PM" },
  { area: "Baner Road, Baner", n: "Sunrise Baner Diagnostics", a: "7 Baner Road, Baner, Pune 411045", ph: "+91 90000 33335", wk: "7:00 AM – 8:00 PM", sun: "7:00 AM – 12:00 PM" },
];

const STORIES = [
  { q: "", who: "", tag: "" }, // filled from site.quote
  { q: "I booked on WhatsApp at 9 am and was with the doctor by 10:30. The blood report came to my phone the next morning.", who: "Rohan P.", tag: "Full body check-up · Baner" },
  { q: "Dr. Deshpande is so patient with my son. She explains every vaccine and never makes us feel rushed.", who: "Aditi S.", tag: "Child care · Kothrud" },
];

const POSTS = [
  { tag: "Heart health", date: "Nov 24, 2026", read: "4 min read", t: "What your BP numbers are really telling you", d: "What the top and bottom readings mean, and when a home reading needs a doctor.", img: () => px(NEW.bp, 900), alt: "Digital blood pressure monitor" },
  { tag: "Prevention", date: "Nov 12, 2026", read: "5 min read", t: "Fever after the monsoon: dengue, malaria or viral?", d: "The signs to watch for, which blood test to ask for, and when to come in.", img: () => px(NEW.blood, 900), alt: "Blood sample being drawn from an arm" },
  { tag: "Elder care", date: "Oct 30, 2026", read: "6 min read", t: "Getting the most from your parents' check-up", d: "What to bring, what to ask and how to keep their medicines on track.", img: () => px(NEW.visit, 900), alt: "Doctor checking an elderly man with a stethoscope" },
];

/* ---------- page ---------- */
export function ClinicSite({ site }: { site: WorkSite }) {
  const { now, hm, hms } = useClock();
  const hour = now ? Number(hms.slice(0, 2)) : 10;
  const day = now ? new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Kolkata", weekday: "short" }).format(now) : "Mon";
  const isOpen = day === "Sun" ? hour >= 9 && hour < 13 : hour >= 8 && hour < 21;
  const [menu, setMenu] = useState(false);
  const [openPack, setOpenPack] = useState<number | null>(null);
  const [joined, setJoined] = useState(false);
  const stories = STORIES.map((s, i) => (i === 0 ? { q: site.quote.text, who: site.quote.who.split(" · ")[0], tag: `Family medicine · ${site.quote.who.split(" · ")[1] ?? "Kothrud"}` } : s));

  const nav: [string, string][] = [["Departments", "#departments"], ["Doctors", "#doctors"], ["Packages", "#packages"], ["Insights", "#insights"], ["About", "#about"]];

  return (
    <div className="min-h-screen overflow-x-clip text-[15px] antialiased" style={{ fontFamily: SANS, background: C.page, color: C.ink }}>
      <style>{CSS}</style>

      {/* ---------- Nav ---------- */}
      <header className="sticky top-0 z-50" style={{ background: C.ink }}>
        <div className="grid h-[72px] grid-cols-[1fr_auto_1fr] items-center px-4 md:px-8">
          <nav className="hidden items-center gap-7 lg:flex">
            {nav.map(([l, h]) => <a key={l} href={h} className="hc-link text-[#f2f4f7]/60 transition-colors hover:text-[#f2f4f7]"><Mono>{l}</Mono></a>)}
          </nav>
          <button type="button" aria-label="Open menu" onClick={() => setMenu(true)} className="grid size-9 place-items-center rounded-[5px] border border-white/15 text-white/80 lg:hidden"><Menu className="size-4" /></button>
          <a href="#top" aria-label="Sunrise Family Clinic home"><Logo /></a>
          <div className="flex items-center justify-end gap-7">
            <a href="#locations" className="hc-link hidden text-[#f2f4f7]/60 transition-colors hover:text-[#f2f4f7] lg:block"><Mono>Locations</Mono></a>
            <a href="#payments" className="hc-link hidden text-[#f2f4f7]/60 transition-colors hover:text-[#f2f4f7] lg:block"><Mono>Payments</Mono></a>
            <Btn href="#book" kind="light" className="!px-3 sm:!px-4"><span className="hidden sm:inline">Book appointment</span><span className="sm:hidden">Book</span></Btn>
          </div>
        </div>
        {menu && (
          <div className="fixed inset-0 z-[60] flex flex-col p-6 lg:hidden" style={{ background: C.ink }}>
            <div className="flex items-center justify-between"><Logo /><button type="button" aria-label="Close menu" onClick={() => setMenu(false)} className="grid size-9 place-items-center rounded-[5px] border border-white/15 text-white/80"><X className="size-4" /></button></div>
            <div className="mt-12 flex flex-col gap-1">
              {[...nav, ["Locations", "#locations"], ["Payments", "#payments"]].map(([l, h], i) => (
                <a key={l} href={h} onClick={() => setMenu(false)} className="hc-up border-b border-white/10 py-4 text-[30px] text-[#f2f4f7]" style={{ ...DISPLAY, animationDelay: `${i * 50}ms` }}>{l}</a>
              ))}
            </div>
            <a href="#book" onClick={() => setMenu(false)} className="mt-auto flex items-center justify-center gap-2.5 rounded-[5px] bg-[#f2f4f7] py-4 text-[11px] font-semibold uppercase tracking-[0.08em] text-[#16181c]" style={{ fontFamily: MONO }}><Sq />Book appointment</a>
          </div>
        )}
      </header>

      {/* ---------- Hero ---------- */}
      <section id="top" className="p-2 md:p-3">
        <div className="relative overflow-hidden rounded-[16px] text-[#f2f4f7]" style={{ background: "#071322" }}>
          <Liquid />
          <div className="relative flex min-h-[640px] flex-col items-center px-5 pb-24 pt-20 text-center md:min-h-[780px] md:pt-[108px]">
            <p className="hc-up inline-flex items-center gap-2.5 rounded-full border border-white/15 bg-white/[.07] px-4 py-2 text-[13px] text-[#f2f4f7]/90 backdrop-blur-md" style={{ animationDelay: ".1s" }}>
              <span className="relative flex size-1.5"><span className="absolute inline-flex size-full animate-ping rounded-full bg-[#8fc4f2] opacity-70" /><span className="relative size-1.5 rounded-full bg-[#8fc4f2]" /></span>
              Same-day appointments · Reports on WhatsApp
            </p>
            <p className="hc-up mt-7 flex items-center gap-2.5" style={{ animationDelay: ".2s" }}><Sq c={C.sky} /><Mono className="font-medium text-[#f2f4f7]/85">Kind doctors. Clear answers.</Mono></p>
            <div className="hc-box relative mt-6 w-full max-w-[820px] px-5 py-7 md:px-12 md:py-9" style={{ animationDelay: ".3s" }}>
              <div className="absolute inset-0 bg-[#0e2c4d]/45 backdrop-blur-[2px]" />
              <Corners c="rgba(242,244,247,.75)" s={16} />
              <h1 className="hc-blur relative text-[clamp(42px,5.5vw,80px)] leading-[1]" style={{ ...DISPLAY, fontWeight: 340, animationDelay: ".45s" }}>Family Care That<br />Listens First.</h1>
            </div>
            <p className="hc-up mt-8 max-w-[600px] text-[16px] leading-[1.6] text-[#f2f4f7]/80 md:text-[17px]" style={{ animationDelay: ".6s" }}>
              From a child&apos;s first fever to your parents&apos; yearly check-up, Sunrise brings caring doctors, an in-house lab and one shared health record together for your whole family.
            </p>
            <div className="hc-up mt-8 flex flex-wrap justify-center gap-2.5" style={{ animationDelay: ".72s" }}>
              <Btn href="#book" kind="light">Book an appointment</Btn>
              <Btn href="#departments" kind="ghost">Explore our services</Btn>
            </div>
            <p className="hc-up mt-8" style={{ animationDelay: ".85s" }}><Mono className="text-[#f2f4f7]/55">Same doctor every visit · Reports on WhatsApp · Honest prices</Mono></p>
            <div className="hc-up absolute inset-x-5 bottom-5 flex flex-wrap justify-between gap-2 md:inset-x-7" style={{ animationDelay: "1s" }}>
              <Mono className="text-[#f2f4f7]/55">03 clinics · Shivajinagar, Kothrud &amp; Baner</Mono>
              <Mono className="hidden text-[#f2f4f7]/55 sm:block">Sunrise care network / since 2011</Mono>
            </div>
          </div>
        </div>
      </section>

      {/* ---------- Approach ---------- */}
      <section id="about" className="mx-auto max-w-[1120px] px-5 pb-[110px] pt-[110px] md:pt-[130px]">
        <div className="grid items-center gap-12 md:grid-cols-[1.05fr_1fr] md:gap-16">
          <Reveal y={40} className="group relative h-[420px] overflow-hidden rounded-[10px] md:h-[560px]">
            <img src={P(site, 0, 1200)} alt="An elderly patient's hands resting together" className="size-full object-cover transition-transform duration-[1.4s] group-hover:scale-[1.04]" style={{ filter: "saturate(.75) contrast(1.05)" }} />
            <div className="absolute inset-0" style={{ background: "linear-gradient(180deg, rgba(30,90,140,.08), rgba(14,30,50,.35))" }} />
            <span className="absolute bottom-4 left-4 flex items-center gap-2 rounded-[4px] bg-[#16181c]/90 px-2.5 py-2 text-[#f2f4f7] backdrop-blur"><Sq c={C.sky} /><Mono className="font-semibold">01 // Our philosophy</Mono></span>
          </Reveal>
          <Reveal y={40} delay={120}>
            <Tag>Our approach</Tag>
            <H2 className="mt-5">Care that starts<br />with listening.</H2>
            <p className="mt-6 max-w-[470px] text-[16px] leading-[1.65]" style={{ color: C.muted }}>Good care starts with knowing you. Our doctors take the time to hear the whole story, explain your options in plain Marathi, Hindi or English, and call back with every result.</p>
            <Btn href="#doctors" kind="outline" className="mt-8">Meet our doctors</Btn>
          </Reveal>
        </div>
        <div className="mt-14 grid gap-4 md:grid-cols-3">
          {[["Unhurried consultations", "At least 15 minutes with your doctor, with time for every question."], ["One family record", "Your history, reports and prescriptions shared across our three clinics."], ["Clear next steps", "A written plan after every visit, and a follow-up call when results arrive."]].map(([t, d], i) => (
            <Reveal key={t} y={30} delay={i * 110} className="hc-card min-h-[200px] border-t-2 p-6 pt-14 md:min-h-[260px]" style={{ background: C.card2, borderColor: "#b9d3ea" }}>
              <Mono className="font-medium">0{i + 1} <span style={{ color: C.blue }}>{"//"}</span></Mono>
              <h3 className="mt-2 text-[22px] leading-tight" style={{ ...DISPLAY, letterSpacing: "-0.03em" }}>{t}</h3>
              <p className="mt-3 text-[14.5px] leading-[1.6]" style={{ color: C.muted }}>{d}</p>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ---------- Standards (dark) ---------- */}
      <section className="px-2 md:px-3">
        <div className="relative overflow-hidden rounded-[16px] py-[110px] md:py-[130px]" style={{ background: C.ink }}>
          <div className="pointer-events-none absolute -right-[120px] -top-[120px] size-[520px] rounded-full opacity-60 blur-[90px]" style={{ background: "radial-gradient(circle, #3d7fbf, transparent 65%)" }} />
          <div className="relative mx-auto max-w-[1120px] px-5">
            <div className="grid items-center gap-14 md:grid-cols-[1.25fr_1fr]">
              <Reveal y={40}>
                <Tag dark>Care standards</Tag>
                <H2 dark className="mt-5">Trusted for the<br />things that matter.</H2>
                <p className="mt-6 max-w-[540px] text-[16px] leading-[1.65] text-[#f2f4f7]/60">We want every visit to feel clear, respectful and unhurried. Our team follows the same care standards across all three clinics and reviews patient feedback every single month.</p>
              </Reveal>
              <Reveal y={30} scale={0.94} delay={150} className="relative mx-auto aspect-square w-full max-w-[400px]">
                <svg viewBox="0 0 400 400" className="absolute inset-0 size-full">
                  <circle cx="200" cy="200" r="194" fill="none" stroke="rgba(242,244,247,.28)" strokeDasharray="4 5" />
                  <circle cx="200" cy="200" r="122" fill="none" stroke="rgba(242,244,247,.22)" />
                </svg>
                <svg viewBox="0 0 400 400" className="hc-spin absolute inset-0 size-full"><path d="M 200 6 A 194 194 0 0 0 56 330" fill="none" stroke={C.sky} strokeWidth="3" strokeLinecap="round" /></svg>
                <div className="absolute inset-0 grid place-items-center text-center">
                  <div>
                    <div className="flex justify-center"><Logo /></div>
                    <p className="mt-2 flex items-center justify-center gap-1 text-[56px] leading-none text-[#f2f4f7] md:text-[64px]" style={{ fontFamily: DOT, fontWeight: 800 }}>{hm.slice(0, 2)}<span className="hc-blink grid gap-[9px]"><i className="block size-[6px] rounded-full bg-[#f2f4f7]" /><i className="block size-[6px] rounded-full bg-[#f2f4f7]" /></span>{hm.slice(3, 5)}</p>
                    <Mono className="mt-3 block text-[10px] leading-relaxed text-[#f2f4f7]/60">Pune time /<br />{isOpen ? "open now" : "opens at 8 am"}</Mono>
                  </div>
                </div>
              </Reveal>
            </div>
            <div className="mt-[90px] grid gap-4 md:grid-cols-3">
              {[["Patient-first visits", "Every visit is planned to feel informed, respectful and unhurried."], ["NABL-accredited lab", "Our partner lab follows national quality checks on every sample."], ["Always improving", "Patient feedback is read monthly and changes how we work."]].map(([t, d], i) => (
                <Reveal key={t} y={30} delay={i * 110} className="hc-card min-h-[200px] border-t-2 p-6 pt-14 md:min-h-[250px]" style={{ background: C.panel, borderColor: "#5f8fbd" }}>
                  <Mono className="font-medium text-[#f2f4f7]/70">0{i + 1} <span style={{ color: C.sky }}>{"//"}</span></Mono>
                  <h3 className="mt-2 text-[22px] leading-tight text-[#f2f4f7]" style={{ ...DISPLAY, letterSpacing: "-0.03em" }}>{t}</h3>
                  <p className="mt-3 text-[14.5px] leading-[1.6] text-[#f2f4f7]/55">{d}</p>
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ---------- Departments ---------- */}
      <section id="departments" className="mx-auto max-w-[1120px] scroll-mt-20 px-5 py-[110px] md:py-[130px]">
        <Reveal y={40} className="grid items-end gap-6 md:grid-cols-[1.3fr_1fr]">
          <div><Tag>Our departments</Tag><H2 className="mt-5">Focused care, from<br />everyday to ongoing.</H2></div>
          <p className="max-w-[350px] text-[15px] leading-[1.6] md:justify-self-end" style={{ color: C.muted }}>Six departments under one roof, all sharing one record of your family&apos;s health, from a first fever to long-term care.</p>
        </Reveal>
        <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {DEPTS.map((d, i) => (
            <Reveal key={d.t} y={36} delay={(i % 3) * 110} className="group overflow-hidden rounded-[6px] text-[#f2f4f7] transition-transform duration-500 hover:-translate-y-1" style={{ background: C.blue }}>
              <div className="flex items-center justify-between border-b border-white/15 px-5 py-3.5"><Mono className="font-semibold">Dept / 0{i + 1}</Mono><Sq c={C.sky} className="transition-transform duration-500 group-hover:rotate-45" /></div>
              <div className="min-h-[170px] px-5 pb-6 pt-5">
                <h3 className="text-[30px] leading-[1.05] md:text-[32px]" style={{ ...DISPLAY, letterSpacing: "-0.04em" }}>{d.t}</h3>
                <p className="mt-3 text-[12px] leading-[1.6] text-[#f2f4f7]/80" style={{ fontFamily: MONO }}>{d.d}</p>
              </div>
              <Duo src={d.img(site)} alt={d.alt} className="h-[210px]" />
            </Reveal>
          ))}
        </div>
        <Reveal className="mt-12 flex justify-center"><Btn href="#book">Book with a specialist</Btn></Reveal>
      </section>

      {/* ---------- Packages ---------- */}
      <section id="packages" className="scroll-mt-20" style={{ background: C.card }}>
        <div className="mx-auto grid max-w-[1120px] gap-12 px-5 py-[110px] md:grid-cols-[.85fr_2fr] md:py-[120px]">
          <Reveal y={40} className="md:sticky md:top-28 md:self-start">
            <Tag>Preventive screening</Tag>
            <H2 className="mt-5">Health packages designed around you.</H2>
            <p className="mt-6 text-[15px] leading-[1.6]" style={{ color: C.muted }}>Take a step ahead of illness. Every package includes a doctor review, so you leave knowing what your numbers mean, not just what they are.</p>
            <Btn href={wa("Hi Sunrise, I'd like to know about your health packages.")} external className="mt-7">Ask about packages</Btn>
          </Reveal>
          <div className="grid gap-4 sm:grid-cols-2">
            {PACKS.map((p, i) => {
              const open = openPack === i;
              return (
                <Reveal key={p.t} y={36} delay={(i % 2) * 120} className="hc-pack relative flex min-h-[400px] flex-col justify-center rounded-[6px] px-6 py-12 text-[#f2f4f7] md:px-7" style={{ background: C.ink }}>
                  <Corners c="rgba(242,244,247,.35)" s={10} inset={9} />
                  <div className="flex items-baseline justify-between"><Mono className="text-[#f2f4f7]/55">Package / 0{i + 1}</Mono><span className="text-[15px] text-[#8fc4f2]" style={{ fontFamily: MONO }}>{p.price}</span></div>
                  <h3 className="mt-3 text-[32px] leading-[1.05]" style={{ ...DISPLAY, letterSpacing: "-0.04em" }}>{p.t}</h3>
                  <p className="mt-4 text-[15px] leading-[1.55] text-[#f2f4f7]/60">{p.d}</p>
                  <p className="mt-4 border-b border-dashed border-white/20 pb-3 text-[11.5px] font-medium leading-[1.6]" style={{ fontFamily: MONO, color: C.sky }}>Includes {p.inc}</p>
                  <div className="grid transition-[grid-template-rows] duration-500" style={{ gridTemplateRows: open ? "1fr" : "0fr" }}>
                    <div className="overflow-hidden">
                      <ul className="space-y-1.5 pt-4">{p.tests.map((x) => <li key={x} className="flex items-center gap-2 text-[13.5px] text-[#f2f4f7]/75"><Sq c={C.sky} className="size-[4px]" />{x}</li>)}</ul>
                    </div>
                  </div>
                  <button type="button" onClick={() => setOpenPack(open ? null : i)} className="mt-5 inline-flex w-max items-center gap-2.5 rounded-[5px] border border-white/15 bg-white/[.06] px-3 py-2 text-[11px] font-semibold uppercase tracking-[0.08em] transition hover:border-white/40 hover:bg-white/[.12]" style={{ fontFamily: MONO }}>
                    <Sq c={C.sky} className={`transition-transform duration-300 ${open ? "rotate-45" : ""}`} />{open ? "Hide tests" : "View package"}
                  </button>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* ---------- Doctors ---------- */}
      <section id="doctors" className="mx-auto max-w-[1120px] scroll-mt-20 px-5 py-[110px] md:py-[130px]">
        <Reveal y={40} className="grid items-end gap-6 md:grid-cols-[1.3fr_1fr]">
          <div><Tag>Our people</Tag><H2 className="mt-5">Meet the people<br />behind your care.</H2></div>
          <p className="max-w-[350px] text-[15px] leading-[1.6] md:justify-self-end" style={{ color: C.muted }}>Our doctors are here to listen, guide and support you. You see the same doctor every visit, so nothing gets lost between appointments.</p>
        </Reveal>
        <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {DOCTORS.map((d, i) => (
            <Reveal key={d.n} y={36} delay={i * 100} className="hc-card group flex flex-col overflow-hidden rounded-[6px] border border-black/[.06]" style={{ background: C.card2 }}>
              <div className="relative aspect-[5/6] overflow-hidden bg-[#d8dadd]">
                <img src={d.img(site)} alt={`Portrait of ${d.n}`} loading="lazy" className="size-full object-cover object-[50%_22%] transition-transform duration-[1.2s] group-hover:scale-[1.05]" />
                <span className="absolute bottom-3 left-3 flex items-center gap-2 rounded-[4px] bg-[#16181c]/90 px-2.5 py-1.5 text-[#f2f4f7]"><Sq c={C.sky} /><Mono className="text-[10px] font-semibold">{d.tag}</Mono></span>
              </div>
              <div className="flex flex-1 flex-col p-5">
                <h3 className="text-[22px] leading-tight" style={{ ...DISPLAY, letterSpacing: "-0.03em" }}>{d.n}</h3>
                <p className="mt-1.5 text-[14px]" style={{ color: C.ink }}>{d.r}</p>
                <p className="mt-2 text-[12.5px]" style={{ color: C.muted }}>{d.q}</p>
                <div className="mt-auto flex items-center justify-between border-t border-dashed border-black/20 pt-4" style={{ marginTop: 44 }}>
                  <Mono className="min-w-0 truncate text-[10px]" style={{ color: C.muted }}>Sunrise {d.loc}</Mono>
                  <a className="hc-link shrink-0 pl-3" href={wa(`Hi Sunrise, I'd like to book a visit with ${d.n}.`)} target="_blank" rel="noreferrer"><Mono className="whitespace-nowrap text-[10px] font-semibold" style={{ color: C.blue }}>Book visit</Mono></a>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
        <Reveal className="mt-12 flex justify-center"><Btn href="#book">Book with our doctors</Btn></Reveal>
      </section>

      {/* ---------- How we work (dark stats) ---------- */}
      <section className="px-2 md:px-3">
        <div className="relative overflow-hidden rounded-[16px] py-[110px] md:py-[120px]" style={{ background: C.ink }}>
          <div className="pointer-events-none absolute -bottom-[180px] -left-[160px] size-[520px] rounded-full opacity-70 blur-[80px]" style={{ background: "radial-gradient(circle, #2f6faa, transparent 65%)" }} />
          <div className="relative mx-auto max-w-[1120px] px-5">
            <Reveal y={40} className="grid items-end gap-6 md:grid-cols-[1.4fr_1fr]">
              <div><Tag dark>How we work</Tag><H2 dark className="mt-5">Care, measured with purpose.</H2></div>
              <p className="max-w-[370px] text-[15px] leading-[1.6] text-[#f2f4f7]/55 md:justify-self-end">We hold ourselves to clear, simple numbers: how long you wait, how fast results arrive, and how often we&apos;re there when you need us.</p>
            </Reveal>
            <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {[["15+", "Years caring for Pune", "Families who have trusted us since our first clinic opened in 2011."], ["03", "Clinics across the city", "Shivajinagar, Kothrud and Baner, all sharing one health record."], ["24H", "Report turnaround", "Most lab reports reach your WhatsApp within a day."], ["07", "Days a week", "Open every day, with morning hours on Sundays."]].map(([n, t, d], i) => (
                <Reveal key={t} y={30} delay={i * 100} className="rounded-[6px] border border-white/[.07] p-6" style={{ background: C.panel }}>
                  <DotCount value={n} />
                  <div className="mt-12 border-t border-dashed border-white/15 pt-4">
                    <p className="text-[14px] font-semibold tracking-[-0.01em] text-[#f2f4f7]">{t}</p>
                    <p className="mt-2 text-[13px] leading-[1.55] text-[#f2f4f7]/50">{d}</p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ---------- Booking steps ---------- */}
      <section id="book" className="mx-auto max-w-[1120px] scroll-mt-20 px-5 py-[110px] md:py-[130px]">
        <Reveal y={40} className="mx-auto max-w-[600px] text-center">
          <div className="flex justify-center"><Tag>How booking works</Tag></div>
          <H2 className="mt-5">Your appointment in three simple steps.</H2>
          <p className="mx-auto mt-5 max-w-[480px] text-[15px] leading-[1.6]" style={{ color: C.muted }}>Booking with Sunrise takes two minutes. Tell us what you need and our front desk handles the rest.</p>
        </Reveal>
        <div className="mt-14 grid gap-4 md:grid-cols-3">
          {[["Choose your care", "Pick a department or a doctor, or simply tell us what's bothering you."], ["Share your details", "Send your name, preferred clinic and time on WhatsApp or by phone."], ["Get confirmation", "We confirm your slot within 15 minutes and send a reminder on the day."]].map(([t, d], i) => (
            <Reveal key={t} y={30} delay={i * 110} className="hc-card group rounded-[6px] border border-black/[.05] p-6 pb-14" style={{ background: C.card2 }}>
              <div className="relative grid size-[70px] place-items-center rounded-full border border-dashed border-black/25 transition-transform duration-700 group-hover:rotate-90">
                <span className="grid size-[50px] place-items-center rounded-full text-[22px] transition-transform duration-700 group-hover:-rotate-90" style={{ background: C.ink, color: C.sky, fontFamily: DOT, fontWeight: 800 }}>0{i + 1}</span>
              </div>
              <h3 className="mt-7 text-[24px]" style={{ ...DISPLAY, letterSpacing: "-0.03em" }}>{t}</h3>
              <p className="mt-2.5 text-[14.5px] leading-[1.6]" style={{ color: C.muted }}>{d}</p>
            </Reveal>
          ))}
        </div>
        <Reveal y={24} className="mt-10 flex flex-col items-start justify-between gap-5 rounded-[6px] border border-dashed border-black/25 px-6 py-6 sm:flex-row sm:items-center">
          <div><p className="text-[24px]" style={{ ...DISPLAY, letterSpacing: "-0.03em" }}>Ready to take the next step?</p><p className="mt-1 text-[14.5px]" style={{ color: C.muted }}>Book your appointment with Sunrise today. Most patients are seen the same day.</p></div>
          <Btn href={wa("Hi Sunrise, I'd like to book an appointment.")} external>Book on WhatsApp</Btn>
        </Reveal>
      </section>

      {/* ---------- Locations ---------- */}
      <section id="locations" className="mx-auto max-w-[1120px] scroll-mt-20 px-5 pb-[110px]">
        <Reveal y={40} className="grid items-end gap-6 md:grid-cols-[1.3fr_1fr]">
          <div><Tag>Our clinics</Tag><H2 className="mt-5">Care close to home.</H2></div>
          <p className="max-w-[350px] text-[15px] leading-[1.6] md:justify-self-end" style={{ color: C.muted }}>Choose the Sunrise clinic nearest you. Check timings and get directions before you leave home.</p>
        </Reveal>
        <div className="mt-12 grid gap-4 md:grid-cols-3">
          {CLINICS.map((c, i) => (
            <Reveal key={c.n} y={30} delay={i * 110} className="hc-card flex flex-col rounded-[6px] p-5" style={{ background: C.card2 }}>
              <Mono className="font-medium" style={{ color: C.blue }}>{c.area}</Mono>
              <h3 className="mt-2.5 text-[22px] leading-[1.15]" style={{ ...DISPLAY, letterSpacing: "-0.03em" }}>{c.n}</h3>
              <p className="mt-2 text-[14px]" style={{ color: C.muted }}>{c.a}</p>
              <div className="mt-auto pt-8">
                {[[Phone, "Phone", c.ph], [Clock3, "Mon–Sat", c.wk], [CalendarDays, "Sunday", c.sun]].map(([Icon, l, v]) => {
                  const I = Icon as typeof Phone;
                  return (
                    <div key={l as string} className="flex items-center justify-between border-t border-dashed border-black/15 py-3 text-[13.5px]">
                      <span className="flex items-center gap-2.5"><I className="size-3.5" style={{ color: C.blue }} strokeWidth={1.6} /><Mono className="text-[10px]" style={{ color: C.muted }}>{l as string}</Mono></span>
                      <span>{v as string}</span>
                    </div>
                  );
                })}
                <a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(c.a)}`} target="_blank" rel="noreferrer" className="mt-2 flex items-center justify-center gap-2.5 rounded-[5px] border border-black/20 py-3 text-[11px] font-semibold uppercase tracking-[0.08em] transition hover:border-[#1e5a8c] hover:bg-[#1e5a8c] hover:text-white" style={{ fontFamily: MONO }}><Sq />Get directions</a>
              </div>
            </Reveal>
          ))}
        </div>
        <Reveal className="mt-12 flex justify-center"><Btn href={`tel:${site.contact.phone.replace(/\s/g, "")}`}>Call the front desk</Btn></Reveal>

        {/* Payments panel */}
        <Reveal y={40} className="mt-[110px]">
          <div id="payments" className="grid scroll-mt-28 items-center gap-8 rounded-[8px] p-2.5 md:grid-cols-[1fr_1.35fr] md:gap-10" style={{ background: C.pale }}>
            <div className="group overflow-hidden rounded-[6px]"><Duo src={P(site, 1, 900)} alt="Doctor explaining a report to a patient at her desk" className="h-[280px] md:h-[300px]" /></div>
            <div className="px-4 pb-8 md:px-0 md:pb-0 md:pr-10">
              <Tag>Costs &amp; insurance</Tag>
              <h3 className="mt-4 text-[clamp(28px,3vw,38px)] leading-[1.1]" style={{ ...DISPLAY, letterSpacing: "-0.04em" }}>Insurance and payment, made clear.</h3>
              <p className="mt-4 max-w-[480px] text-[15px] leading-[1.6]" style={{ color: "#2c3138" }}>Consultations start at ₹500 and every price is shown before your visit. We accept UPI, cards and cash, and our desk helps with cashless claims for most major insurers and TPAs.</p>
              <Btn href={wa("Hi Sunrise, can you check if my health insurance is accepted?")} external className="mt-6">Check my insurance</Btn>
            </div>
          </div>
        </Reveal>
      </section>

      {/* ---------- Patient stories (dark) ---------- */}
      <section className="px-2 md:px-3">
        <div className="relative overflow-hidden rounded-[16px] py-[110px] md:py-[120px]" style={{ background: C.ink }}>
          <div className="pointer-events-none absolute -bottom-[200px] -right-[140px] size-[520px] rounded-full opacity-60 blur-[90px]" style={{ background: "radial-gradient(circle, #3d7fbf, transparent 65%)" }} />
          <div className="relative mx-auto max-w-[1120px] px-5">
            <Reveal y={40} className="grid items-end gap-6 md:grid-cols-[1.4fr_1fr]">
              <div><Tag dark>Patient stories</Tag><H2 dark className="mt-5">Stories from our patients.</H2></div>
              <p className="max-w-[350px] text-[15px] leading-[1.6] text-[#f2f4f7]/55 md:justify-self-end">What families tell us after a visit shapes how we care. A few recent words from patients across Pune.</p>
            </Reveal>
            <div className="mt-12 grid gap-4 md:grid-cols-3">
              {stories.map((s, i) => (
                <Reveal key={s.who} y={30} delay={i * 110} className="flex min-h-[320px] flex-col rounded-[6px] border border-white/[.07] p-6 transition-colors duration-500 hover:border-white/20" style={{ background: C.panel }}>
                  <Mono className="text-[#f2f4f7]/55">Patient story <span style={{ color: C.sky }}>{"//"}</span> 0{i + 1}</Mono>
                  <p className="mt-5 text-[20px] leading-[1.35] text-[#f2f4f7]" style={{ ...DISPLAY, letterSpacing: "-0.025em" }}>{s.q}</p>
                  <div className="mt-auto border-t border-dashed border-white/15 pt-4" style={{ marginTop: "auto" }}>
                    <p className="pt-6 text-[14px] font-semibold text-[#f2f4f7]">{s.who}</p>
                    <p className="mt-1 text-[13px] text-[#f2f4f7]/50">{s.tag}</p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ---------- Insights ---------- */}
      <section id="insights" className="mx-auto max-w-[1120px] scroll-mt-20 px-5 py-[110px] md:py-[130px]">
        <Reveal y={40} className="grid items-end gap-6 md:grid-cols-[1.3fr_1fr]">
          <div><Tag>Health insights</Tag><H2 className="mt-5">Latest health notes.</H2></div>
          <p className="max-w-[350px] text-[15px] leading-[1.6] md:justify-self-end" style={{ color: C.muted }}>Short, practical reads from our doctors to help you have better conversations about your health.</p>
        </Reveal>
        <div className="mt-12 grid gap-5 md:grid-cols-3">
          {POSTS.map((p, i) => (
            <Reveal key={p.t} y={30} delay={i * 110}>
              <a href="#newsletter" className="group block">
                <div className="relative h-[230px] overflow-hidden rounded-[6px]">
                  <img src={p.img()} alt={p.alt} loading="lazy" className="size-full object-cover transition-transform duration-[1.2s] group-hover:scale-[1.06]" />
                  <span className="absolute left-3 top-3 flex items-center gap-2 rounded-[4px] bg-[#f2f4f7]/90 px-2.5 py-1.5 backdrop-blur"><Sq /><Mono className="text-[10px] font-medium">{p.tag}</Mono></span>
                </div>
                <p className="mt-4 px-1"><Mono className="text-[10px]" style={{ color: C.muted }}>{p.date} <span style={{ color: C.blue }}>{"//"}</span> {p.read}</Mono></p>
                <h3 className="mt-2.5 px-1 text-[22px] leading-[1.2] transition-colors group-hover:text-[#1e5a8c]" style={{ ...DISPLAY, letterSpacing: "-0.03em" }}>{p.t}</h3>
                <p className="mt-2.5 px-1 text-[14.5px] leading-[1.55]" style={{ color: C.muted }}>{p.d}</p>
              </a>
            </Reveal>
          ))}
        </div>
        <Reveal className="mt-12 flex justify-center"><Btn href="#newsletter">Get monthly health notes</Btn></Reveal>
      </section>

      {/* ---------- Final CTA ---------- */}
      <section className="px-2 pb-2 md:px-3 md:pb-3">
        <div className="relative overflow-hidden rounded-[16px] px-5 py-[100px] text-center text-[#f2f4f7] md:py-[110px]" style={{ background: C.ink }}>
          <div className="pointer-events-none absolute -left-[140px] top-[20%] size-[520px] rounded-full opacity-80 blur-[70px]" style={{ background: "radial-gradient(circle, #2a6aa6, transparent 62%)" }} />
          <div className="pointer-events-none absolute -right-[100px] -top-[120px] size-[560px] rounded-full opacity-80 blur-[60px]" style={{ background: "radial-gradient(circle, #8fc4f2 0%, #3a78b5 30%, transparent 65%)" }} />
          <div className="hc-float pointer-events-none absolute left-[6%] top-[12%] hidden size-[220px] rounded-full border border-white/15 md:block" />
          <div className="hc-float2 pointer-events-none absolute right-[8%] top-[30%] hidden size-[300px] rounded-full border border-white/15 md:block" />
          <div className="relative">
            <Reveal><div className="flex justify-center"><Tag dark>Your next step</Tag></div></Reveal>
            <Reveal y={30} blur delay={100} className="relative mx-auto mt-6 w-max max-w-full px-6 py-6 md:px-9">
              <div className="absolute inset-0 bg-white/[.03]" />
              <Corners c="rgba(242,244,247,.55)" s={14} />
              <h2 className="relative text-[clamp(32px,4.6vw,62px)] leading-[1.05]" style={DISPLAY}>A healthier tomorrow starts today.</h2>
            </Reveal>
            <Reveal delay={200}>
              <p className="mx-auto mt-7 max-w-[470px] text-[16px] leading-[1.6] text-[#f2f4f7]/65">Whether it&apos;s a routine check-up or a question for a specialist, Sunrise is ready to help your family feel better, sooner.</p>
              <div className="mt-8 flex flex-wrap justify-center gap-2.5">
                <Btn href="#book" kind="light">Book your appointment</Btn>
                <Btn href="#doctors" kind="ghost">Find a doctor</Btn>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ---------- Footer ---------- */}
      <footer className="relative overflow-hidden pt-[80px] text-[#f2f4f7]" style={{ background: C.ink }}>
        <div className="grid gap-12 px-5 md:px-10 lg:grid-cols-[1.25fr_1.6fr_1.2fr]">
          <div>
            <Logo />
            <p className="mt-8 max-w-[400px] text-[clamp(28px,2.7vw,38px)] leading-[1.08]" style={DISPLAY}>Care that sees the family, not just the fever.</p>
            <div className="mt-7 flex flex-col gap-2">
              <a href={`tel:${site.contact.phone.replace(/\s/g, "")}`} className="hc-link w-max"><Mono className="font-medium">{site.contact.phone}</Mono></a>
              <a href="mailto:hello@sunriseclinic.in" className="hc-link w-max"><Mono className="font-medium">hello@sunriseclinic.in</Mono></a>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3">
            {[
              ["Care", [["Departments", "#departments"], ["Doctors", "#doctors"], ["Health packages", "#packages"], ["Locations", "#locations"]]],
              ["Patients", [["Book appointment", "#book"], ["Insurance", "#payments"], ["Health notes", "#insights"], ["About Sunrise", "#about"]]],
              ["Contact", [["WhatsApp us", wa("Hi Sunrise!")], ["Call the desk", `tel:${site.contact.phone.replace(/\s/g, "")}`], ["Email us", "mailto:hello@sunriseclinic.in"], ["Get directions", `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(site.contact.address)}`]]],
            ].map(([h, links]) => (
              <div key={h as string}>
                <Mono className="text-[#f2f4f7]/45">{h as string}</Mono>
                <ul className="mt-4 space-y-2.5">{(links as string[][]).map(([l, href]) => <li key={l}><a href={href} target={href.startsWith("http") ? "_blank" : undefined} rel="noreferrer" className="hc-link text-[#f2f4f7]/90 transition-colors hover:text-[#8fc4f2]"><Mono className="font-medium">{l}</Mono></a></li>)}</ul>
              </div>
            ))}
          </div>
          <div id="newsletter" className="scroll-mt-28">
            <Mono className="text-[#f2f4f7]/45">Health notes — monthly</Mono>
            <p className="mt-4 text-[17px] leading-[1.45]">Practical, doctor-reviewed advice for your family, once a month.</p>
            {joined ? (
              <p className="mt-7 flex items-center gap-2.5 border-b border-white/30 pb-4 text-[15px]"><Sq c={C.sky} />Thank you. You&apos;re on the list.</p>
            ) : (
              <form onSubmit={(e) => { e.preventDefault(); setJoined(true); }} className="mt-5 flex items-center border-b border-white/30 transition-colors focus-within:border-[#8fc4f2]">
                <input type="email" required placeholder="Email address" aria-label="Email address" className="min-w-0 flex-1 bg-transparent py-4 text-[16px] text-[#f2f4f7] outline-none placeholder:text-[#f2f4f7]/40" />
                <button type="submit" className="flex items-center gap-2 py-4 pl-4 text-[11px] font-semibold uppercase tracking-[0.08em] transition hover:text-[#8fc4f2]" style={{ fontFamily: MONO }}><Sq c={C.sky} />Join</button>
              </form>
            )}
            <Mono className="mt-4 block text-[10px] text-[#f2f4f7]/40">No spam. Unsubscribe anytime.</Mono>
          </div>
        </div>
        <div className="mt-16 grid grid-cols-2 gap-y-3 border-y border-dashed border-white/15 px-5 py-5 md:grid-cols-4 md:px-10">
          <Mono className="font-medium">Same doctor, every visit.</Mono>
          <Mono className="font-medium md:text-center">Reports on WhatsApp.</Mono>
          <Mono className="font-medium md:text-center">© 2026 Sunrise Family Clinic</Mono>
          <Mono className="font-medium md:text-right">Pune · Maharashtra</Mono>
        </div>
        <Reveal y={60} duration={1300} className="select-none overflow-hidden px-2 pb-6 pt-6 text-center">
          <p className="hc-outline whitespace-nowrap text-[clamp(84px,21vw,330px)] leading-[.85]" style={{ fontFamily: SANS, fontWeight: 300, letterSpacing: "0.01em" }} aria-hidden>SUNRISE</p>
        </Reveal>
        <p className="px-5 pb-20 text-center text-[11px] text-[#f2f4f7]/30">Sample website made with Vibly · Photos: Pexels</p>
      </footer>

      <SampleBadge site={site} dark={false} />
    </div>
  );
}

const CSS = `
@keyframes hc-up { from { opacity: 0; transform: translateY(24px); } to { opacity: 1; transform: none; } }
@keyframes hc-blur { from { opacity: 0; filter: blur(14px); transform: translateY(14px); } to { opacity: 1; filter: blur(0); transform: none; } }
@keyframes hc-box { from { opacity: 0; transform: scale(.96); } to { opacity: 1; transform: none; } }
@keyframes hc-drift { 0% { transform: scale(1) translate3d(0,0,0) rotate(0deg); } 50% { transform: scale(1.07) translate3d(-2%,1.5%,0) rotate(1.2deg); } 100% { transform: scale(1) translate3d(0,0,0) rotate(0deg); } }
@keyframes hc-glow { 0%,100% { transform: translate3d(0,0,0); } 50% { transform: translate3d(60px,-40px,0); } }
@keyframes hc-spin { to { transform: rotate(360deg); } }
@keyframes hc-blink { 0%,49% { opacity: 1; } 50%,100% { opacity: .25; } }
@keyframes hc-float { 0%,100% { transform: translateY(0); } 50% { transform: translateY(-18px); } }
.hc-up { opacity: 0; animation: hc-up 1s cubic-bezier(.2,.75,.2,1) forwards; }
.hc-blur { opacity: 0; animation: hc-blur 1.2s cubic-bezier(.2,.75,.2,1) forwards; }
.hc-box { opacity: 0; animation: hc-box 1.1s cubic-bezier(.2,.75,.2,1) forwards; }
.hc-liquid { animation: hc-drift 26s ease-in-out infinite; transform-origin: 50% 50%; will-change: transform; }
.hc-glow { animation: hc-glow 18s ease-in-out infinite; }
.hc-glow2 { animation: hc-glow 22s ease-in-out infinite reverse; }
.hc-spin { animation: hc-spin 24s linear infinite; transform-origin: 50% 50%; }
.hc-blink { animation: hc-blink 1s steps(1) infinite; }
.hc-float { animation: hc-float 9s ease-in-out infinite; }
.hc-float2 { animation: hc-float 11s ease-in-out infinite reverse; }
.hc-grain { background-image: url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='180' height='180'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='3' stitchTiles='stitch'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>"); }
.hc-btn:hover .hc-sq { transform: rotate(45deg) scale(1.15); }
.hc-card { transition: transform .5s cubic-bezier(.2,.75,.2,1), box-shadow .5s, background-color .5s; }
.hc-card:hover { transform: translateY(-4px); box-shadow: 0 24px 50px -30px rgba(18,19,22,.45); }
.hc-pack { transition: transform .5s cubic-bezier(.2,.75,.2,1); }
.hc-pack:hover { transform: translateY(-4px); }
.hc-link { position: relative; }
.hc-link::after { content: ""; position: absolute; left: 0; right: 0; bottom: -3px; height: 1px; background: currentColor; transform: scaleX(0); transform-origin: right; transition: transform .4s cubic-bezier(.2,.75,.2,1); }
.hc-link:hover::after { transform: scaleX(1); transform-origin: left; }
.hc-outline { color: transparent; -webkit-text-stroke: 1px rgba(242,244,247,.22); transition: -webkit-text-stroke-color .6s; }
.hc-outline:hover { -webkit-text-stroke-color: rgba(143,196,242,.6); }
@media (prefers-reduced-motion: reduce) { .hc-liquid, .hc-glow, .hc-glow2, .hc-spin, .hc-float, .hc-float2 { animation: none; } }
`;
