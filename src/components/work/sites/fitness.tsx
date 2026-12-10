"use client";
/* eslint-disable @next/next/no-img-element */
/* FORGE Strength Club: coached strength training in Gurugram.
   Black and ember-orange: a counting loader, a glowing hero with giant condensed type, a draggable
   programme rail, a pinned "who we are" block whose lines light up, coaches, a results wall,
   ticket-style passes, FAQs and a closing call to action. */
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { Anton } from "next/font/google";
import { ArrowLeft, ArrowRight, ArrowUpRight, Check, Menu, Minus, Plus, Star, X } from "lucide-react";
import { px, type WorkSite } from "@/content/work";
import { BASE_PATH } from "@/lib/base-path";
import { CountUp, Marquee, Reveal, SampleBadge, useInView, useProgress } from "../kit";

const anton = Anton({ subsets: ["latin"], weight: "400", display: "swap" });
const D = anton.style.fontFamily;
const BODY = "var(--font-manrope)";
const BG = "#0a0a0a", EMBER = "#ff4a1c";
const EASE = "cubic-bezier(.2,.75,.2,1)";
const WA = "https://wa.me/917036282178?text=";
const rs = (n: number) => `₹${n.toLocaleString("en-IN")}`;

const PROGRAMS = [
  { tag: "Coaching", title: "1:1 personal training", text: "A coach, a plan and every rep checked.", id: "23158705" },
  { tag: "12 weeks", title: "Body recomposition", text: "Lose fat, keep muscle, track it weekly.", id: "13534122" },
  { tag: "Barbell", title: "Strength foundations", text: "Squat, bench and deadlift done right.", id: "39214331" },
  { tag: "Conditioning", title: "Engine room HIIT", text: "Ropes, sleds and bikes, 45 minutes flat.", id: "6514823" },
  { tag: "Mobility", title: "Move better", text: "Yoga-based mobility for desk-bound backs.", id: "14740913" },
  { tag: "Bodyweight", title: "Calisthenics crew", text: "Push-ups to pull-ups to your first muscle-up.", id: "10795063" },
];

const COACHES = [
  { name: "Arjun Malhotra", role: "Head coach · strength", id: "11805574" },
  { name: "Kabir Sethi", role: "Hypertrophy & nutrition", id: "23939733" },
  { name: "Ishita Rao", role: "Mobility & yoga", id: "32848110" },
  { name: "Vikram Negi", role: "Conditioning", id: "13278075" },
];

const PASSES = [
  { n: "01", name: "Open gym", note: "Train on your own terms", price: 2999, pts: ["Full gym access, 5 am to 11 pm", "Locker and towel", "Monthly body scan"] },
  { n: "02", name: "Coached", note: "The full crew experience", price: 6499, best: true, pts: ["Unlimited coached classes", "Written programme", "Monthly check-in", "Member app"] },
  { n: "03", name: "1:1", note: "Your coach, your hour", price: 14999, pts: ["12 private sessions a month", "Nutrition plan", "Weekly progress review", "WhatsApp coaching"] },
];

const FAQ = [
  ["I've never lifted. Is FORGE for me?", "Yes. Most members start as complete beginners. Your first two weeks are coached form sessions before you touch a heavy bar."],
  ["Can I try before I join?", "Your first class is free. Book it on WhatsApp, bring water and shoes, and we'll handle the rest."],
  ["What are your timings?", "5 am to 11 pm on weekdays and 6 am to 8 pm on weekends. Coached classes run every hour at peak times."],
  ["Do you help with diet?", "Coached and 1:1 members get a simple Indian-food nutrition plan, built around what you already eat."],
  ["Is there parking?", "Yes, free basement parking for members, plus showers and lockers on every floor."],
];

/* ---------- pieces ---------- */
function Logo() {
  return (
    <span className="flex items-center gap-2 text-[24px] tracking-[.02em]" style={{ fontFamily: D }}>
      <svg viewBox="0 0 24 24" className="size-6" aria-hidden><path d="M4 3h16l-2.5 4H9v3h7l-2.5 4H9v7H4z" fill={EMBER} /></svg>FORGE
    </span>
  );
}

function Btn({ children, href = "#join", ghost = false, className = "" }: { children: ReactNode; href?: string; ghost?: boolean; className?: string }) {
  return (
    <a href={href} className={`group relative inline-flex items-center gap-2.5 overflow-hidden px-6 py-4 text-[13px] font-extrabold uppercase tracking-[.08em] transition duration-300 hover:-translate-y-0.5 ${ghost ? "border border-white/25 text-white hover:border-white" : "text-white shadow-[0_10px_40px_-8px_rgba(255,74,28,.7)]"} ${className}`} style={ghost ? undefined : { background: EMBER }}>
      {!ghost && <span className="absolute inset-0 -translate-x-full bg-white/20 transition-transform duration-700 group-hover:translate-x-full" style={{ transform: undefined }} />}
      <span className="relative">{children}</span><ArrowRight className="relative size-4 transition-transform group-hover:translate-x-1" />
    </a>
  );
}

