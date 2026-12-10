"use client";
/* eslint-disable @next/next/no-img-element */
/* Tinytoes Play School: a warm play school in Bengaluru for ages 1.5 to 6.
   Soft cream and garden-green palette with a floating pill navigation, a full-bleed photo hero,
   pop-in feature tiles, a doodle that draws itself, a daily timeline that fills as you scroll,
   programme cards on dark green, words riding a wave, a curved photo carousel, fees and FAQs. */
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { ArrowRight, Check, Minus, Phone, Plus, Star, X, Menu } from "lucide-react";
import { px, type WorkSite } from "@/content/work";
import { CountUp, Reveal, SampleBadge, Words, useInView, useProgress } from "../kit";

const F = "var(--font-outfit)";
const CREAM = "#f6f2ea", GREEN = "#1f3a2e", MINT = "#dcebd9", SUN = "#f2b632", PEACH = "#fde3d3", LILAC = "#ebe5fb";
const EASE = "cubic-bezier(.2,.75,.2,1)";
const SPRING = "cubic-bezier(.34,1.56,.64,1)";
const rs = (n: number) => `₹${n.toLocaleString("en-IN")}`;
const WA = "https://wa.me/917036282178?text=";

/* ---------- little drawings ---------- */
function Sun({ className = "", face = true }: { className?: string; face?: boolean }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden>
      <g stroke={SUN} strokeWidth="4" strokeLinecap="round" className="origin-center" style={{ animation: "tt-spin 14s linear infinite", transformBox: "fill-box" }}>
        {Array.from({ length: 8 }).map((_, i) => <line key={i} x1="32" y1="4" x2="32" y2="12" transform={`rotate(${i * 45} 32 32)`} />)}
      </g>
      <circle cx="32" cy="32" r="14" fill={SUN} />
      {face && <><circle cx="27" cy="30" r="1.8" fill={GREEN} /><circle cx="37" cy="30" r="1.8" fill={GREEN} /><path d="M26 36 q6 5 12 0" stroke={GREEN} strokeWidth="2.2" fill="none" strokeLinecap="round" /></>}
    </svg>
  );
}

function Logo({ light = false }: { light?: boolean }) {
  return (
    <span className="flex items-center text-[26px] font-bold tracking-[-.04em]" style={{ color: light ? "#fff" : GREEN }}>
      Tinyt<Sun className="mx-[-1px] size-[30px]" />es
    </span>
  );
}

function Pill({ children, dark = false }: { children: ReactNode; dark?: boolean }) {
  return <span className={`inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-[13px] font-medium ${dark ? "bg-white/10 text-white" : "bg-white text-[#1f3a2e] shadow-sm"}`}><span className="size-2 rounded-full" style={{ background: SUN }} />{children}</span>;
}

function Btn({ children, href = "#visit", tone = "dark" }: { children: ReactNode; href?: string; tone?: "dark" | "sun" | "light" }) {
  const c = tone === "dark" ? "bg-[#1f3a2e] text-white" : tone === "sun" ? "bg-[#f2b632] text-[#1f3a2e]" : "bg-white text-[#1f3a2e]";
  const a = tone === "sun" ? "bg-[#1f3a2e] text-[#f2b632]" : "bg-[#f2b632] text-[#1f3a2e]";
  return (
    <a href={href} className={`group inline-flex items-center gap-3 rounded-[14px] py-2 pl-5 pr-2 text-[15px] font-semibold transition duration-300 hover:-translate-y-0.5 hover:shadow-[0_12px_30px_-12px_rgba(31,58,46,.6)] ${c}`}>
      {children}<span className={`grid size-8 place-items-center rounded-[10px] transition-transform duration-300 group-hover:rotate-[-45deg] ${a}`}><ArrowRight className="size-4" /></span>
    </a>
  );
}

/** Heading that unblurs word by word. */
function Soft({ text, className = "", style }: { text: string; className?: string; style?: CSSProperties }) {
  return <h2 className={`text-[clamp(34px,4.4vw,60px)] font-semibold leading-[1.02] tracking-[-.04em] ${className}`} style={style}><Words text={text} blur stagger={60} /></h2>;
}

/* ---------- data ---------- */
const DAY = [
  { t: "8:30 am", icon: "☀️", title: "Hello and free play", text: "Warm welcomes, open shelves and time to settle in at their own pace." },
  { t: "9:30 am", icon: "🌈", title: "Circle time", text: "Songs, rhymes in English and Kannada, and a little chat about the day." },
  { t: "10:30 am", icon: "🍎", title: "Snack and garden", text: "Fresh fruit, then digging, watering and racing in our garden." },
  { t: "11:30 am", icon: "🎨", title: "Studio time", text: "Painting, clay, building blocks and music until lunch." },
  { t: "12:30 pm", icon: "🍲", title: "Home-cooked lunch", text: "Dal, rice, sabzi and curd from our own kitchen, then a quiet rest." },
];

const PROGRAMS = [
  { age: "Ages 1.5 to 3", name: "Little Sprouts", text: "Gentle first steps with soft play, songs and plenty of cuddles.", img: "30279471", pts: ["1 teacher for 5 children", "Sensory play every day", "Nap room and feeding help"] },
  { age: "Ages 3 to 4", name: "Curious Minds", text: "Messy art, first words and friendships that grow day by day.", img: "8613055", pts: ["Phonics through stories", "Art and music studio", "Weekly nature walks"] },
  { age: "Ages 4 to 6", name: "Ready for School", text: "Letters, numbers and confident little voices, all learned through play.", img: "31864418", pts: ["Montessori maths", "Show and tell", "Big-school readiness report"] },
];

const GALLERY = ["29279438", "8612926", "8613069", "40282972", "8535234", "18758364", "8363051", "40282963", "16098693", "8612983"];

const FEES = [
  { name: "Half day", note: "Mornings, 8:30 am to 12:30 pm", price: 9500, pts: ["Breakfast and fruit snack", "Morning play and garden time", "Daily photo updates for parents", "Termly progress meeting"] },
  { name: "Full day", note: "8:30 am to 5:30 pm, Monday to Friday", price: 15900, best: true, pts: ["All meals and two snacks", "Full daily rhythm and nap time", "Daily photo updates for parents", "After-school clubs included", "Termly progress meeting"] },
  { name: "Flexible", note: "Two or three full days a week", price: 7800, pts: ["Choose the days that suit you", "Same care and daily rhythm", "Daily photo updates for parents", "Change your days each term"] },
];

