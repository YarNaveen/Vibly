"use client";
/* eslint-disable @next/next/no-img-element */
/* Kanak Jewels: handcrafted gold and kundan jewellery from Jaipur.
   Quiet-luxury layout: a curtain intro, a cinematic video hero, tilting 3D collection cards over a
   heading that fills in as you read, a dark services list, full-bleed scenes that stack as you scroll,
   a product grid and a subscribe card. */
import { useEffect, useRef, useState, type CSSProperties, type FormEvent } from "react";
import { Jost } from "next/font/google";
import { ArrowRight, ArrowUpRight, CalendarCheck, Diamond, Gem, MapPin, Menu, Phone, Play, RefreshCw, ShieldCheck, Sparkles, Star, Truck, X } from "lucide-react";
import { px, type WorkSite } from "@/content/work";
import { BASE_PATH } from "@/lib/base-path";
import { CountUp, Marquee, Reveal, SampleBadge, Words, useInView, useProgress } from "../kit";

const jost = Jost({ subsets: ["latin"], weight: ["300", "400", "500"], display: "swap" });
const SERIF = "var(--font-cormorant)";
const BODY = jost.style.fontFamily;
const IVORY = "#fbf8f3", INK = "#1f1a16", BROWN = "#3a2a20", GOLD = "#b8935a", SAND = "#efe7db";
const EASE = "cubic-bezier(.2,.75,.2,1)";
const clip = (n: string) => `${BASE_PATH}/videos/demo/${n}.mp4`;
const WA = "https://wa.me/917036282178?text=";
const rs = (n: number) => `₹${n.toLocaleString("en-IN")}`;

const COLLECTIONS = [
  { n: "01", name: "Necklaces", id: "5043048", w: "w-[min(560px,88%)]", side: -1, place: "justify-self-start" },
  { n: "02", name: "Jhumkas", id: "37601639", w: "w-[min(400px,70%)]", side: 1, place: "justify-self-end" },
  { n: "03", name: "Bangles", id: "37485307", w: "w-[min(480px,80%)]", side: -1, place: "justify-self-start md:ml-[8%]" },
  { n: "04", name: "Rings", id: "12427696", w: "w-[min(600px,90%)]", side: 1, place: "justify-self-center" },
  { n: "05", name: "Bridal sets", id: "28347073", w: "w-[min(380px,66%)]", side: 1, place: "justify-self-end md:mr-[6%]" },
];

const SERVICES = [
  { n: "01", title: "Personal styling", pts: ["One-to-one sessions at the store", "Pieces matched to your outfit and occasion", "Bridal trousseau planning"] },
  { n: "02", title: "Craft & care", pts: ["Free cleaning and polishing for life", "Re-stringing pearls and beads", "Stone checks before every wedding season"] },
  { n: "03", title: "Lifetime promise", pts: ["BIS hallmarked 22K and 18K gold", "Exchange at the day's gold rate", "Resizing and repairs in our Jaipur workshop"] },
];

const SCENES = [
  { title: "Inspired by heritage", text: "Every design starts in the old workshops of Johari Bazaar, where kundan and meenakari have been set by hand for generations.", video: "bride-jewellery", pos: "50% 35%" },
  { title: "Designed with purpose", text: "We refine every curve, clasp and setting so a piece feels light to wear and right for a lifetime of celebrations.", video: "jeweller-showroom", pos: "50% 45%" },
  { title: "Made to be cherished", text: "Each piece is hallmarked, checked by hand and packed in our ivory box, ready to become part of your family's story.", video: "bride-look", pos: "50% 30%" },
];

const PRODUCTS = [
  { name: "Kesari kundan pendant", meta: "22K gold, kundan, pearl drop", price: 48500, id: "7093769" },
  { name: "Noor solitaire pendant", meta: "18K gold, natural sapphire", price: 36900, id: "32700179" },
  { name: "Firoza bridal set", meta: "Kundan choker, earrings, maang tikka", price: 186000, id: "33154729" },
  { name: "Mor peacock studs", meta: "22K gold, ruby, emerald enamel", price: 27400, id: "8031399" },
  { name: "Gulab twin rings", meta: "18K rose gold, diamonds", price: 64800, id: "10976653" },
  { name: "Ansu pear diamond ring", meta: "18K white gold, 0.6 ct diamond", price: 112000, id: "2735981" },
];

const OCCASIONS = [
  { name: "Bridal", text: "Kundan, polki and temple sets for the big day, planned with you over two or three relaxed visits.", id: "2498430", from: 85000 },
  { name: "Festive", text: "Lighter gold for Diwali, Teej and Karva Chauth that still feels like an occasion.", id: "29038003", from: 18500 },
  { name: "Everyday", text: "Fine chains, small studs and pendants made for office days and Sunday lunches.", id: "32780784", from: 6800 },
  { name: "Gifting", text: "Earrings and gold coins in our ivory box, with free engraving and a hand-written note.", id: "15787782", from: 4200 },
];

const PROMISES = [
  { icon: ShieldCheck, title: "BIS hallmarked", text: "Every piece carries the HUID hallmark. Check it on the BIS app before you pay." },
  { icon: RefreshCw, title: "Lifetime exchange", text: "Bring any Kanak piece back and exchange it at the day's gold rate." },
  { icon: Truck, title: "Insured delivery", text: "Fully insured, tamper-proof packing to any address in India." },
  { icon: Sparkles, title: "Free polishing", text: "Cleaning, polishing and stone checks at the store, for life." },
];

const REELS = [
  { v: "silk-saree-portrait", t: "Styling a kundan choker with silk" },
  { v: "wedding-couple", t: "The Mehra wedding, Udaipur" },
  { v: "diwali-diya", t: "Diwali edit · light gold" },
  { v: "yellow-saree", t: "Haldi morning looks" },
  { v: "green-saree-twirl", t: "Jhumkas that move with you" },
];

const RATES = [["24K", 7842], ["22K", 7189], ["18K", 5882]] as const;

const REVIEWS = [
  { q: "They remade my grandmother's necklace for my wedding and kept every old stone. I cried when I saw it.", who: "Ritika S. · Jaipur" },
  { q: "No pressure at all. They showed me the gold rate, the making charge and the hallmark before I paid.", who: "Anand M. · Delhi" },
  { q: "The jhumkas are so light I forgot I was wearing them through a three-day wedding.", who: "Meera K. · Udaipur" },
  { q: "Ordered on WhatsApp, video-called to see the piece, delivered insured in two days.", who: "Sana A. · Mumbai" },
];