function Tag({ children }: { children: ReactNode }) {
  return <span className="inline-flex rounded-full border border-[#ff4a1c]/60 bg-black/40 px-4 py-1.5 text-[12px] font-bold uppercase tracking-[.12em] text-white shadow-[0_6px_20px_-8px_rgba(255,74,28,.8)]">{children}</span>;
}

/** Big condensed heading: each line slides up from a mask. */
function Big({ lines, className = "", style }: { lines: string[]; className?: string; style?: CSSProperties }) {
  const [ref, on] = useInView<HTMLHeadingElement>(0.25);
  return (
    <h2 ref={ref} className={`uppercase leading-[.92] ${className}`} style={{ fontFamily: D, ...style }}>
      {lines.map((l, i) => <span key={i} className="block overflow-hidden"><span className="block" style={{ transform: on ? "none" : "translateY(105%)", transition: `transform 1s ${EASE} ${i * 110}ms` }}>{l}</span></span>)}
    </h2>
  );
}

/* ---------- sections ---------- */
function Loader() {
  const [n, setN] = useState(0);
  const [gone, setGone] = useState(false);
  useEffect(() => {
    const t0 = performance.now(); let raf = 0;
    const step = (t: number) => { const k = Math.min(1, (t - t0) / 1100); setN(Math.round(100 * (1 - Math.pow(1 - k, 2)))); if (k < 1) raf = requestAnimationFrame(step); else setTimeout(() => setGone(true), 200); };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, []);
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-[90] flex items-end justify-between p-6 sm:p-10" style={{ background: EMBER, clipPath: gone ? "inset(0 0 100% 0)" : "inset(0 0 0 0)", transition: `clip-path .9s ${EASE}` }}>
      <span className="text-[clamp(40px,8vw,110px)] leading-none text-black" style={{ fontFamily: D }}>FORGE</span>
      <span className="text-[clamp(60px,14vw,200px)] leading-[.8] text-black tabular-nums" style={{ fontFamily: D }}>{n}</span>
    </div>
  );
}