const TEACHERS = [
  { name: "Ms. Kavya", role: "Head teacher · Montessori trained", years: 12, emoji: "🌻", bg: "#fde3d3" },
  { name: "Ms. Farah", role: "Little Sprouts lead", years: 8, emoji: "🐣", bg: "#dcebd9" },
  { name: "Mr. Arjun", role: "Music and movement", years: 6, emoji: "🥁", bg: "#ebe5fb" },
  { name: "Ms. Leela", role: "Art studio and garden", years: 9, emoji: "🎨", bg: "#fff1c9" },
];

const EVENTS = [
  { d: "14", m: "Jan", title: "Sankranti kite morning", text: "Kites, sugarcane and ellu-bella with families in the garden.", bg: "#fff1c9", e: "🪁" },
  { d: "07", m: "Feb", title: "Open house for 2027", text: "Walk the rooms, meet teachers and see a real morning in action.", bg: "#dcebd9", e: "🏡" },
  { d: "28", m: "Feb", title: "Little scientists fair", text: "Volcanoes, magnets and seed jars, presented by our four-year-olds.", bg: "#ebe5fb", e: "🔬" },
  { d: "21", m: "Mar", title: "Spring concert", text: "Songs in three languages and a very enthusiastic drum section.", bg: "#fde3d3", e: "🎶" },
];

const STEPS = [
  { n: "1", title: "Visit us", text: "Book a 30-minute tour. Bring your little one, they'll want to stay.", e: "👋" },
  { n: "2", title: "Play day", text: "A free morning in class so your child can meet friends and teachers.", e: "🧸" },
  { n: "3", title: "Welcome home", text: "Fill a short form, choose a start date and we'll plan a gentle first week.", e: "🎒" },
];

const FAQ = [
  ["What ages do you welcome?", "Children from 1.5 to 6 years old, in three small groups: Little Sprouts, Curious Minds and Ready for School."],
  ["What are your timings?", "We are open 8:30 am to 5:30 pm, Monday to Friday. Half-day children go home at 12:30 pm."],
  ["What will my child eat?", "Fresh vegetarian meals cooked in our kitchen every morning. We plan around allergies and you see the weekly menu on WhatsApp."],
  ["How do you settle in new children?", "A gentle first week: one hour on day one, growing a little each day, with a parent nearby until your child feels at home."],
  ["Can I visit before enrolling?", "Of course. Book a visit any weekday morning and see the rooms, the garden and a real day in action."],
  ["Is there transport?", "Yes, GPS-tracked vans with a lady attendant cover Indiranagar, Domlur and HAL 2nd Stage."],
];

/* ---------- sections ---------- */

function Nav() {
  const [open, setOpen] = useState(false);
  const [small, setSmall] = useState(false);
  useEffect(() => { const on = () => setSmall(window.scrollY > 40); on(); window.addEventListener("scroll", on, { passive: true }); return () => window.removeEventListener("scroll", on); }, []);
  const links = [["Home", "#top"], ["About", "#about"], ["Programs", "#programs"], ["Fees", "#fees"], ["FAQ", "#faq"]];
  return (
    <>
      <header className="fixed inset-x-3 top-3 z-50 mx-auto max-w-[920px] transition-all duration-500" style={{ transform: small ? "translateY(-2px) scale(.985)" : "none" }}>
        <div className="flex items-center justify-between rounded-[18px] bg-white py-2 pl-5 pr-2 shadow-[0_14px_40px_-18px_rgba(31,58,46,.45)]">
          <a href="#top" aria-label="Tinytoes home"><Logo /></a>
          <nav className="hidden gap-7 text-[15px] font-medium text-[#1f3a2e] md:flex">{links.map(([l, h]) => <a key={l} href={h} className="transition hover:text-[#e0a01a]">{l}</a>)}</nav>
          <div className="flex items-center gap-2">
            <span className="hidden sm:block"><Btn href="#visit">Contact</Btn></span>
            <button className="grid size-11 place-items-center rounded-[12px] bg-[#1f3a2e] text-white md:hidden" onClick={() => setOpen(true)} aria-label="Open menu"><Menu className="size-5" /></button>
          </div>
        </div>
      </header>
      <div className={`fixed inset-0 z-[60] p-4 transition-opacity duration-300 md:hidden ${open ? "" : "pointer-events-none opacity-0"}`} style={{ background: "rgba(31,58,46,.35)" }} onClick={() => setOpen(false)}>
        <div className="rounded-[22px] bg-white p-6" style={{ transform: open ? "none" : "translateY(-20px) scale(.96)", transition: `transform .45s ${SPRING}` }} onClick={(e) => e.stopPropagation()}>
          <div className="flex items-center justify-between"><Logo /><button onClick={() => setOpen(false)} aria-label="Close menu"><X className="size-6" /></button></div>
          <nav className="mt-6 grid gap-1">{links.map(([l, h]) => <a key={l} href={h} onClick={() => setOpen(false)} className="rounded-[12px] px-3 py-3 text-[20px] font-semibold text-[#1f3a2e] hover:bg-[#dcebd9]">{l}</a>)}</nav>
        </div>
      </div>
    </>
  );
}