/* ---------- small pieces ---------- */

function Logo({ className = "", style }: { className?: string; style?: CSSProperties }) {
  return (
    <span className={`inline-flex items-center gap-2 tracking-[.32em] ${className}`} style={{ fontFamily: SERIF, ...style }}>
      <Diamond className="size-[.7em]" strokeWidth={1.2} /> KANAK
    </span>
  );
}

function Btn({ children, href = "#collection", dark = false, className = "" }: { children: React.ReactNode; href?: string; dark?: boolean; className?: string }) {
  return (
    <a href={href} className={`group relative inline-flex items-center gap-2 overflow-hidden border px-6 py-3.5 text-[12.5px] uppercase tracking-[.16em] transition-colors duration-500 ${dark ? "border-white/80 text-white hover:text-[#1f1a16]" : "border-[#1f1a16] text-[#1f1a16] hover:text-white"} ${className}`}>
      <span className={`absolute inset-0 origin-bottom scale-y-0 transition-transform duration-500 group-hover:scale-y-100 ${dark ? "bg-white" : "bg-[#1f1a16]"}`} style={{ transitionTimingFunction: EASE }} />
      <span className="relative">{children}</span>
      <ArrowRight className="relative size-3.5 transition-transform duration-500 group-hover:translate-x-1" />
    </a>
  );
}

/** Heading whose words go from pale to ink as it scrolls through the screen. */
function FillWords({ text, className = "", style }: { text: string; className?: string; style?: CSSProperties }) {
  const [ref, p] = useProgress<HTMLHeadingElement>();
  const words = text.split(" ");
  const k = Math.min(1, Math.max(0, (p - 0.15) / 0.4)) * words.length;
  return <h2 ref={ref} className={className} style={style}>{words.map((w, i) => <span key={i} style={{ opacity: i < k ? 1 : 0.22, transition: "opacity .35s" }}>{w} </span>)}</h2>;
}

/** Plays its clip only while on screen. */
function Clip({ name, pos = "50% 50%", className = "" }: { name: string; pos?: string; className?: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const v = ref.current; if (!v) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) v.play().catch(() => {}); else v.pause(); }, { threshold: 0.05 });
    io.observe(v);
    return () => io.disconnect();
  }, []);
  return <video ref={ref} src={clip(name)} muted loop playsInline preload="metadata" className={`size-full object-cover ${className}`} style={{ objectPosition: pos }} />;
}

/* ---------- sections ---------- */

function Intro() {
  const [gone, setGone] = useState(false);
  useEffect(() => { const t = setTimeout(() => setGone(true), 1500); return () => clearTimeout(t); }, []);
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-[90] grid place-items-center" style={{ background: BROWN, transform: gone ? "translateY(-100%)" : "none", transition: `transform 1.1s ${EASE}` }}>
      <div className="overflow-hidden">
        <Logo className="block text-[clamp(30px,5vw,56px)] text-[#f3e6cf]" style={{ animation: `kj-rise 1s ${EASE} both` }} />
      </div>
      <span className="absolute bottom-[38%] h-px w-40 origin-left bg-[#b8935a]" style={{ animation: "kj-line 1.3s ease both" }} />
    </div>
  );
}