function Nav() {
  const [solid, setSolid] = useState(false);
  const [open, setOpen] = useState(false);
  useEffect(() => { const on = () => setSolid(window.scrollY > 40); on(); window.addEventListener("scroll", on, { passive: true }); return () => window.removeEventListener("scroll", on); }, []);
  const links = [["Programs", "#programs"], ["Coaches", "#coaches"], ["Results", "#results"], ["Pricing", "#join"], ["FAQ", "#faq"]];
  return (
    <header className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ${solid ? "bg-black/80 backdrop-blur-md" : ""}`}>
      <div className="mx-auto flex h-[72px] max-w-[1320px] items-center justify-between px-5 sm:px-10">
        <a href="#top" aria-label="FORGE home"><Logo /></a>
        <nav className="hidden gap-8 text-[14px] font-semibold text-white/80 md:flex">{links.map(([l, h]) => <a key={l} href={h} className="transition hover:text-[#ff4a1c]">{l}</a>)}</nav>
        <div className="flex items-center gap-3">
          <a href="#join" className="hidden items-center gap-2 px-5 py-3 text-[12px] font-extrabold uppercase tracking-[.08em] text-white transition hover:brightness-110 sm:flex" style={{ background: EMBER }}>Free trial <ArrowRight className="size-3.5" /></a>
          <button className="md:hidden" onClick={() => setOpen(true)} aria-label="Open menu"><Menu className="size-6" /></button>
        </div>
      </div>
      <div className={`fixed inset-0 z-50 flex flex-col bg-black p-6 transition-[clip-path] duration-700 md:hidden`} style={{ clipPath: open ? "circle(150% at 100% 0)" : "circle(0% at 100% 0)" }}>
        <div className="flex items-center justify-between"><Logo /><button onClick={() => setOpen(false)} aria-label="Close menu"><X className="size-7" /></button></div>
        <nav className="mt-14 flex flex-col gap-3">{links.map(([l, h]) => <a key={l} href={h} onClick={() => setOpen(false)} className="text-[56px] uppercase leading-none" style={{ fontFamily: D }}>{l}</a>)}</nav>
      </div>
    </header>
  );
}

function Hero() {
  const [ref, p] = useProgress<HTMLElement>();
  const [on, setOn] = useState(false);
  useEffect(() => { const t = setTimeout(() => setOn(true), 1150); return () => clearTimeout(t); }, []);
  const q = Math.max(0, (p - 0.5) * 2); // 0 at the top of the page, 1 once the hero has scrolled away
  const k = q;
  const [m, setM] = useState({ x: 0, y: 0 });
  const move = (e: React.PointerEvent) => { const r = e.currentTarget.getBoundingClientRect(); setM({ x: (e.clientX - r.left) / r.width - 0.5, y: (e.clientY - r.top) / r.height - 0.5 }); };
  const fade = (d: number): CSSProperties => ({ opacity: on ? 1 : 0, transform: on ? "none" : "translateY(24px)", transition: `opacity 1s ${d}s, transform 1.1s ${EASE} ${d}s` });
  return (
    <section id="top" ref={ref} onPointerMove={move} className="relative h-[100svh] min-h-[660px] overflow-hidden">
      <div className="absolute inset-0" style={{ background: `radial-gradient(55% 65% at ${50 + m.x * 8}% ${42 + m.y * 8}%, rgba(255,74,28,.9), rgba(160,30,8,.5) 45%, transparent 75%), ${BG}`, opacity: 1 - k * 0.5 }} />
      <div className="absolute inset-0 opacity-[.08] [background-image:radial-gradient(#fff_1px,transparent_1px)] [background-size:4px_4px]" />
      {/* slow light sweep */}
      <div aria-hidden className="absolute inset-y-0 w-[40%] bg-[linear-gradient(100deg,transparent,rgba(255,255,255,.06),transparent)]" style={{ animation: "fg-sweep 7s ease-in-out infinite" }} />
      <div className="relative mx-auto flex h-full max-w-[1320px] flex-col items-center px-5 pt-28 text-center sm:px-10 md:pt-32">
        <h1 className="relative z-10 uppercase leading-[.86] text-white" style={{ fontFamily: D, fontSize: "clamp(58px,11vw,170px)", transform: `translateY(${q * -80}px)` }}>
          <span className="block overflow-hidden"><span className="block" style={{ transform: on ? "none" : "translateY(100%)", transition: `transform 1.1s ${EASE}` }}>Stop guessing.</span></span>
        </h1>
        <p className="relative z-0 uppercase leading-[.86]" style={{ fontFamily: D, fontSize: "clamp(58px,11vw,170px)", transform: `translateY(${q * -40}px)`, backgroundImage: "linear-gradient(180deg,#ff7a4d,#ff4a1c 55%,rgba(255,74,28,.15) 95%)", WebkitBackgroundClip: "text", color: "transparent" }}>
          <span className="block overflow-hidden"><span className="block" style={{ transform: on ? "none" : "translateY(100%)", transition: `transform 1.1s ${EASE} .15s` }}>Start forging.</span></span>
        </p>
        {/* the coach: a transparent cut-out standing in front of the second line */}
        <div className="absolute bottom-0 left-1/2 z-20 h-[66%] md:h-[70%]" style={{ transform: `translateX(calc(-50% + ${m.x * -14}px)) translateY(${(on ? 0 : 80) + q * 70}px) scale(${1 + q * 0.06})`, opacity: on ? 1 : 0, transition: `opacity 1.2s .3s, transform ${on ? ".25s" : "1.2s"} ${EASE}` }}>
          <img src={`${BASE_PATH}/work/forge-coach.png`} alt="FORGE head coach" className="h-full w-auto max-w-none select-none" draggable={false}
            style={{ filter: "drop-shadow(0 0 40px rgba(255,74,28,.45)) drop-shadow(0 30px 40px rgba(0,0,0,.6)) contrast(1.05)", WebkitMaskImage: "linear-gradient(180deg,#000 78%,transparent)", maskImage: "linear-gradient(180deg,#000 78%,transparent)", animation: "fg-breathe 6s ease-in-out infinite" }} />
        </div>
        {/* rating card, left */}
        <div className="absolute left-5 top-[56%] z-30 hidden w-[230px] text-left sm:left-10 md:block" style={{ ...fade(0.9), translate: `${m.x * 18}px ${m.y * 12}px` }}>
          <div className="rounded-[14px] border border-white/15 bg-black/45 p-4 shadow-[0_20px_50px_-20px_rgba(0,0,0,.8)] backdrop-blur-md" style={{ animation: "fg-float 5s ease-in-out infinite" }}>
            <div className="flex items-center justify-between">
              <span className="flex -space-x-2.5">{["5924559", "30918125", "31783554", "11805574"].map((id) => <img key={id} src={px(id, 90)} alt="" className="size-9 rounded-full border-2 border-[#151515] object-cover" />)}</span>
              <span className="rounded-full bg-[#ff4a1c] px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-[.08em]">Google</span>
            </div>
            <div className="mt-3 flex items-end gap-2"><CountUp value="4.9" className="text-[40px] leading-none" style={{ fontFamily: D }} /><span className="pb-1 text-[13px] text-white/60">/ 5</span></div>
            <div className="mt-1 flex gap-0.5 text-[#ff4a1c]">{Array.from({ length: 5 }).map((_, i) => <Star key={i} className="size-3.5 fill-current" />)}</div>
            <p className="mt-2 text-[12.5px] text-white/65">Rated by 1,200+ members in Gurugram</p>
          </div>
        </div>
        {/* next class card, right */}
        <div className="absolute right-5 top-[44%] z-30 hidden w-[220px] text-left sm:right-10 md:block" style={{ ...fade(1.1), translate: `${m.x * -18}px ${m.y * -12}px` }}>
          <div className="rounded-[14px] border border-white/15 bg-white/10 p-4 backdrop-blur-md" style={{ animation: "fg-float 6s ease-in-out 1s infinite" }}>
            <span className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[.12em] text-white/70"><span className="size-2 rounded-full bg-[#3ddc84]" style={{ animation: "fg-pulse 1.6s ease-in-out infinite" }} />Next class</span>
            <p className="mt-2 text-[30px] uppercase leading-none" style={{ fontFamily: D }}>6:00 am · Strength</p>
            <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/15"><span className="block h-full rounded-full" style={{ width: on ? "75%" : "0%", background: EMBER, transition: "width 1.6s 1.4s" }} /></div>
            <p className="mt-2 text-[12px] text-white/60">Only 4 spots left today</p>
          </div>
        </div>
        <div className="absolute inset-x-5 bottom-20 z-30 flex items-end justify-between gap-6 sm:inset-x-10 sm:bottom-10" style={fade(0.9)}>
          <div className="max-w-[270px] text-left">
            <span className="mb-3 inline-flex items-center gap-1.5 rounded-full bg-black/50 px-3 py-1 text-[11.5px] backdrop-blur md:hidden"><Star className="size-3 fill-[#ff4a1c] text-[#ff4a1c]" /><b>4.9/5</b> from 1,200+ members</span>
            <p className="text-[14px] leading-relaxed text-white/75">Coached strength training in Gurugram. Real programmes, real coaches, no ego.</p>
          </div>
          <span className="hidden sm:block"><Btn>Claim free class</Btn></span>
        </div>
      </div>
    </section>
  );
}

function Programs() {
  const rail = useRef<HTMLDivElement>(null);
  const [prog, setProg] = useState(0);
  useEffect(() => {
    const el = rail.current; if (!el) return;
    const on = () => setProg(el.scrollLeft / Math.max(1, el.scrollWidth - el.clientWidth));
    on(); el.addEventListener("scroll", on, { passive: true });
    // drag to scroll with a mouse
    let down = false, sx = 0, sl = 0;
    const md = (e: MouseEvent) => { down = true; sx = e.pageX; sl = el.scrollLeft; el.style.cursor = "grabbing"; };
    const mm = (e: MouseEvent) => { if (down) { e.preventDefault(); el.scrollLeft = sl - (e.pageX - sx) * 1.3; } };
    const mu = () => { down = false; el.style.cursor = ""; };
    el.addEventListener("mousedown", md); window.addEventListener("mousemove", mm); window.addEventListener("mouseup", mu);
    return () => { el.removeEventListener("scroll", on); el.removeEventListener("mousedown", md); window.removeEventListener("mousemove", mm); window.removeEventListener("mouseup", mu); };
  }, []);
  const go = (d: number) => rail.current?.scrollBy({ left: d * (rail.current.clientWidth * 0.6), behavior: "smooth" });
  return (
    <section id="programs" className="py-24 md:py-36">
      <div className="mx-auto flex max-w-[1320px] flex-wrap items-end justify-between gap-6 px-5 sm:px-10">
        <Big lines={["Pick your battle."]} className="text-[clamp(52px,7.6vw,118px)] text-white" />
        <Reveal delay={200}><p className="max-w-[320px] text-[15px] leading-relaxed text-white/60">Coached programmes built around one clear goal. Train one or mix them into your week.</p></Reveal>
      </div>
      <div ref={rail} className="mt-12 flex cursor-grab snap-x gap-4 overflow-x-auto px-5 pb-2 [scrollbar-width:none] sm:px-10 [&::-webkit-scrollbar]:hidden" style={{ scrollPaddingLeft: 40 }}>
        {PROGRAMS.map((pg, i) => (
          <Reveal key={pg.title} delay={i * 90} x={60} y={0} className="shrink-0 snap-start">
            <a href={`${WA}${encodeURIComponent(`Hi FORGE, tell me about ${pg.title}.`)}`} draggable={false} className="group relative block aspect-[3/4] w-[clamp(260px,26vw,380px)] overflow-hidden rounded-[10px] bg-[#151515]">
              <img src={px(pg.id, 800)} alt={pg.title} draggable={false} loading="lazy" className="size-full object-cover grayscale transition duration-700 group-hover:scale-105 group-hover:grayscale-0" />
              <div className="absolute inset-0 bg-[linear-gradient(0deg,rgba(0,0,0,.9),transparent_55%)]" />
              <span className="absolute left-4 top-4 flex items-center gap-2 rounded-full bg-black/50 px-3 py-1.5 text-[11px] font-bold uppercase tracking-[.1em] text-white backdrop-blur"><span className="size-1.5 rounded-full" style={{ background: EMBER }} />{pg.tag}</span>
              <span className="absolute right-4 top-3 text-[30px] text-white/90" style={{ fontFamily: D }}>{String(i + 1).padStart(2, "0")}</span>
              <div className="absolute inset-x-5 bottom-5">
                <h3 className="text-[32px] uppercase leading-none text-white" style={{ fontFamily: D }}>{pg.title}</h3>
                <p className="mt-2 max-h-0 overflow-hidden text-[14px] text-white/70 opacity-0 transition-all duration-500 group-hover:max-h-12 group-hover:opacity-100">{pg.text}</p>
              </div>
              <span className="absolute inset-x-0 bottom-0 h-1 origin-left scale-x-0 transition-transform duration-500 group-hover:scale-x-100" style={{ background: EMBER }} />
            </a>
          </Reveal>
        ))}
      </div>
      <div className="mx-auto mt-8 flex max-w-[1320px] items-center gap-6 px-5 sm:px-10">
        <span className="relative h-[2px] flex-1 bg-white/10"><span className="absolute inset-y-0 left-0" style={{ width: `${18 + prog * 82}%`, background: EMBER, transition: "width .2s" }} /></span>
        <div className="flex gap-2">{[-1, 1].map((d) => <button key={d} onClick={() => go(d)} aria-label={d < 0 ? "Previous" : "Next"} className="grid size-12 place-items-center rounded-full border border-white/20 text-white transition hover:border-[#ff4a1c] hover:bg-[#ff4a1c]">{d < 0 ? <ArrowLeft className="size-4" /> : <ArrowRight className="size-4" />}</button>)}</div>
      </div>
    </section>
  );
}

/** Pinned block: the background changes and each line turns white in turn as you scroll. */
function Who() {
  const ref = useRef<HTMLElement>(null);
  const [p, setP] = useState(0);
  useEffect(() => {
    let raf = 0;
    const tick = () => { raf = 0; const el = ref.current; if (!el) return; const r = el.getBoundingClientRect(); setP(Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - window.innerHeight)))); };
    const on = () => { if (!raf) raf = requestAnimationFrame(tick); };
    tick(); window.addEventListener("scroll", on, { passive: true });
    return () => { window.removeEventListener("scroll", on); cancelAnimationFrame(raf); };
  }, []);
  const lines = ["A full-service", "coaching team", "and home to", "people who", "refuse to quit"];
  const lit = p * (lines.length + 0.6);
  return (
    <section ref={ref} className="relative h-[260vh]">
      <div className="sticky top-0 h-[100svh] overflow-hidden">
        {["11800270", "17559313"].map((id, i) => (
          <img key={id} src={px(id, 1800)} alt="" className="absolute inset-0 size-full object-cover" style={{ opacity: (i === 0 ? p < 0.55 : p >= 0.55) ? 0.45 : 0, transform: `scale(${1.15 - p * 0.12})`, transition: "opacity .9s" }} />
        ))}
        <div className="absolute inset-0 bg-[linear-gradient(90deg,#0a0a0a_10%,rgba(10,10,10,.3)_60%,rgba(10,10,10,.6))]" />
        <div className="relative mx-auto flex h-full max-w-[1320px] flex-col items-end justify-center px-5 text-right sm:px-10">
          <Tag>Who we are</Tag>
          <h2 className="mt-6 uppercase leading-[.95]" style={{ fontFamily: D, fontSize: "clamp(34px,6.4vw,96px)" }}>
            {lines.map((l, i) => { const t = Math.min(1, Math.max(0, lit - i)); return <span key={l} className="block" style={{ color: `rgba(255,255,255,${0.28 + t * 0.72})`, transform: `translateX(${(1 - t) * 30}px)` }}>{l}</span>; })}
          </h2>
          <div className="mt-8" style={{ opacity: p > 0.75 ? 1 : 0.3, transition: "opacity .5s" }}><Btn href="#coaches">Meet the coaches</Btn></div>
        </div>
      </div>
    </section>
  );
}

function Story() {
  const [ref, p] = useProgress<HTMLParagraphElement>();
  const words = "“No mirrors, no ego. Just honest work, real coaching and a crew that shows up with you.”".split(" ");
  const k = Math.min(1, Math.max(0, (p - 0.15) / 0.45)) * words.length;
  return (
    <section className="mx-auto max-w-[1320px] px-5 py-24 sm:px-10 md:py-32">
      <Tag>Our story</Tag>
      <div className="mt-7 grid items-end gap-10 lg:grid-cols-[1.7fr_1fr]">
        <p ref={ref} className="uppercase leading-[1.02] text-white" style={{ fontFamily: D, fontSize: "clamp(36px,4.6vw,70px)" }}>{words.map((w, i) => <span key={i} style={{ opacity: i < k ? 1 : 0.18, color: i < k && i > words.length - 6 ? EMBER : undefined, transition: "opacity .3s, color .3s" }}>{w} </span>)}</p>
        <Reveal delay={150}>
          <p className="max-w-[340px] text-[15px] leading-relaxed text-white/60">Started in a Sector 29 basement by four friends in 2016. Nine years and 1,200 members later, the rules are the same.</p>
          <div className="mt-7"><Btn href="#programs">View our programs</Btn></div>
        </Reveal>
      </div>
      <div className="mt-20 grid grid-cols-2 gap-px overflow-hidden rounded-[10px] bg-white/10 md:grid-cols-4">
        {[["1,200+", "active members"], ["9", "years in Gurugram"], ["18", "certified coaches"], ["40,000+", "kg lost by members"]].map(([v, l], i) => (
          <Reveal key={l} delay={i * 100} className="bg-[#0a0a0a] p-7">
            <CountUp value={v} className="block text-[clamp(40px,4.6vw,64px)] leading-none text-white" style={{ fontFamily: D }} />
            <span className="mt-2 block text-[13px] uppercase tracking-[.1em] text-white/50">{l}</span>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

function Coaches() {
  return (
    <section id="coaches" className="mx-auto max-w-[1320px] px-5 pb-24 sm:px-10 md:pb-32">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <Big lines={["The crew", "behind you."]} className="text-[clamp(48px,6.6vw,100px)] text-white" />
        <Reveal delay={200}><p className="max-w-[320px] text-[15px] text-white/60">Every coach is certified, trains here and has been exactly where you are now.</p></Reveal>
      </div>
      <div className="mt-12 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {COACHES.map((c, i) => (
          <Reveal key={c.name} delay={i * 110} y={60}>
            <figure className="group relative aspect-[3/4] overflow-hidden rounded-[10px]">
              <img src={px(c.id, 700)} alt={c.name} loading="lazy" className="size-full object-cover grayscale transition duration-700 group-hover:scale-105 group-hover:grayscale-0" />
              <div className="absolute inset-0 bg-[linear-gradient(0deg,rgba(0,0,0,.85),transparent_50%)]" />
              <figcaption className="absolute inset-x-4 bottom-4">
                <span className="block text-[clamp(22px,2.2vw,30px)] uppercase leading-none text-white" style={{ fontFamily: D }}>{c.name}</span>
                <span className="mt-1.5 block text-[12.5px] text-white/65">{c.role}</span>
              </figcaption>
              <span className="absolute right-3 top-3 grid size-10 -rotate-45 place-items-center rounded-full text-white opacity-0 transition duration-500 group-hover:rotate-0 group-hover:opacity-100" style={{ background: EMBER }}><ArrowUpRight className="size-4" /></span>
            </figure>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

function Results() {
  const [ref, p] = useProgress<HTMLElement>();
  const s = 0.55 + Math.min(1, p * 1.8) * 0.45;
  const reviews = [
    ["Down 14 kg in 16 weeks and my back pain is gone. The coaches actually watch your form.", "Rohan G.", "Software engineer"],
    ["I came for weight loss and stayed for the people. Deadlifting 100 kg at 41.", "Neha P.", "Member since 2022"],
    ["Best decision of my year. Clear plan, honest feedback, zero judgement.", "Aditya S.", "Coached member"],
    ["The 6 am crew got me out of bed for a whole year. I've never been this consistent.", "Simran K.", "Open gym member"],
  ];
  return (
    <section id="results" ref={ref} className="relative overflow-hidden py-28 md:py-40">
      <div className="absolute inset-0" style={{ background: `radial-gradient(45% 50% at 35% 55%, rgba(255,74,28,.9), rgba(140,30,10,.45) 45%, transparent 75%)`, opacity: Math.min(1, p * 2) }} />
      <h2 className="relative text-center uppercase leading-none text-white" style={{ fontFamily: D, fontSize: "clamp(64px,12vw,190px)", transform: `scale(${s})` }}>Genuine results</h2>
      <div className="relative mx-auto mt-16 grid max-w-[1320px] gap-4 px-5 sm:px-10 md:grid-cols-3">
        {[["-14 kg", "Rohan, 16 weeks", "23158705"], ["+60 kg", "Neha, deadlift in a year", "31783554"], ["12 → 28%", "Avg. strength gain, 12 weeks", "4384679"]].map(([v, l, id], i) => (
          <Reveal key={l} delay={i * 120} y={60}>
            <div className="group relative h-[340px] overflow-hidden rounded-[10px]">
              <img src={px(id, 700)} alt="" loading="lazy" className="size-full object-cover grayscale transition duration-700 group-hover:scale-105 group-hover:grayscale-0" />
              <div className="absolute inset-0 bg-[linear-gradient(0deg,rgba(0,0,0,.85),transparent_60%)]" />
              <div className="absolute inset-x-5 bottom-5"><span className="block text-[54px] leading-none text-white" style={{ fontFamily: D }}>{v}</span><span className="text-[13px] uppercase tracking-[.1em] text-white/70">{l}</span></div>
            </div>
          </Reveal>
        ))}
      </div>
      <Marquee seconds={50} className="relative mt-6">
        {reviews.map(([q, n, r]) => (
          <figure key={n} className="mr-4 w-[min(400px,80vw)] shrink-0 rounded-[10px] border border-white/10 bg-black/60 p-7 backdrop-blur">
            <div className="flex gap-1" style={{ color: EMBER }}>{Array.from({ length: 5 }).map((_, k) => <Star key={k} className="size-4 fill-current" />)}</div>
            <blockquote className="mt-4 text-[16px] leading-relaxed text-white/85">“{q}”</blockquote>
            <figcaption className="mt-5 text-[13px] text-white/50"><b className="text-white">{n}</b> · {r}</figcaption>
          </figure>
        ))}
      </Marquee>
    </section>
  );
}

function Passes() {
  return (
    <section id="join" className="mx-auto max-w-[1320px] px-5 py-24 sm:px-10 md:py-32">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <Big lines={["Pick your pass."]} className="text-[clamp(52px,7.6vw,118px)] text-white" />
        <Reveal delay={200}><p className="max-w-[320px] text-[15px] text-white/60">No joining fee. Pause anytime. First class free on every pass.</p></Reveal>
      </div>
      <div className="mt-14 grid gap-5 lg:grid-cols-3">
        {PASSES.map((ps, i) => (
          <Reveal key={ps.n} delay={i * 130} y={70}>
            <div className={`group relative flex h-full flex-col rounded-[14px] p-7 transition duration-500 hover:-translate-y-2 hover:rotate-[-.6deg] ${ps.best ? "text-white shadow-[0_30px_80px_-30px_rgba(255,74,28,.8)]" : "border border-white/10 bg-[#141414] text-white"}`} style={ps.best ? { background: `linear-gradient(160deg, ${EMBER}, #c2300c)` } : undefined}>
              <div className="flex items-center justify-between text-[12px] font-bold uppercase tracking-[.14em] opacity-80"><span>Forge pass · {ps.n}</span>{ps.best && <span className="rounded-full bg-black px-3 py-1 text-[11px]">★ Most popular</span>}</div>
              <h3 className="mt-6 text-[48px] uppercase leading-none" style={{ fontFamily: D }}>{ps.name}</h3>
              <p className="mt-1 text-[14px] opacity-75">{ps.note}</p>
              {/* perforation */}
              <div className="relative my-7 border-t-2 border-dashed border-white/25">
                <span className="absolute -left-[42px] -top-[14px] size-7 rounded-full" style={{ background: BG }} />
                <span className="absolute -right-[42px] -top-[14px] size-7 rounded-full" style={{ background: BG }} />
              </div>
              <ul className="space-y-3 text-[14.5px]">{ps.pts.map((t) => <li key={t} className="flex items-center gap-3"><Check className="size-4" strokeWidth={3} />{t}</li>)}</ul>
              <p className="mt-auto flex items-baseline gap-1 pt-9"><span className="text-[62px] leading-none" style={{ fontFamily: D }}>{rs(ps.price)}</span><span className="text-[14px] opacity-70">/ month</span></p>
              <a href={`${WA}${encodeURIComponent(`Hi FORGE, I'd like the ${ps.name} pass.`)}`} className={`mt-6 flex items-center justify-center gap-2 py-4 text-[13px] font-extrabold uppercase tracking-[.08em] transition ${ps.best ? "bg-black text-white hover:bg-white hover:text-black" : "bg-white text-black hover:bg-[#ff4a1c] hover:text-white"}`}>Join the crew <ArrowRight className="size-4 transition group-hover:translate-x-1" /></a>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

function Faq() {
  const [open, setOpen] = useState(0);
  return (
    <section id="faq" className="mx-auto grid max-w-[1320px] gap-10 px-5 pb-24 sm:px-10 md:pb-32 lg:grid-cols-[1fr_1.5fr]">
      <Big lines={["Questions?", "Answered."]} className="text-[clamp(48px,6.4vw,96px)] text-white lg:sticky lg:top-28 lg:self-start" />
      <div className="border-t border-white/10">
        {FAQ.map(([q, a], i) => (
          <div key={q} className="border-b border-white/10">
            <button onClick={() => setOpen(open === i ? -1 : i)} className="flex w-full items-center justify-between gap-4 py-6 text-left text-[18px] font-bold text-white transition hover:text-[#ff4a1c]">
              {q}<span className="grid size-9 shrink-0 place-items-center rounded-full border border-white/20 transition duration-500" style={{ background: open === i ? EMBER : undefined, borderColor: open === i ? EMBER : undefined }}>{open === i ? <Minus className="size-4" /> : <Plus className="size-4" />}</span>
            </button>
            <div className="grid transition-[grid-template-rows] duration-500" style={{ gridTemplateRows: open === i ? "1fr" : "0fr" }}><p className="overflow-hidden pr-12 text-[15px] leading-relaxed text-white/60"><span className="block pb-6">{a}</span></p></div>
          </div>
        ))}
      </div>
    </section>
  );
}

function Footer({ site }: { site: WorkSite }) {
  const [ref, on] = useInView<HTMLDivElement>(0.2);
  return (
    <footer className="relative overflow-hidden px-5 pt-24 sm:px-10" style={{ background: `radial-gradient(50% 60% at 50% 100%, rgba(255,74,28,.55), transparent 70%), ${BG}` }}>
      <div className="mx-auto max-w-[1320px] text-center">
        <Big lines={["Your first class", "is on us."]} className="text-[clamp(52px,8vw,130px)] text-white" />
        <Reveal delay={200}><div className="mt-9 flex flex-wrap justify-center gap-3"><Btn href={`${WA}${encodeURIComponent("Hi FORGE, I'd like to book my free class.")}`}>Book free class</Btn><Btn href="tel:+917036282178" ghost>Call us</Btn></div></Reveal>
        <div className="mt-20 grid gap-8 border-t border-white/10 py-10 text-left text-[14px] text-white/60 sm:grid-cols-3">
          <div><Logo /><p className="mt-3 max-w-[260px]">Coached strength training for people who refuse to quit.</p></div>
          <div><b className="text-white">Find us</b><p className="mt-2">{site.contact.address}</p><p>{site.contact.hours}</p></div>
          <div><b className="text-white">Talk to us</b><p className="mt-2"><a href="tel:+917036282178" className="hover:text-white">{site.contact.phone}</a></p><p><a href={WA} className="hover:text-white">WhatsApp</a></p></div>
        </div>
      </div>
      <div ref={ref} className="overflow-hidden">
        <p className="select-none text-center uppercase leading-[.78] text-[#ff4a1c]/90" style={{ fontFamily: D, fontSize: "clamp(110px,30vw,460px)", transform: on ? "none" : "translateY(70%)", transition: `transform 1.4s ${EASE}` }}>Forge</p>
      </div>
      <p className="mx-auto max-w-[1320px] py-5 text-[12px] text-white/40">© 2026 FORGE Strength Club, Gurugram. A sample website made with Vibly.</p>
    </footer>
  );
}

export function FitnessSite({ site }: { site: WorkSite }) {
  return (
    <div className="min-h-screen overflow-x-clip text-white" style={{ background: BG, fontFamily: BODY }}>
      <style>{`@keyframes fg-float{0%,100%{transform:translateY(0)}50%{transform:translateY(-10px)}}@keyframes fg-breathe{0%,100%{transform:scale(1)}50%{transform:scale(1.012)}}@keyframes fg-sweep{0%{left:-40%}60%,100%{left:120%}}@keyframes fg-pulse{0%,100%{box-shadow:0 0 0 0 rgba(61,220,132,.6)}50%{box-shadow:0 0 0 6px rgba(61,220,132,0)}}`}</style>
      <Loader />
      <Nav />
      <Hero />
      <Marquee seconds={28} className="border-y border-white/10 py-5" >
        {["Strength", "Conditioning", "Mobility", "1:1 coaching", "Nutrition", "Community"].map((t) => <span key={t} className="mx-6 flex items-center gap-12 text-[34px] uppercase text-white" style={{ fontFamily: D }}>{t}<span className="size-3 rotate-45" style={{ background: EMBER }} /></span>)}
      </Marquee>
      <Programs />
      <Who />
      <Story />
      <Coaches />
      <Results />
      <Passes />
      <Faq />
      <Footer site={site} />
      <SampleBadge site={site} dark={false} />
    </div>
  );
}