function Hero() {
  const [ref, p] = useProgress<HTMLElement>();
  return (
    <section id="top" ref={ref} className="relative h-[100svh] min-h-[640px] overflow-hidden rounded-b-[36px] text-white">
      <img src={px("8612983", 1900)} alt="Children painting together at a low table" className="absolute inset-0 size-full object-cover" style={{ transform: `translateY(${Math.max(0, p - 0.5) * 280}px) scale(${1.06 + Math.max(0, p - 0.5) * 0.12})` }} />
      <div className="absolute inset-0 bg-[linear-gradient(0deg,rgba(18,36,28,.82),rgba(18,36,28,.25)_55%,rgba(18,36,28,.15))]" />
      {/* floating paper balloons */}
      {[["12%", "18%", 64, "#f6c9cf", 0], ["78%", "16%", 48, "#c9e2f6", 1.2], ["86%", "44%", 30, "#f2b632", 2], ["6%", "52%", 36, "#d5e5be", .6]].map(([l, t, s, c, d], i) => (
        <span key={i} aria-hidden className="absolute rounded-full shadow-[inset_-8px_-10px_0_rgba(0,0,0,.08)]" style={{ left: l as string, top: t as string, width: s as number, height: s as number, background: c as string, animation: `tt-bob ${5 + i}s ease-in-out ${d}s infinite` }} />
      ))}
      <div className="relative mx-auto flex h-full max-w-[1180px] flex-col justify-end px-5 pb-14 sm:px-8 md:pb-20">
        <Reveal delay={200}><span className="inline-flex items-center gap-2 rounded-full bg-white/15 py-1 pl-1 pr-3.5 text-[13px] backdrop-blur"><span className="rounded-full bg-white px-2.5 py-0.5 text-[12px] font-semibold text-[#1f3a2e]">New</span>Admissions open for 2027</span></Reveal>
        <div className="mt-5 grid items-end gap-8 lg:grid-cols-[1.5fr_1fr]">
          <h1 className="text-[clamp(44px,6.6vw,92px)] font-semibold leading-[.98] tracking-[-.045em]"><Words text="Where tiny toes" className="block" stagger={80} /><Words text="take big steps" className="block" delay={300} stagger={80} /></h1>
          <Reveal delay={600}>
            <p className="max-w-[380px] text-[16px] leading-relaxed text-white/85">A warm play school in Indiranagar for ages 1.5 to 6, full of stories, songs, messy art and gentle care.</p>
            <div className="mt-6 flex flex-wrap gap-3"><Btn href="#visit" tone="sun">Book a visit</Btn><Btn href="#programs" tone="light">Our programs</Btn></div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

function About() {
  const tiles = [
    { bg: PEACH, icon: "🥗", title: "Fresh meals", text: "Simple home-cooked food made in our kitchen each morning." },
    { bg: MINT, icon: "🪁", title: "Play-based learning", text: "Curiosity leads the way, and our teachers follow with care." },
    { bg: LILAC, icon: "🛡️", title: "Safe and caring", text: "CCTV for parents, trained staff and a nurse on call." },
  ];
  return (
    <section id="about" className="mx-auto max-w-[1180px] px-5 py-24 sm:px-8 md:py-32">
      <div className="grid gap-4 lg:grid-cols-[1.25fr_1fr]">
        <Reveal y={40} className="h-full">
          <div className="flex h-full flex-col justify-between rounded-[30px] bg-white p-8 shadow-[0_20px_50px_-30px_rgba(31,58,46,.35)] sm:p-11">
            <div><Pill>About Tinytoes</Pill><p className="mt-6 text-[clamp(26px,2.9vw,40px)] font-semibold leading-[1.12] tracking-[-.03em] text-[#1f3a2e]"><Words text="A warm second home where little ones learn to think, share and grow." stagger={40} /></p></div>
            <div className="mt-10 flex flex-wrap items-center gap-x-10 gap-y-5">
              <span className="flex items-center gap-3 text-[15px] text-[#1f3a2e]/70"><Sun className="size-11" face={false} />Little groups, big hearts, open doors.</span>
              {[["12", "years in Indiranagar"], ["1:5", "teacher to child"], ["400+", "happy graduates"]].map(([v, l]) => <span key={l} className="text-[#1f3a2e]"><CountUp value={v} className="block text-[32px] font-bold leading-none tracking-[-.04em]" /><span className="text-[13px] text-[#1f3a2e]/60">{l}</span></span>)}
            </div>
          </div>
        </Reveal>
        <div className="grid gap-4 sm:grid-cols-2">
          {tiles.map((t, i) => <Tile key={t.title} t={t} i={i} />)}
          <Reveal delay={360} y={40}><div className="relative h-full min-h-[200px] overflow-hidden rounded-[26px]"><img src={px("9633840", 700)} alt="Two smiling children" className="absolute inset-0 size-full object-cover transition duration-700 hover:scale-110" /></div></Reveal>
        </div>
      </div>
    </section>
  );
}

function Tile({ t, i }: { t: { bg: string; icon: string; title: string; text: string }; i: number }) {
  const [ref, on] = useInView<HTMLDivElement>(0.3);
  return (
    <div ref={ref} className="rounded-[26px] p-6 transition-transform duration-500 hover:-rotate-2 hover:scale-[1.03]" style={{ background: t.bg, opacity: on ? 1 : 0, transform: on ? "none" : `translateY(40px) rotate(${i % 2 ? 6 : -6}deg) scale(.85)`, transition: `opacity .7s ${i * 120}ms, transform .9s ${SPRING} ${i * 120}ms` }}>
      <span className="grid size-14 place-items-center rounded-full bg-white/70 text-[26px]">{t.icon}</span>
      <h3 className="mt-6 text-[20px] font-semibold tracking-[-.02em] text-[#1f3a2e]">{t.title}</h3>
      <p className="mt-1.5 text-[14px] leading-snug text-[#1f3a2e]/70">{t.text}</p>
    </div>
  );
}

function Doodle() {
  const [ref, p] = useProgress<HTMLElement>();
  const draw = Math.min(1, Math.max(0, (p - 0.15) / 0.5));
  return (
    <section ref={ref} className="relative overflow-hidden py-28 md:py-36" style={{ background: MINT }}>
      <svg viewBox="0 0 1200 400" className="pointer-events-none absolute inset-x-0 top-1/2 mx-auto w-[130%] max-w-none -translate-x-[12%] -translate-y-1/2 md:w-full md:translate-x-0" aria-hidden>
        <path d="M-20 260 C 160 80, 300 360, 450 200 S 700 40, 760 210 S 980 380, 1220 120" fill="none" stroke="#b9a5f0" strokeWidth="22" strokeLinecap="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - draw} />
      </svg>
      {[["🌈", "8%", "16%"], ["🪁", "86%", "12%"], ["🌼", "14%", "74%"], ["🐞", "80%", "76%"], ["⭐", "50%", "10%"]].map(([e, l, t], i) => (
        <span key={i} aria-hidden className="absolute text-[clamp(30px,4vw,52px)]" style={{ left: l, top: t, transform: `translateY(${(p - 0.5) * (i % 2 ? -80 : 80)}px) rotate(${(p - 0.5) * (i % 2 ? 30 : -30)}deg)` }}>{e}</span>
      ))}
      <div className="relative mx-auto max-w-[900px] px-5 text-center">
        <Pill>Our way</Pill>
        <p className="mt-6 text-[clamp(34px,5vw,72px)] font-semibold leading-[1] tracking-[-.045em] text-[#1f3a2e]"><Words text="Every child is a little explorer." stagger={70} /></p>
        <Reveal delay={300}><p className="mx-auto mt-6 max-w-[520px] text-[16px] leading-relaxed text-[#1f3a2e]/70">We follow their questions: why leaves fall, where ants go, how colours mix. Learning sticks when it starts with wonder.</p></Reveal>
      </div>
      <div className="relative mx-auto mt-14 flex max-w-[980px] justify-center gap-4 px-5">
        {["8613069", "29279438", "8612926"].map((id, i) => (
          <div key={id} className="w-[30%] max-w-[260px] overflow-hidden rounded-[24px] border-[6px] border-white shadow-xl" style={{ transform: `rotate(${(i - 1) * 7 + (p - 0.5) * (i - 1) * -14}deg) translateY(${i === 1 ? -20 : 10}px)` }}>
            <img src={px(id, 600)} alt="" loading="lazy" className="aspect-[3/4] w-full object-cover" />
          </div>
        ))}
      </div>
    </section>
  );
}

function Day() {
  const [ref, p] = useProgress<HTMLDivElement>();
  const fill = Math.min(1, Math.max(0, (p - 0.2) / 0.55));
  return (
    <section className="mx-auto max-w-[1180px] px-5 py-24 sm:px-8 md:py-32">
      <div className="grid gap-12 lg:grid-cols-[1fr_1.25fr]">
        <div className="lg:sticky lg:top-32 lg:self-start">
          <Pill>A day at Tinytoes</Pill>
          <Soft text="Calm days, full of little adventures" className="mt-5 text-[#1f3a2e]" />
          <Reveal delay={200}><p className="mt-5 max-w-[400px] text-[16px] leading-relaxed text-[#1f3a2e]/70">Every day follows a gentle rhythm, so children always know what comes next and feel free to explore.</p></Reveal>
          <Reveal delay={300}><div className="mt-8"><Btn>Book a visit</Btn></div></Reveal>
        </div>
        <div ref={ref} className="relative">
          <span className="absolute bottom-6 left-[27px] top-6 w-[2px] border-l-2 border-dashed border-[#1f3a2e]/20" />
          <span className="absolute left-[27px] top-6 w-[2px] rounded bg-[#f2b632]" style={{ height: `calc((100% - 48px) * ${fill})` }} />
          <div className="space-y-4">
            {DAY.map((d, i) => (
              <Reveal key={d.t} delay={i * 80} x={40} y={0}>
                <div className="flex gap-5">
                  <span className="relative z-10 grid size-14 shrink-0 place-items-center rounded-[16px] bg-white text-[26px] shadow-sm transition-transform duration-500" style={{ transform: fill * DAY.length > i ? "scale(1.08) rotate(-6deg)" : "none" }}>{d.icon}</span>
                  <div className="flex-1 rounded-[22px] bg-white p-5 transition duration-500 hover:-translate-y-1 hover:shadow-[0_16px_40px_-24px_rgba(31,58,46,.5)] sm:p-6">
                    <span className="rounded-full px-3 py-1 text-[13px] font-semibold text-[#1f3a2e]" style={{ background: MINT }}>{d.t}</span>
                    <h3 className="mt-3 text-[19px] font-semibold text-[#1f3a2e]">{d.title}</h3>
                    <p className="mt-1 text-[14.5px] text-[#1f3a2e]/65">{d.text}</p>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function Programs() {
  return (
    <section id="programs" className="rounded-t-[36px] px-5 pb-10 pt-24 text-white sm:px-8 md:pt-32" style={{ background: GREEN }}>
      <div className="mx-auto max-w-[1180px]">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div><Pill>Our programs</Pill><Soft text="A place for every little stage" className="mt-5" /></div>
          <Reveal delay={200}><p className="max-w-[360px] text-[15.5px] leading-relaxed text-white/70">Three small groups, each with its own room, routine and teachers who know every child by name.</p></Reveal>
        </div>
        <div className="mt-14 grid gap-5 md:grid-cols-3">
          {PROGRAMS.map((pg, i) => (
            <Reveal key={pg.name} delay={i * 140} y={70}>
              <article className="group h-full rounded-[28px] bg-[#f6f2ea] p-3 text-[#1f3a2e] transition duration-500 hover:-translate-y-2 hover:rotate-[-1deg]">
                <div className="overflow-hidden rounded-[20px]"><img src={px(pg.img, 800)} alt={pg.name} loading="lazy" className="aspect-[4/3] w-full object-cover transition duration-700 group-hover:scale-110" /></div>
                <div className="p-4">
                  <Pill>{pg.age}</Pill>
                  <h3 className="mt-4 text-[26px] font-semibold tracking-[-.03em]">{pg.name}</h3>
                  <p className="mt-2 text-[14.5px] leading-snug text-[#1f3a2e]/70">{pg.text}</p>
                  <ul className="mt-5 space-y-2 border-t border-dashed border-[#1f3a2e]/20 pt-5 text-[14px]">{pg.pts.map((t) => <li key={t} className="flex items-center gap-2.5"><span className="grid size-5 place-items-center rounded-full" style={{ background: MINT }}><Check className="size-3" strokeWidth={3} /></span>{t}</li>)}</ul>
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/** One ribbon: a thick band drawn along a curve, with words sliding along the same curve so they always sit inside it. */
function Ribbon({ d, id, band, ink, words, speed, reverse = false }: { d: string; id: string; band: string; ink: string; words: string; speed: number; reverse?: boolean }) {
  const text = useRef<SVGTextPathElement>(null);
  const tEl = useRef<SVGTextElement>(null);
  useEffect(() => {
    const t = text.current, te = tEl.current; if (!t || !te) return;
    const one = te.getComputedTextLength() / 4; // the words are repeated four times
    let off = reverse ? -one : 0, last = performance.now(), raf = 0;
    const step = (now: number) => {
      const dt = Math.min(64, now - last); last = now;
      off += (reverse ? 1 : -1) * dt * speed;
      if (!reverse && off <= -one) off += one;
      if (reverse && off >= 0) off -= one;
      t.setAttribute("startOffset", String(off));
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [speed, reverse]);
  return (
    <g>
      <path d={d} fill="none" stroke="rgba(0,0,0,.18)" strokeWidth="118" transform="translate(0 10)" style={{ filter: "blur(10px)" }} />
      <path id={id} d={d} fill="none" stroke={band} strokeWidth="112" />
      <text ref={tEl} fill={ink} dominantBaseline="central" style={{ fontFamily: F, fontSize: 52, fontWeight: 700, letterSpacing: "-0.02em" }}>
        <textPath ref={text} href={`#${id}`}>{words.repeat(4)}</textPath>
      </text>
    </g>
  );
}

function Wave() {
  const [ref, p] = useProgress<HTMLDivElement>();
  const words = "Curiosity 🍃 Play ☀️ Wonder 🧡 Friendship 🌸 Nature 🪁 Kindness 🌈 ";
  const words2 = "Songs 🎵 Stories 📚 Painting 🎨 Garden 🌱 Music 🥁 Dance 💃 Lunch 🍲 ";
  return (
    <div ref={ref} className="relative -mt-px overflow-hidden" style={{ background: `linear-gradient(${GREEN} 50%, ${MINT} 50%)` }}>
      <svg viewBox="0 0 1440 360" className="block w-full min-w-[980px] overflow-visible" aria-hidden style={{ transform: `translateY(${(p - 0.5) * -30}px)` }}>
        <Ribbon id="tt-r2" d="M-120 250 C 260 120, 600 330, 980 190 S 1460 120, 1600 170" band={SUN} ink={GREEN} words={words2} speed={0.05} reverse />
        <Ribbon id="tt-r1" d="M-120 120 C 300 40, 620 280, 1000 160 S 1480 110, 1600 200" band="#ffffff" ink={GREEN} words={words} speed={0.07} />
      </svg>
    </div>
  );
}

function Love() {
  return (
    <section className="px-5 pb-24 pt-14 sm:px-8 md:pb-32" style={{ background: MINT }}>
      <div className="mx-auto max-w-[1180px]">
        <Pill>Parents say</Pill>
        <Soft text="Loved by families across Bengaluru" className="mt-5 text-[#1f3a2e]" />
        <div className="mt-12 grid gap-4 lg:grid-cols-[1.45fr_1fr]">
          <Reveal y={50}>
            <figure className="grid h-full overflow-hidden rounded-[30px] bg-white sm:grid-cols-[.9fr_1fr]">
              <img src={px("8363562", 800)} alt="A teacher with a child" className="h-full min-h-[260px] w-full object-cover" />
              <div className="flex flex-col justify-between p-7 sm:p-9">
                <blockquote className="text-[clamp(22px,2.3vw,30px)] font-semibold leading-[1.15] tracking-[-.03em] text-[#1f3a2e]">“Our son runs in every morning. The teachers notice the little things and always tell us about his day.”</blockquote>
                <figcaption className="mt-8 flex items-center gap-3"><span className="grid size-12 place-items-center rounded-full text-[17px] font-bold text-white" style={{ background: "#e07a5f" }}>NR</span><span><b className="block text-[#1f3a2e]">Nisha R.</b><span className="text-[14px] text-[#1f3a2e]/60">Mum of Vihaan, 3</span></span></figcaption>
              </div>
            </figure>
          </Reveal>
          <div className="grid gap-4">
            {[["The garden, the home-cooked lunches and the kindness of the team made our choice an easy one.", "Priya S.", "Mum of Anika, 5", "#7c6fd6"], ["She came home singing Kannada rhymes in her first week. The photo updates are a joy.", "Rahul K.", "Dad of Myra, 2", "#2a9d8f"]].map(([q, n, r, c], i) => (
              <Reveal key={n} delay={150 + i * 120} y={40}>
                <figure className="rounded-[26px] bg-white/70 p-7 transition duration-500 hover:bg-white">
                  <div className="flex gap-1 text-[#f2b632]">{Array.from({ length: 5 }).map((_, k) => <Star key={k} className="size-4 fill-current" />)}</div>
                  <blockquote className="mt-4 text-[17px] leading-snug text-[#1f3a2e]/80">{q}</blockquote>
                  <figcaption className="mt-5 flex items-center gap-3"><span className="grid size-10 place-items-center rounded-full text-[14px] font-bold text-white" style={{ background: c }}>{n[0]}</span><span className="text-[14px]"><b className="text-[#1f3a2e]">{n}</b> <span className="text-[#1f3a2e]/55">· {r}</span></span></figcaption>
                </figure>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

/** A slowly turning row of photos bent into a shallow curve. */
function Gallery() {
  const track = useRef<HTMLDivElement>(null);
  const items = [...GALLERY, ...GALLERY];
  useEffect(() => {
    let raf = 0, x = 0, last = performance.now(), paused = false;
    const el = track.current; if (!el) return;
    const enter = () => { paused = true; }, leave = () => { paused = false; };
    el.addEventListener("mouseenter", enter); el.addEventListener("mouseleave", leave);
    const step = (t: number) => {
      const dt = Math.min(64, t - last); last = t;
      if (!paused) x += dt * 0.04;
      const kids = el.children as HTMLCollectionOf<HTMLElement>;
      const w = kids[0]?.offsetWidth + 16 || 1;
      const total = w * GALLERY.length;
      if (x >= total) x -= total;
      const cw = el.parentElement!.offsetWidth;
      for (let i = 0; i < kids.length; i++) {
        const cx = i * w - x + w / 2 - cw / 2; // distance of this card's centre from the middle
        const k = Math.max(-1.4, Math.min(1.4, cx / (cw / 2)));
        kids[i].style.transform = `translateX(${-x}px) translateY(${k * k * -26}px) rotateY(${k * -24}deg) scale(${1 + Math.abs(k) * 0.06})`;
      }
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => { cancelAnimationFrame(raf); el.removeEventListener("mouseenter", enter); el.removeEventListener("mouseleave", leave); };
  }, []);
  return (
    <section className="overflow-hidden py-24 md:py-32" style={{ background: CREAM }}>
      <div className="mx-auto flex max-w-[1180px] flex-wrap items-end justify-between gap-6 px-5 sm:px-8">
        <div><Pill>Inside Tinytoes</Pill><Soft text="Take a look around" className="mt-5 text-[#1f3a2e]" /></div>
        <Reveal delay={200}><p className="max-w-[340px] text-[15.5px] leading-relaxed text-[#1f3a2e]/70">Bright rooms, a big garden and cosy reading corners, all made for little people.</p></Reveal>
      </div>
      <div className="mt-14" style={{ perspective: 1200 }}>
        <div ref={track} className="flex gap-4 will-change-transform">
          {items.map((id, i) => <img key={i} src={px(id, 600)} alt="" loading="lazy" className="aspect-[3/4] w-[clamp(180px,20vw,260px)] shrink-0 rounded-[24px] object-cover shadow-[0_20px_40px_-24px_rgba(31,58,46,.6)]" />)}
        </div>
      </div>
    </section>
  );
}

function Fees() {
  return (
    <section id="fees" className="px-5 py-24 sm:px-8 md:py-32" style={{ background: CREAM }}>
      <div className="mx-auto max-w-[1180px] text-center">
        <Pill>Fees</Pill>
        <Soft text="Simple fees, everything included" className="mt-5 text-[#1f3a2e]" />
        <Reveal delay={150}><p className="mt-4 text-[16px] text-[#1f3a2e]/65">Every plan includes meals, snacks, art supplies and outings. No hidden extras, no donation.</p></Reveal>
        <div className="mt-14 grid gap-5 text-left md:grid-cols-3">
          {FEES.map((f, i) => (
            <Reveal key={f.name} delay={i * 130} y={60}>
              <div className={`relative h-full rounded-[28px] p-8 transition duration-500 hover:-translate-y-2 ${f.best ? "shadow-[0_30px_60px_-30px_rgba(31,58,46,.55)]" : "bg-white"}`} style={f.best ? { background: MINT } : undefined}>
                {f.best && <span className="absolute right-6 top-7 rounded-full px-3 py-1 text-[12.5px] font-semibold text-[#1f3a2e]" style={{ background: SUN, animation: "tt-bob 3s ease-in-out infinite" }}>Most chosen</span>}
                <h3 className="text-[26px] font-semibold tracking-[-.03em] text-[#1f3a2e]">{f.name}</h3>
                <p className="mt-1 text-[14px] text-[#1f3a2e]/60">{f.note}</p>
                <p className="mt-7 flex items-baseline gap-2 border-b border-dashed border-[#1f3a2e]/20 pb-7 text-[#1f3a2e]"><span className="text-[46px] font-bold tracking-[-.05em]">{rs(f.price)}</span><span className="text-[14px] text-[#1f3a2e]/55">per month</span></p>
                <ul className="mt-6 space-y-3 text-[14.5px] text-[#1f3a2e]/80">{f.pts.map((t) => <li key={t} className="flex items-center gap-3"><span className={`grid size-6 place-items-center rounded-full ${f.best ? "bg-white" : ""}`} style={f.best ? undefined : { background: MINT }}><Check className="size-3.5 text-[#1f3a2e]" strokeWidth={3} /></span>{t}</li>)}</ul>
                <div className="mt-8"><Btn href={`${WA}${encodeURIComponent(`Hi Tinytoes, I'd like to know about the ${f.name.toLowerCase()} plan.`)}`}>Book a visit</Btn></div>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}


function Teachers() {
  return (
    <section className="px-5 py-24 sm:px-8 md:py-32" style={{ background: CREAM }}>
      <div className="mx-auto max-w-[1180px]">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div><Pill>Our team</Pill><Soft text="Teachers who know every child by name" className="mt-5 max-w-[640px] text-[#1f3a2e]" /></div>
          <Reveal delay={200}><p className="max-w-[320px] text-[15.5px] leading-relaxed text-[#1f3a2e]/70">All trained in early childhood care, first aid certified and police verified.</p></Reveal>
        </div>
        <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {TEACHERS.map((t, i) => (
            <Reveal key={t.name} delay={i * 110} y={60}>
              <div className="group h-full rounded-[28px] bg-white p-6 transition duration-500 hover:-translate-y-2 hover:shadow-[0_26px_50px_-30px_rgba(31,58,46,.55)]">
                <div className="relative grid aspect-square place-items-center overflow-hidden rounded-[22px]" style={{ background: t.bg }}>
                  <span aria-hidden className="absolute size-[70%] rounded-[40%_60%_55%_45%] bg-white/50 transition-transform duration-[1.2s] group-hover:rotate-[120deg] group-hover:scale-110" />
                  <span className="relative text-[84px] transition-transform duration-500 group-hover:[animation:tt-wiggle_.6s_ease-in-out_2]" style={{ transitionTimingFunction: SPRING }}>{t.emoji}</span>
                  <span className="absolute bottom-3 right-3 rounded-full bg-white px-2.5 py-1 text-[12px] font-semibold text-[#1f3a2e] shadow-sm">{t.years} yrs</span>
                </div>
                <h3 className="mt-5 text-[21px] font-semibold tracking-[-.02em] text-[#1f3a2e]">{t.name}</h3>
                <p className="mt-1 text-[14px] text-[#1f3a2e]/60">{t.role}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

function Events() {
  return (
    <section className="px-5 py-24 sm:px-8 md:py-32" style={{ background: "#fff" }}>
      <div className="mx-auto max-w-[1180px]">
        <div className="text-center"><Pill>Calendar</Pill><Soft text="What's coming up at Tinytoes" className="mt-5 text-[#1f3a2e]" /></div>
        <div className="mt-14 grid gap-5 md:grid-cols-2">
          {EVENTS.map((ev, i) => (
            <Reveal key={ev.title} delay={(i % 2) * 140} y={50}>
              <a href={`${WA}${encodeURIComponent(`Hi Tinytoes, can we join the ${ev.title} on ${ev.d} ${ev.m}?`)}`} target="_blank" rel="noreferrer" className="group flex h-full items-center gap-6 rounded-[28px] p-5 transition duration-500 hover:-translate-y-1 hover:shadow-[0_22px_44px_-28px_rgba(31,58,46,.55)] sm:p-6" style={{ background: ev.bg }}>
                <span className="relative grid size-[92px] shrink-0 [perspective:600px]">
                  <span className="grid place-items-center rounded-[22px] bg-white text-center text-[#1f3a2e] shadow-sm transition-transform duration-700 [backface-visibility:hidden] [grid-area:1/1] group-hover:[transform:rotateY(180deg)]" style={{ transitionTimingFunction: SPRING }}>
                    <span><span className="block text-[34px] font-bold leading-none tracking-[-.04em]">{ev.d}</span><span className="mt-1 block text-[13px] font-semibold uppercase tracking-[.12em] text-[#1f3a2e]/60">{ev.m}</span></span>
                  </span>
                  <span className="grid place-items-center rounded-[22px] text-[44px] transition-transform duration-700 [backface-visibility:hidden] [grid-area:1/1] [transform:rotateY(-180deg)] group-hover:[transform:rotateY(0)]" style={{ background: SUN, transitionTimingFunction: SPRING }}>{ev.e}</span>
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[21px] font-semibold leading-tight tracking-[-.02em] text-[#1f3a2e]">{ev.title}</span>
                  <span className="mt-1.5 block text-[14.5px] leading-relaxed text-[#1f3a2e]/70">{ev.text}</span>
                  <span className="mt-3 inline-flex items-center gap-1.5 text-[13.5px] font-semibold text-[#1f3a2e]">Save a spot <ArrowRight className="size-4 transition-transform duration-300 group-hover:translate-x-1.5" /></span>
                </span>
              </a>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

function Admission() {
  const [ref, p] = useProgress<HTMLDivElement>();
  const draw = Math.min(1, Math.max(0, (p - 0.2) / 0.35));
  const [child, setChild] = useState("");
  const [age, setAge] = useState("Ages 3 to 4");
  const [when, setWhen] = useState("This week");
  const msg = `Hi Tinytoes, I'd like to book a visit.\nChild: ${child || "-"}\nAge group: ${age}\nWhen: ${when}`;
  const chip = (on: boolean) => `rounded-full px-4 py-2 text-[14px] font-medium transition-all duration-300 ${on ? "bg-[#1f3a2e] text-white" : "bg-[#f6f2ea] text-[#1f3a2e] hover:-translate-y-0.5 hover:bg-[#dcebd9]"}`;
  return (
    <section className="px-5 py-24 sm:px-8 md:py-32" style={{ background: MINT }}>
      <div className="mx-auto max-w-[1180px]">
        <div className="text-center"><Pill>Admissions 2027</Pill><Soft text="Joining is as easy as 1, 2, 3" className="mt-5 text-[#1f3a2e]" /></div>
        <div ref={ref} className="relative mt-16 grid gap-6 md:grid-cols-3">
          <svg aria-hidden viewBox="0 0 1000 120" preserveAspectRatio="none" className="pointer-events-none absolute inset-x-[8%] top-6 hidden h-[120px] w-[84%] md:block">
            <path d="M0 60 C 160 -10, 330 130, 500 60 S 840 -10, 1000 60" fill="none" stroke="#1f3a2e" strokeWidth="3" strokeDasharray="10 12" pathLength={1} style={{ strokeDasharray: "1", strokeDashoffset: 1 - draw }} />
          </svg>
          {STEPS.map((s, i) => (
            <Reveal key={s.n} delay={i * 160} y={50} scale={0.9}>
              <div className="group relative h-full rounded-[28px] bg-white p-7 text-center transition duration-500 hover:-translate-y-2 hover:rotate-[-1deg]">
                <span className="mx-auto grid size-[88px] place-items-center rounded-full text-[42px] transition-transform duration-500 group-hover:scale-110 group-hover:rotate-[10deg]" style={{ background: i === 1 ? SUN : i === 2 ? PEACH : LILAC, transitionTimingFunction: SPRING, transform: draw > i * 0.33 ? undefined : "scale(.7)" }}>{s.e}</span>
                <span className="absolute left-6 top-6 grid size-9 place-items-center rounded-full bg-[#1f3a2e] text-[15px] font-bold text-white">{s.n}</span>
                <h3 className="mt-6 text-[24px] font-semibold tracking-[-.03em] text-[#1f3a2e]">{s.title}</h3>
                <p className="mt-2 text-[15px] leading-relaxed text-[#1f3a2e]/70">{s.text}</p>
              </div>
            </Reveal>
          ))}
        </div>
        <Reveal y={50}>
          <div className="mx-auto mt-10 grid max-w-[980px] items-center gap-8 rounded-[32px] bg-white p-7 sm:p-10 md:grid-cols-[1fr_1.3fr]">
            <div>
              <span className="inline-block text-[54px]" style={{ animation: "tt-bob 3s ease-in-out infinite" }}>✏️</span>
              <h3 className="mt-3 text-[32px] font-semibold leading-tight tracking-[-.04em] text-[#1f3a2e]">Book your visit in 20 seconds</h3>
              <p className="mt-3 text-[15px] leading-relaxed text-[#1f3a2e]/65">Pick a few details and we&apos;ll confirm a time on WhatsApp within the hour.</p>
            </div>
            <div>
              <label className="block text-[13px] font-semibold text-[#1f3a2e]/60">Child&apos;s first name
                <input value={child} onChange={(e) => setChild(e.target.value)} placeholder="e.g. Aanya" className="mt-2 block w-full rounded-[14px] bg-[#f6f2ea] px-4 py-3 text-[16px] font-normal text-[#1f3a2e] outline-none ring-[#f2b632] transition focus:ring-2" />
              </label>
              <p className="mt-5 text-[13px] font-semibold text-[#1f3a2e]/60">Age group</p>
              <div className="mt-2 flex flex-wrap gap-2">{["Ages 1.5 to 3", "Ages 3 to 4", "Ages 4 to 6"].map((a) => <button key={a} type="button" onClick={() => setAge(a)} className={chip(age === a)}>{a}</button>)}</div>
              <p className="mt-5 text-[13px] font-semibold text-[#1f3a2e]/60">When would you like to come?</p>
              <div className="mt-2 flex flex-wrap gap-2">{["This week", "Next week", "On a Saturday"].map((w) => <button key={w} type="button" onClick={() => setWhen(w)} className={chip(when === w)}>{w}</button>)}</div>
              <div className="mt-7"><Btn href={`${WA}${encodeURIComponent(msg)}`} tone="sun">Send on WhatsApp</Btn></div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

/** Little bursts of stars and hearts wherever a visitor clicks. */
function Confetti() {
  useEffect(() => {
    const bits = ["⭐", "💛", "🌸", "✨", "🎈", "☀️"];
    const pop = (e: PointerEvent) => {
      if (e.pointerType === "touch" && !(e.target as HTMLElement).closest("a,button")) return;
      for (let k = 0; k < 7; k++) {
        const el = document.createElement("span");
        const a = (Math.PI * 2 * k) / 7 + Math.random() * 0.6, r = 50 + Math.random() * 40;
        el.textContent = bits[(k + Math.floor(Math.random() * 6)) % bits.length];
        el.style.cssText = `position:fixed;left:${e.clientX}px;top:${e.clientY}px;z-index:95;pointer-events:none;font-size:${14 + Math.random() * 10}px;--x:${Math.cos(a) * r}px;--y:${Math.sin(a) * r}px;animation:tt-pop .8s cubic-bezier(.2,.75,.2,1) forwards`;
        document.body.appendChild(el);
        setTimeout(() => el.remove(), 850);
      }
    };
    window.addEventListener("pointerdown", pop);
    return () => window.removeEventListener("pointerdown", pop);
  }, []);
  return null;
}

function Faq() {
  const [open, setOpen] = useState(0);
  return (
    <section id="faq" className="px-5 pb-24 sm:px-8 md:pb-32" style={{ background: CREAM }}>
      <div className="mx-auto grid max-w-[1180px] gap-10 lg:grid-cols-[1fr_1.4fr]">
        <div className="flex flex-col justify-between gap-10 lg:sticky lg:top-28 lg:self-start">
          <div><Pill>Questions</Pill><Soft text="Good to know before your first visit" className="mt-5 text-[#1f3a2e]" /><p className="mt-4 max-w-[340px] text-[15.5px] text-[#1f3a2e]/65">Can&apos;t find your answer? Call or message us, we reply within one working day.</p></div>
          <Reveal>
            <div id="visit" className="rounded-[26px] bg-white p-7">
              <div className="flex items-start gap-4"><span className="grid size-14 shrink-0 place-items-center rounded-full" style={{ background: SUN, animation: "tt-ring 2.6s ease-in-out infinite" }}><Phone className="size-5 text-[#1f3a2e]" /></span><div><b className="text-[17px] text-[#1f3a2e]">Still have a question?</b><p className="mt-1 text-[14px] text-[#1f3a2e]/60">Talk to our team, Monday to Friday, 8:30 am to 5:30 pm.</p></div></div>
              <div className="mt-6"><Btn href="tel:+917036282178">Call +91 70362 82178</Btn></div>
            </div>
          </Reveal>
        </div>
        <div className="space-y-3">
          {FAQ.map(([q, a], i) => (
            <Reveal key={q} delay={i * 60}>
              <div className="rounded-[22px] bg-white transition-shadow duration-500 hover:shadow-[0_16px_40px_-26px_rgba(31,58,46,.5)]">
                <button onClick={() => setOpen(open === i ? -1 : i)} className="flex w-full items-center justify-between gap-4 p-6 text-left text-[18px] font-semibold text-[#1f3a2e]">
                  {q}<span className="grid size-9 shrink-0 place-items-center rounded-full transition-transform duration-500" style={{ background: MINT, transform: open === i ? "rotate(180deg)" : "none" }}>{open === i ? <Minus className="size-4" /> : <Plus className="size-4" />}</span>
                </button>
                <div className="grid transition-[grid-template-rows] duration-500" style={{ gridTemplateRows: open === i ? "1fr" : "0fr" }}><p className="overflow-hidden px-6 text-[15px] leading-relaxed text-[#1f3a2e]/70"><span className="block pb-6">{a}</span></p></div>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

function Footer({ site }: { site: WorkSite }) {
  return (
    <footer className="rounded-t-[36px] px-5 pb-8 pt-20 text-white sm:px-8" style={{ background: GREEN }}>
      <div className="mx-auto max-w-[1180px]">
        <div className="flex flex-wrap items-end justify-between gap-8">
          <p className="max-w-[640px] text-[clamp(34px,4.6vw,62px)] font-semibold leading-[1] tracking-[-.045em]"><Words text="Come and see a real day at Tinytoes." /></p>
          <Btn href={`${WA}${encodeURIComponent("Hi Tinytoes, I'd like to book a visit.")}`} tone="sun">Book a visit</Btn>
        </div>
        <div className="mt-16 grid gap-10 border-t border-white/15 pt-10 sm:grid-cols-3">
          <div><Logo light /><p className="mt-4 max-w-[260px] text-[14px] text-white/60">A warm play school for ages 1.5 to 6 in Indiranagar, Bengaluru.</p></div>
          <div className="text-[14px] text-white/70"><b className="text-white">Visit</b><p className="mt-3">{site.contact.address}</p><p className="mt-1">{site.contact.hours}</p></div>
          <div className="text-[14px] text-white/70"><b className="text-white">Talk to us</b><p className="mt-3"><a href="tel:+917036282178" className="hover:text-white">{site.contact.phone}</a></p><p className="mt-1"><a href={WA} className="hover:text-white">WhatsApp us</a></p></div>
        </div>
        <p className="mt-12 text-[12.5px] text-white/40">© 2026 Tinytoes Play School. A sample website made with Vibly.</p>
      </div>
    </footer>
  );
}

export function SchoolSite({ site }: { site: WorkSite }) {
  return (
    <div className="min-h-screen overflow-x-clip" style={{ background: CREAM, color: GREEN, fontFamily: F }}>
      <style>{`@keyframes tt-spin{to{transform:rotate(360deg)}}@keyframes tt-bob{0%,100%{transform:translateY(0)}50%{transform:translateY(-14px)}}@keyframes tt-ring{0%,100%{box-shadow:0 0 0 0 rgba(242,182,50,.55)}50%{box-shadow:0 0 0 12px rgba(242,182,50,0)}}@keyframes tt-wiggle{0%,100%{transform:rotate(0)}25%{transform:rotate(-12deg) scale(1.1)}75%{transform:rotate(12deg) scale(1.1)}}@keyframes tt-pop{0%{transform:translate(-50%,-50%) scale(.4);opacity:1}100%{transform:translate(calc(-50% + var(--x)),calc(-50% + var(--y))) scale(1) rotate(30deg);opacity:0}}`}</style>
      <Confetti />
      <Nav />
      <Hero />
      <About />
      <Doodle />
      <Day />
      <Programs />
      <Wave />
      <Teachers />
      <Love />
      <Gallery />
      <Events />
      <Fees />
      <Admission />
      <Faq />
      <Footer site={site} />
      <SampleBadge site={site} dark />
    </div>
  );
}