function Nav() {
  const [solid, setSolid] = useState(false);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const on = () => setSolid(window.scrollY > 60);
    on(); window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  const links = [["Home", "#top"], ["Collections", "#collection"], ["Services", "#services"], ["Visit", "#visit"]];
  return (
    <header className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ${solid ? "bg-[#fbf8f3]/90 text-[#1f1a16] shadow-[0_1px_0_rgba(0,0,0,.06)] backdrop-blur-md" : "text-white"}`}>
      <div className={`mx-auto grid max-w-[1320px] grid-cols-[1fr_auto_1fr] items-center px-5 transition-all duration-500 sm:px-10 ${solid ? "h-16" : "h-20"}`}>
        <nav className="hidden gap-8 text-[14px] md:flex">{links.slice(0, 3).map(([l, h]) => <a key={l} href={h} className="relative after:absolute after:-bottom-1 after:left-0 after:h-px after:w-full after:origin-right after:scale-x-0 after:bg-current after:transition-transform after:duration-500 hover:after:origin-left hover:after:scale-x-100">{l}</a>)}</nav>
        <button className="md:hidden" onClick={() => setOpen(true)} aria-label="Open menu"><Menu className="size-5" /></button>
        <a href="#top" aria-label="Kanak Jewels home"><Logo className="text-[22px] sm:text-[26px]" /></a>
        <div className="flex justify-end"><a href="#visit" className={`border px-4 py-2 text-[12px] uppercase tracking-[.14em] transition sm:px-5 sm:py-2.5 ${solid ? "border-[#1f1a16] hover:bg-[#1f1a16] hover:text-white" : "border-white/80 hover:bg-white hover:text-[#1f1a16]"}`}><span className="sm:hidden">Visit</span><span className="hidden sm:inline">Book a viewing</span></a></div>
      </div>
      <div className={`fixed inset-0 z-50 flex flex-col bg-[#fbf8f3] p-6 text-[#1f1a16] transition-opacity duration-500 md:hidden ${open ? "opacity-100" : "pointer-events-none opacity-0"}`}>
        <div className="flex items-center justify-between"><Logo className="text-[22px]" /><button onClick={() => setOpen(false)} aria-label="Close menu"><X className="size-6" /></button></div>
        <nav className="mt-16 flex flex-col gap-5">{links.map(([l, h], i) => <a key={l} href={h} onClick={() => setOpen(false)} className="text-[44px] leading-none" style={{ fontFamily: SERIF, transform: open ? "none" : "translateY(20px)", opacity: open ? 1 : 0, transition: `all .6s ${EASE} ${i * 80}ms` }}>{l}</a>)}</nav>
      </div>
    </header>
  );
}

function Hero() {
  const [ref, p] = useProgress<HTMLElement>();
  const [on, setOn] = useState(false);
  useEffect(() => { const t = setTimeout(() => setOn(true), 1200); return () => clearTimeout(t); }, []);
  return (
    <section id="top" ref={ref} className="relative h-[100svh] min-h-[620px] overflow-hidden text-white">
      <div className="absolute inset-0" style={{ transform: `translateY(${Math.max(0, p - 0.5) * 240}px) scale(${1.08 - Math.max(0, p - 0.5) * 0.08})` }}>
        <Clip name="jeweller-showroom" pos="50% 40%" />
      </div>
      <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(20,14,10,.72),rgba(20,14,10,.25)_60%,rgba(20,14,10,.1)),linear-gradient(0deg,rgba(20,14,10,.6),transparent_40%)]" />
      <div className="relative mx-auto flex h-full max-w-[1320px] flex-col justify-end gap-10 px-5 pb-16 pt-28 sm:px-10 md:gap-14">
        <div className="grid items-end gap-8 lg:grid-cols-[1.4fr_1fr]">
          <div>
            <h1 className="text-[clamp(44px,6.6vw,96px)] font-normal leading-[.98] tracking-[-.01em]" style={{ fontFamily: SERIF }}>
              {on && <><Words text="Jewellery that speaks" className="block" stagger={90} /><Words text="in quiet gold." className="kj-shine block italic" delay={350} stagger={90} /></>}
            </h1>
            <div className="mt-9" style={{ opacity: on ? 1 : 0, transform: on ? "none" : "translateY(16px)", transition: `all 1s ${EASE} .8s` }}><Btn dark>Explore collection</Btn></div>
          </div>
          <div className="lg:justify-self-end lg:pb-2">
            <p className="max-w-[330px] text-[15px] leading-relaxed text-white/85" style={{ opacity: on ? 1 : 0, transition: "opacity 1.2s 1s" }}>Handcrafted in Jaipur in BIS hallmarked gold, with kundan, polki and natural gemstones set by hand.</p>
            <a href="#new" className="group mt-6 hidden w-[300px] items-center gap-4 bg-[#fbf8f3] p-3 text-[#1f1a16] shadow-2xl md:flex" style={{ opacity: on ? 1 : 0, transform: on ? "none" : "translateX(60px)", transition: `all 1.1s ${EASE} 1.4s` }}>
            <span className="size-[86px] shrink-0 overflow-hidden"><img src={px("7093769", 300)} alt="Kesari kundan pendant" className="size-full object-cover transition duration-700 group-hover:scale-110" /></span>
            <span>
              <span className="block text-[21px] leading-tight" style={{ fontFamily: SERIF }}>Kesari kundan pendant</span>
              <span className="mt-1 block text-[12px] text-black/55">22K gold · pearl drop</span>
              <span className="mt-1 flex items-center gap-1 text-[14px]">{rs(48500)} <ArrowUpRight className="size-3.5 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5" /></span>
            </span>
          </a>
          </div>
        </div>
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div className="flex flex-wrap gap-x-6 gap-y-2 text-[12px] uppercase tracking-[.2em] text-white/80">
            {["Rings", "Necklaces", "Jhumkas", "Bangles"].map((c, i) => (
              <a key={c} href="#collection" className="transition-[letter-spacing,color] duration-500 hover:tracking-[.3em] hover:text-white" style={{ opacity: on ? 1 : 0, transform: on ? "none" : "translateY(10px)", transition: `opacity .8s ${1.2 + i * 0.1}s, transform .8s ${1.2 + i * 0.1}s` }}>[ {c} ]</a>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function About() {
  const [ref, on] = useInView<HTMLDivElement>(0.2);
  const [pref, p] = useProgress<HTMLDivElement>();
  const reveal = (d: number): CSSProperties => ({ clipPath: on ? "inset(0 0 0 0)" : "inset(100% 0 0 0)", transition: `clip-path 1.3s ${EASE} ${d}ms` });
  return (
    <section className="mx-auto max-w-[1320px] px-5 py-24 sm:px-10 md:py-36">
      <div className="grid items-center gap-14 md:grid-cols-2">
        <div ref={ref}>
          <h2 className="text-[clamp(36px,4.4vw,64px)] leading-[1.02]" style={{ fontFamily: SERIF }}><Words text="Crafted with purpose," className="block" /><Words text="designed to last" className="block italic" delay={200} /></h2>
          <div className="mt-12 flex items-start gap-6">
            <div className="h-[200px] w-[44%] overflow-hidden" style={reveal(0)}><img src={px("20626511", 600)} alt="Hands with gold bangles and mehendi" className="size-full object-cover transition duration-[1.6s] hover:scale-110" /></div>
            <div className="w-[36%]">
              <div className="h-[130px] overflow-hidden" style={reveal(200)}><img src={px("2849742", 500)} alt="A diamond ring" className="size-full object-cover transition duration-[1.6s] hover:scale-110" /></div>
              <p className="mt-3 text-[17px] italic leading-tight text-black/70" style={{ fontFamily: SERIF }}>Timeless craftsmanship</p>
            </div>
          </div>
          <p className="mt-12 max-w-[420px] text-[15.5px] leading-relaxed text-black/65">Kanak began in 1978 as a one-room workshop in Johari Bazaar. Three generations later we still believe real luxury is quiet, honest and deeply personal.</p>
          <div className="mt-8 grid max-w-[440px] grid-cols-3 gap-4 border-y border-black/10 py-5">
            {[["45+", "years of craft"], ["12,000+", "families served"], ["100%", "hallmarked gold"]].map(([v, l]) => <div key={l}><CountUp value={v} className="block text-[30px] leading-none" style={{ fontFamily: SERIF }} /><span className="mt-1 block text-[12px] text-black/50">{l}</span></div>)}
          </div>
          <Btn className="mt-9">Explore collection</Btn>
        </div>
        <div ref={pref} className="relative h-[clamp(420px,62vw,680px)] overflow-hidden">
          <img src={px("33023960", 1100)} alt="A bride wearing Kanak bridal jewellery" className="absolute inset-0 size-full object-cover" style={{ transform: `translateY(${(p - 0.5) * -70}px) scale(1.15)` }} />
          <span className="absolute bottom-5 left-5 bg-[#fbf8f3]/90 px-4 py-2 text-[12px] uppercase tracking-[.16em] backdrop-blur">Bridal 2027 · now in store</span>
        </div>
      </div>
    </section>
  );
}

function TiltCard({ c, i }: { c: (typeof COLLECTIONS)[number]; i: number }) {
  const [ref, p] = useProgress<HTMLAnchorElement>();
  const d = p - 0.5; // -0.5 entering … 0.5 leaving
  const s = c.side;
  return (
    <a ref={ref} href={`${WA}${encodeURIComponent(`Hi Kanak, please show me your ${c.name.toLowerCase()}.`)}`} target="_blank" rel="noreferrer"
      className={`group relative block aspect-[4/3] overflow-hidden ${c.w} ${c.place}`}
      style={{ transform: `perspective(1100px) rotateX(${d * -38}deg) rotateY(${s * d * 46}deg) rotateZ(${s * d * -6}deg) scale(${1 - Math.abs(d) * 0.18})`, transformOrigin: s < 0 ? "left center" : "right center", marginTop: i ? "-4vh" : 0, boxShadow: "0 40px 80px -40px rgba(31,26,22,.45)" }}>
      <img src={px(c.id, 1100)} alt={c.name} loading="lazy" className="size-full object-cover transition duration-[1.4s] group-hover:scale-110" />
      <div className="absolute inset-0 bg-[linear-gradient(0deg,rgba(0,0,0,.45),transparent_55%)]" />
      <span className="absolute left-6 top-5 text-[26px] text-white" style={{ fontFamily: SERIF }}>{c.n}</span>
      <span className="absolute bottom-5 left-6 text-[clamp(36px,5vw,68px)] leading-none text-white" style={{ fontFamily: SERIF }}>{c.name}</span>
      <span className="absolute bottom-6 right-6 grid size-11 translate-y-3 place-items-center rounded-full bg-white text-black opacity-0 transition duration-500 group-hover:translate-y-0 group-hover:opacity-100"><ArrowUpRight className="size-4" /></span>
    </a>
  );
}

function Collections() {
  return (
    <section id="collection" className="relative px-5 pb-28 sm:px-10">
      <div className="sticky top-[18vh] z-0 mx-auto max-w-[880px] text-center">
        <FillWords text="Discover our curated collection of handcrafted jewellery, made to mark every celebration." className="text-[clamp(32px,4.4vw,62px)] leading-[1.08] text-[#1f1a16]" style={{ fontFamily: SERIF }} />
      </div>
      <div className="relative z-10 mx-auto mt-[22vh] grid max-w-[1180px] gap-[14vh]">
        {COLLECTIONS.map((c, i) => <TiltCard key={c.n} c={c} i={i} />)}
      </div>
    </section>
  );
}

function Services() {
  const [open, setOpen] = useState(0);
  return (
    <section id="services" className="px-5 py-24 text-[#f3e9da] sm:px-10 md:py-32" style={{ background: BROWN }}>
      <div className="mx-auto max-w-[1100px]">
        <Reveal><p className="text-[12px] uppercase tracking-[.22em] text-[#b8935a]">At the Kanak store</p></Reveal>
        <h2 className="mt-4 text-[clamp(36px,4.6vw,64px)] leading-[1.02]" style={{ fontFamily: SERIF }}><Words text="Experience our signature services" /></h2>
        <Reveal delay={150}><p className="mt-5 max-w-[520px] text-[15px] leading-relaxed text-white/60">Jewellery should become part of your story. Our team helps you choose it, care for it and pass it on.</p></Reveal>
        <div className="mt-14 border-t border-white/15">
          {SERVICES.map((s, i) => (
            <Reveal key={s.n} delay={i * 120}>
              <button onMouseEnter={() => setOpen(i)} onClick={() => setOpen(i)} className="group grid w-full gap-5 border-b border-white/15 py-9 text-left md:grid-cols-[1fr_1fr]">
                <span className="flex items-center gap-6">
                  <span className={`grid size-12 shrink-0 place-items-center rounded-full border text-[17px] transition duration-500 ${open === i ? "border-[#b8935a] bg-[#b8935a] text-[#3a2a20]" : "border-[#b8935a]/70 text-[#d9bd8c]"}`} style={{ fontFamily: SERIF }}>{s.n}</span>
                  <span className="text-[clamp(26px,2.8vw,38px)] transition-transform duration-500 group-hover:translate-x-2" style={{ fontFamily: SERIF }}>{s.title}</span>
                </span>
                <ul className="space-y-2.5 self-center text-[14.5px] text-white/75">
                  {s.pts.map((t, k) => <li key={t} className="flex items-center gap-3" style={{ opacity: open === i ? 1 : 0.55, transform: open === i ? "none" : "translateX(-6px)", transition: `all .5s ${EASE} ${k * 70}ms` }}><span className="size-1.5 rounded-full bg-[#b8935a]" />{t}</li>)}
                </ul>
              </button>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

function Scenes() {
  const deck = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let raf = 0;
    const tick = () => {
      raf = 0;
      const cards = [...(deck.current?.querySelectorAll<HTMLElement>("[data-scene]") ?? [])];
      cards.forEach((c, k) => {
        const next = cards[k + 1]; if (!next) return;
        const h = c.offsetHeight || 1;
        const t = Math.min(1, Math.max(0, (c.getBoundingClientRect().top + h - next.getBoundingClientRect().top) / h));
        c.style.transform = `scale(${1 - t * 0.08})`;
        c.style.filter = `brightness(${1 - t * 0.35})`;
      });
    };
    const on = () => { if (!raf) raf = requestAnimationFrame(tick); };
    tick(); window.addEventListener("scroll", on, { passive: true });
    return () => { window.removeEventListener("scroll", on); cancelAnimationFrame(raf); };
  }, []);
  return (
    <section className="px-3 pb-16 pt-28 sm:px-5">
      <h2 className="mx-auto max-w-[900px] text-center text-[clamp(40px,6vw,88px)] leading-[.98]" style={{ fontFamily: SERIF }}><Words text="Built with purpose." className="block" /><Words text="Made to last." className="block italic" delay={200} /></h2>
      <div ref={deck} className="mt-16 space-y-[8vh]">
        {SCENES.map((s, i) => (
          <div key={s.title} className="sticky" style={{ top: `calc(70px + ${i * 16}px)` }}>
            <div data-scene className="relative h-[calc(100svh-110px)] origin-top overflow-hidden rounded-[6px] text-white will-change-transform">
              <Clip name={s.video} pos={s.pos} />
              <div className="absolute inset-0 bg-[linear-gradient(0deg,rgba(15,10,6,.7),rgba(15,10,6,.05)_55%)]" />
              <div className="absolute inset-x-5 bottom-[9%] mx-auto max-w-[860px] text-center">
                <h3 className="text-[clamp(40px,5.6vw,84px)] leading-none" style={{ fontFamily: SERIF }}><Words text={s.title} /></h3>
                <Reveal delay={200}><p className="mx-auto mt-5 max-w-[640px] text-[15.5px] leading-relaxed text-white/85">{s.text}</p></Reveal>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

function Products() {
  return (
    <section id="new" className="mx-auto max-w-[1320px] px-5 py-24 sm:px-10 md:py-32">
      <h2 className="mx-auto max-w-[860px] text-center text-[clamp(36px,4.6vw,64px)] leading-[1.04]" style={{ fontFamily: SERIF }}><Words text="Discover our new collection of timeless jewellery." /></h2>
      <div className="mt-16 grid gap-x-7 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
        {PRODUCTS.map((p, i) => (
          <Reveal key={p.name} delay={(i % 3) * 120} y={50}>
            <a href={`${WA}${encodeURIComponent(`Hi Kanak, I'd like to know more about the ${p.name}.`)}`} target="_blank" rel="noreferrer" className="group block">
              <div className="relative aspect-[4/3] overflow-hidden bg-[#efe7db]">
                <img src={px(p.id, 900)} alt={p.name} loading="lazy" className="size-full object-cover transition duration-[1.2s] group-hover:scale-[1.08]" />
                <span className="absolute inset-x-0 bottom-0 flex translate-y-full items-center justify-between bg-[#1f1a16] px-5 py-3.5 text-[12px] uppercase tracking-[.16em] text-white transition-transform duration-500 group-hover:translate-y-0" style={{ transitionTimingFunction: EASE }}>Enquire on WhatsApp <ArrowUpRight className="size-4" /></span>
              </div>
              <h3 className="mt-5 text-[27px] leading-tight" style={{ fontFamily: SERIF }}>{p.name}</h3>
              <p className="mt-1.5 text-[13.5px] text-black/55">{p.meta}</p>
              <div className="mt-4 flex items-center justify-between border-t border-black/10 pt-4">
                <span className="text-[17px]">{rs(p.price)}</span>
                <span className="text-[11px] uppercase tracking-[.16em] text-black/50 transition group-hover:text-[#b8935a]">Custom engraving</span>
              </div>
            </a>
          </Reveal>
        ))}
      </div>
    </section>
  );
}


/** Shop by occasion: cards that widen on hover (desktop) and stack on mobile. */
function Occasions() {
  const [active, setActive] = useState(0);
  return (
    <section className="mx-auto max-w-[1320px] px-5 pb-24 sm:px-10 md:pb-32">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <h2 className="text-[clamp(36px,4.6vw,64px)] leading-[1.02]" style={{ fontFamily: SERIF }}><Words text="Shop by" className="block" /><Words text="occasion" className="block italic" delay={150} /></h2>
        <Reveal><p className="max-w-[360px] text-[15px] leading-relaxed text-black/60">Tell us the moment and we&apos;ll bring out the right trays. Every price below is the starting price, all-inclusive of making charges.</p></Reveal>
      </div>
      <div className="mt-12 grid gap-4 sm:grid-cols-2 md:flex md:h-[540px]">
        {OCCASIONS.map((o, i) => {
          const on = active === i;
          return (
            <div key={o.name} className="md:h-full md:min-w-0" style={{ flexGrow: on ? 2.6 : 1, flexBasis: 0, transition: `flex-grow .8s ${EASE}` }}><Reveal delay={i * 110} y={60} className="h-full">
              <a href={`${WA}${encodeURIComponent(`Hi Kanak, I'm looking for ${o.name.toLowerCase()} jewellery.`)}`} target="_blank" rel="noreferrer" onMouseEnter={() => setActive(i)} onFocus={() => setActive(i)}
                className="group relative block h-[420px] overflow-hidden text-white md:h-full">
                <img src={px(o.id, 1100)} alt={`${o.name} jewellery`} loading="lazy" className="absolute inset-0 size-full object-cover transition-transform duration-[1.4s]" style={{ transform: on ? "scale(1.04)" : "scale(1.14)", transitionTimingFunction: EASE }} />
                <span className="absolute inset-0 bg-[linear-gradient(0deg,rgba(20,14,10,.85),rgba(20,14,10,.1)_55%)]" />
                <span className="absolute left-5 top-5 text-[12px] tracking-[.2em] text-white/70">0{i + 1}</span>
                <span className="absolute right-5 top-5 grid size-10 place-items-center rounded-full border border-white/40 transition duration-500 group-hover:rotate-45 group-hover:border-[#d9bd8c] group-hover:bg-[#b8935a]"><ArrowUpRight className="size-4" /></span>
                <span className="absolute inset-x-5 bottom-6 block">
                  <span className="block text-[38px] leading-none md:text-[44px]" style={{ fontFamily: SERIF }}>{o.name}</span>
                  <span className={`mt-3 block max-w-[380px] text-[14px] leading-relaxed text-white/80 transition-all duration-700 ${on ? "md:max-h-24 md:opacity-100" : "md:max-h-0 md:opacity-0"} overflow-hidden`}>{o.text}</span>
                  <span className="mt-4 flex items-center gap-3 text-[12px] uppercase tracking-[.18em] text-[#e8d2a6]"><span className="h-px w-8 bg-current transition-all duration-700 group-hover:w-14" />From {rs(o.from)}</span>
                </span>
              </a>
            </Reveal></div>
          );
        })}
      </div>
    </section>
  );
}

/** Trust strip with gold icons that turn on hover. */
function Promises() {
  return (
    <section className="border-y border-black/10" style={{ background: SAND }}>
      <div className="mx-auto grid max-w-[1320px] sm:grid-cols-2 lg:grid-cols-4">
        {PROMISES.map(({ icon: Icon, title, text }, i) => (
          <Reveal key={title} delay={i * 100} className="group relative border-black/10 px-6 py-10 transition-colors duration-500 hover:bg-[#fbf8f3] sm:px-8 lg:border-r lg:last:border-r-0 [&:nth-child(odd)]:sm:border-r">
            <span className="grid size-14 place-items-center rounded-full border border-[#b8935a]/50 text-[#b8935a] transition-all duration-700 group-hover:rotate-[360deg] group-hover:bg-[#b8935a] group-hover:text-white" style={{ transitionTimingFunction: EASE }}><Icon className="size-6" strokeWidth={1.3} /></span>
            <h3 className="mt-6 text-[26px] leading-tight" style={{ fontFamily: SERIF }}>{title}</h3>
            <p className="mt-2 text-[14px] leading-relaxed text-black/60">{text}</p>
            <span className="absolute inset-x-0 bottom-0 h-[2px] origin-left scale-x-0 bg-[#b8935a] transition-transform duration-700 group-hover:scale-x-100" style={{ transitionTimingFunction: EASE }} />
          </Reveal>
        ))}
      </div>
    </section>
  );
}

/** A reel card: plays on hover where there is a mouse, and while on screen on touch phones. */
function Reel({ v, t, i }: { v: string; t: string; i: number }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  useEffect(() => {
    const el = ref.current; if (!el || window.matchMedia("(hover: hover)").matches) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { el.play().catch(() => {}); setPlaying(true); } else { el.pause(); setPlaying(false); } }, { threshold: 0.6 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  const play = () => { ref.current?.play().catch(() => {}); setPlaying(true); };
  const stop = () => { ref.current?.pause(); setPlaying(false); };
  return (
    <Reveal delay={i * 90} y={70} className={`w-[64vw] shrink-0 snap-center sm:w-[260px] ${i % 2 ? "md:mt-14" : ""}`}>
      <div onMouseEnter={play} onMouseLeave={stop} className="group relative aspect-[9/16] overflow-hidden bg-[#2a1f18] shadow-[0_30px_60px_-30px_rgba(31,26,22,.6)] transition-transform duration-700 hover:-translate-y-2" style={{ transitionTimingFunction: EASE }}>
        <video ref={ref} src={`${clip(v)}#t=0.6`} muted loop playsInline preload="metadata" className="size-full object-cover transition-transform duration-[1.2s] group-hover:scale-105" />
        <span className="absolute inset-0 bg-[linear-gradient(0deg,rgba(20,14,10,.8),transparent_45%)]" />
        <span className={`absolute left-1/2 top-1/2 grid size-14 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border border-white/60 bg-white/15 text-white backdrop-blur transition-all duration-500 ${playing ? "scale-75 opacity-0" : ""}`}><Play className="ml-0.5 size-5 fill-current" /></span>
        <span className="absolute left-4 top-4 rounded-full bg-black/40 px-2.5 py-1 text-[10px] uppercase tracking-[.14em] text-white/85 backdrop-blur">AI reel</span>
        <p className="absolute inset-x-4 bottom-4 text-[19px] leading-snug text-white" style={{ fontFamily: SERIF }}>{t}</p>
      </div>
    </Reveal>
  );
}

function Reels() {
  return (
    <section className="overflow-hidden py-24 md:py-32">
      <div className="mx-auto flex max-w-[1320px] flex-wrap items-end justify-between gap-6 px-5 sm:px-10">
        <h2 className="text-[clamp(36px,4.6vw,64px)] leading-[1.02]" style={{ fontFamily: SERIF }}><Words text="Seen on" className="block" /><Words text="@kanakjewels" className="block italic" delay={150} /></h2>
        <Reveal><a href="#visit" className="group inline-flex items-center gap-2 text-[12.5px] uppercase tracking-[.16em]"><span className="relative after:absolute after:-bottom-1 after:left-0 after:h-px after:w-full after:bg-current after:transition-transform after:duration-500 group-hover:after:scale-x-0">Follow for new drops</span><ArrowUpRight className="size-4 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5" /></a></Reveal>
      </div>
      <div className="mt-12 flex snap-x snap-mandatory gap-5 overflow-x-auto px-5 pb-16 [scrollbar-width:none] sm:px-10 md:justify-center">
        {REELS.map((r, i) => <Reel key={r.v} {...r} i={i} />)}
      </div>
    </section>
  );
}

/** Today's gold rate (sample numbers) next to a booking form that opens WhatsApp. */
function Book() {
  const [days, setDays] = useState<{ key: string; d: string; n: string }[]>([]);
  const [day, setDay] = useState(0);
  const [slot, setSlot] = useState("11:00 am");
  const [why, setWhy] = useState("Bridal");
  const [name, setName] = useState("");
  const [today, setToday] = useState("");
  useEffect(() => {
    // dates only exist in the browser, so fill them in after the first paint
    const t = setTimeout(() => {
    const now = new Date();
    setToday(now.toLocaleDateString("en-IN", { day: "numeric", month: "long" }));
    setDays(Array.from({ length: 6 }, (_, k) => { const d = new Date(now); d.setDate(now.getDate() + k + 1); return { key: d.toDateString(), d: d.toLocaleDateString("en-IN", { weekday: "short" }), n: d.toLocaleDateString("en-IN", { day: "numeric", month: "short" }) }; }));
    }, 0);
    return () => clearTimeout(t);
  }, []);
  const picked = days[day];
  const msg = `Hi Kanak, I'd like to book a store visit.\nName: ${name || "-"}\nFor: ${why}\nDay: ${picked ? `${picked.d} ${picked.n}` : "-"}\nTime: ${slot}`;
  const chip = (on: boolean) => `border px-3.5 py-2 text-[13px] transition-all duration-300 ${on ? "border-[#1f1a16] bg-[#1f1a16] text-white" : "border-black/15 hover:-translate-y-0.5 hover:border-[#b8935a] hover:text-[#8a6a3a]"}`;
  return (
    <section className="mx-auto max-w-[1320px] px-5 py-24 sm:px-10 md:py-32">
      <div className="grid gap-6 lg:grid-cols-[1fr_1.35fr]">
        <Reveal y={50} className="relative overflow-hidden p-8 text-[#f3e9da] sm:p-10" style={{ background: BROWN }}>
          <span aria-hidden className="pointer-events-none absolute -right-20 -top-20 size-72 rounded-full bg-[radial-gradient(circle,rgba(217,189,140,.35),transparent_65%)]" style={{ animation: "kj-glow 6s ease-in-out infinite" }} />
          <p className="flex items-center gap-2 text-[12px] uppercase tracking-[.2em] text-[#d9bd8c]"><span className="relative flex size-2"><span className="absolute inset-0 animate-ping rounded-full bg-[#d9bd8c]" /><span className="relative size-2 rounded-full bg-[#d9bd8c]" /></span>Today&apos;s gold rate {today && `· ${today}`}</p>
          <h2 className="mt-5 text-[clamp(32px,3.6vw,48px)] leading-[1.05]" style={{ fontFamily: SERIF }}>Honest pricing, <span className="italic">shown first</span></h2>
          <div className="mt-8 divide-y divide-white/10 border-y border-white/10">
            {RATES.map(([k, v], i) => (
              <div key={k} className="group flex items-center justify-between py-5 transition-all duration-500 hover:pl-3">
                <span className="flex items-center gap-3"><Gem className="size-4 text-[#b8935a] transition group-hover:rotate-12" strokeWidth={1.4} /><span className="text-[15px]">{k} gold</span></span>
                <span className="text-right"><CountUp value={rs(v)} className="block text-[30px] leading-none" style={{ fontFamily: SERIF }} /><span className="text-[11px] text-white/45">per gram{i === 1 ? " · most bought" : ""}</span></span>
              </div>
            ))}
          </div>
          <p className="mt-6 text-[12px] leading-relaxed text-white/45">Sample rates for this demo site. The live site would update these from the market every morning.</p>
        </Reveal>
        <Reveal y={50} delay={120} className="border border-black/10 bg-white p-8 sm:p-10">
          <p className="flex items-center gap-2 text-[12px] uppercase tracking-[.2em] text-[#b8935a]"><CalendarCheck className="size-4" />Book a private viewing</p>
          <h2 className="mt-5 text-[clamp(32px,3.6vw,48px)] leading-[1.05]" style={{ fontFamily: SERIF }}>Your own table, <span className="italic">your own time</span></h2>
          <label className="mt-8 block text-[12px] uppercase tracking-[.16em] text-black/50">Your name
            <input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Priya Sharma" className="mt-2 block w-full border-b border-black/15 bg-transparent py-2.5 text-[16px] normal-case tracking-normal text-[#1f1a16] outline-none transition focus:border-[#b8935a]" />
          </label>
          <p className="mt-7 text-[12px] uppercase tracking-[.16em] text-black/50">Looking for</p>
          <div className="mt-3 flex flex-wrap gap-2">{["Bridal", "Festive", "Everyday", "Gifting", "Old gold exchange"].map((w) => <button key={w} type="button" onClick={() => setWhy(w)} className={chip(why === w)}>{w}</button>)}</div>
          <p className="mt-7 text-[12px] uppercase tracking-[.16em] text-black/50">Day</p>
          <div className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-6">{days.map((d, i) => <button key={d.key} type="button" onClick={() => setDay(i)} className={`${chip(day === i)} flex flex-col items-center leading-tight`}><span className="text-[11px] opacity-70">{d.d}</span><span>{d.n}</span></button>)}</div>
          <p className="mt-7 text-[12px] uppercase tracking-[.16em] text-black/50">Time</p>
          <div className="mt-3 flex flex-wrap gap-2">{["11:00 am", "1:00 pm", "4:00 pm", "6:30 pm"].map((t) => <button key={t} type="button" onClick={() => setSlot(t)} className={chip(slot === t)}>{t}</button>)}</div>
          <a href={`${WA}${encodeURIComponent(msg)}`} target="_blank" rel="noreferrer" className="group relative mt-9 flex items-center justify-center gap-2 overflow-hidden bg-[#1f1a16] px-6 py-4 text-[12.5px] uppercase tracking-[.16em] text-white">
            <span className="absolute inset-0 -translate-x-full bg-[#b8935a] transition-transform duration-700 group-hover:translate-x-0" style={{ transitionTimingFunction: EASE }} />
            <span className="relative">Confirm on WhatsApp</span><ArrowRight className="relative size-4 transition group-hover:translate-x-1" />
          </a>
        </Reveal>
      </div>
    </section>
  );
}

/** A soft gold ring that trails the mouse and grows over links (mouse devices only). */
function Cursor() {
  const dot = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const el = dot.current; if (!el) return;
    let x = -100, y = -100, tx = -100, ty = -100, big = false, raf = 0;
    const move = (e: MouseEvent) => { tx = e.clientX; ty = e.clientY; big = !!(e.target as HTMLElement).closest("a,button,input"); };
    const step = () => {
      x += (tx - x) * 0.18; y += (ty - y) * 0.18;
      el.style.transform = `translate(${x}px,${y}px) translate(-50%,-50%) scale(${big ? 1.9 : 1})`;
      raf = requestAnimationFrame(step);
    };
    el.style.opacity = "1";
    window.addEventListener("mousemove", move, { passive: true });
    raf = requestAnimationFrame(step);
    return () => { window.removeEventListener("mousemove", move); cancelAnimationFrame(raf); };
  }, []);
  return <div ref={dot} aria-hidden className="pointer-events-none fixed left-0 top-0 z-[80] size-9 rounded-full border border-[#b8935a] opacity-0" style={{ background: "rgba(184,147,90,.12)", transition: "transform .12s linear, opacity .4s" }} />;
}

function Reviews() {
  return (
    <section className="py-24" style={{ background: SAND }}>
      <h2 className="mx-auto max-w-[820px] px-5 text-center text-[clamp(34px,4.2vw,58px)] leading-[1.05]" style={{ fontFamily: SERIF }}><Words text="Loved by those who cherish" className="block" /><Words text="timeless beauty" className="block italic" delay={200} /></h2>
      <Marquee seconds={55} className="mt-14">
        {REVIEWS.map((r) => (
          <figure key={r.who} className="mr-6 w-[min(420px,80vw)] shrink-0 bg-[#fbf8f3] p-8">
            <div className="flex gap-1 text-[#b8935a]">{Array.from({ length: 5 }).map((_, k) => <Star key={k} className="size-3.5 fill-current" />)}</div>
            <blockquote className="mt-5 text-[22px] leading-snug" style={{ fontFamily: SERIF }}>“{r.q}”</blockquote>
            <figcaption className="mt-6 text-[12px] uppercase tracking-[.16em] text-black/50">{r.who}</figcaption>
          </figure>
        ))}
      </Marquee>
    </section>
  );
}

function Subscribe() {
  const [sent, setSent] = useState(false);
  const [ref, p] = useProgress<HTMLElement>();
  const submit = (e: FormEvent) => { e.preventDefault(); setSent(true); };
  return (
    <section id="visit" ref={ref} className="relative overflow-hidden px-5 py-28 text-white sm:px-10">
      <img src={px("8886971", 1800)} alt="" className="absolute inset-0 size-full object-cover" style={{ transform: `translateY(${(p - 0.5) * -90}px) scale(1.2)` }} />
      <div className="absolute inset-0 bg-[#1f1a16]/70" />
      <div className="relative mx-auto max-w-[760px] text-center">
        <h2 className="text-[clamp(38px,5vw,72px)] leading-[1.02]" style={{ fontFamily: SERIF }}><Words text="Find the piece that" className="block" /><Words text="tells your story" className="block italic" delay={200} /></h2>
        <Reveal delay={200}><p className="mx-auto mt-5 max-w-[520px] text-[15px] text-white/75">Get first look at new collections, gold rate alerts and private viewing days at our Jaipur store.</p></Reveal>
        <Reveal delay={300}>
          <form onSubmit={submit} className="mx-auto mt-9 flex max-w-[480px] border border-white/60">
            <input required type="email" placeholder="Your email" aria-label="Your email" className="min-w-0 flex-1 bg-transparent px-5 py-4 text-[14px] text-white outline-none placeholder:text-white/50" />
            <button className="bg-white px-6 text-[12px] uppercase tracking-[.16em] text-[#1f1a16] transition hover:bg-[#b8935a] hover:text-white">{sent ? "Thank you" : "Subscribe"}</button>
          </form>
        </Reveal>
      </div>
    </section>
  );
}

function Footer({ site }: { site: WorkSite }) {
  const [ref, on] = useInView<HTMLDivElement>(0.2);
  return (
    <footer className="overflow-hidden px-5 pt-20 text-[#f3e9da] sm:px-10" style={{ background: BROWN }}>
      <div className="mx-auto grid max-w-[1320px] gap-12 pb-14 md:grid-cols-[1.3fr_1fr_1fr_1.2fr]">
        <div><Logo className="text-[26px]" /><p className="mt-5 max-w-[300px] text-[14px] leading-relaxed text-white/55">Handcrafted gold, kundan and diamond jewellery from Jaipur, made to be worn and passed on.</p></div>
        <div><p className="text-[12px] uppercase tracking-[.2em] text-[#b8935a]">Explore</p><ul className="mt-5 space-y-2.5 text-[14px] text-white/70">{["Collections", "Services", "New arrivals", "Visit us"].map((l) => <li key={l}><a href="#top" className="transition hover:text-white">{l}</a></li>)}</ul></div>
        <div><p className="text-[12px] uppercase tracking-[.2em] text-[#b8935a]">Hours</p><p className="mt-5 text-[14px] leading-relaxed text-white/70">{site.contact.hours}<br />Sunday by appointment</p></div>
        <div className="space-y-3 text-[14px] text-white/70">
          <p className="text-[12px] uppercase tracking-[.2em] text-[#b8935a]">Visit</p>
          <p className="mt-5 flex gap-2.5"><MapPin className="mt-0.5 size-4 shrink-0 text-[#b8935a]" />{site.contact.address}</p>
          <p className="flex gap-2.5"><Phone className="mt-0.5 size-4 shrink-0 text-[#b8935a]" /><a href="tel:+917036282178" className="hover:text-white">{site.contact.phone}</a></p>
        </div>
      </div>
      <div ref={ref} className="mx-auto max-w-[1320px] overflow-hidden border-t border-white/10">
        <p className="select-none text-center text-[clamp(80px,22vw,330px)] leading-[.8] tracking-[.06em] text-transparent" style={{ fontFamily: SERIF, WebkitTextStroke: "1px rgba(217,189,140,.45)", transform: on ? "none" : "translateY(60%)", transition: `transform 1.6s ${EASE}` }}>KANAK</p>
      </div>
      <p className="mx-auto max-w-[1320px] py-6 text-[12px] text-white/40">© 2026 Kanak Jewels, Jaipur. A sample website made with Vibly.</p>
    </footer>
  );
}

export function JewellerySite({ site }: { site: WorkSite }) {
  return (
    <div className="min-h-screen overflow-x-clip" style={{ background: IVORY, color: INK, fontFamily: BODY }}>
      <style>{`@keyframes kj-rise{from{transform:translateY(110%)}to{transform:none}}@keyframes kj-line{from{transform:scaleX(0)}to{transform:scaleX(1)}}@keyframes kj-glow{0%,100%{transform:scale(1);opacity:.7}50%{transform:scale(1.25);opacity:1}}@keyframes kj-sheen{from{background-position:120% 0}to{background-position:-120% 0}}.kj-shine>span>span{background:linear-gradient(100deg,#fff 30%,#f3dca8 45%,#fff 52%,#fff);background-size:250% 100%;-webkit-background-clip:text;background-clip:text;color:transparent;animation:kj-sheen 5s 2.4s ease-in-out infinite}`}</style>
      <Cursor />
      <Intro />
      <Nav />
      <Hero />
      <Marquee seconds={38} className="border-b border-black/10 py-5">
        {["22K hallmarked gold", "Kundan & polki", "Bridal trousseau", "Lifetime polishing", "Exchange at today's rate", "Insured delivery across India"].map((t) => <span key={t} className="mx-8 flex items-center gap-8 text-[22px] italic text-black/70" style={{ fontFamily: SERIF }}>{t}<Diamond className="size-3 text-[#b8935a]" /></span>)}
      </Marquee>
      <About />
      <Occasions />
      <Collections />
      <Promises />
      <Services />
      <Scenes />
      <Products />
      <Reels />
      <Book />
      <Reviews />
      <Subscribe />
      <Footer site={site} />
      <SampleBadge site={site} dark />
    </div>
  );
}
