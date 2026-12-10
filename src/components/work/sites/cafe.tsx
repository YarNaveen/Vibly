"use client";
/* eslint-disable @next/next/no-img-element */
/* Koki Coffee & Co. — a playful neighbourhood café in Chennai.
   Chunky hand-drawn type, cocoa + butter palette, sticker labels and tilted cards. */
import { useEffect, useState, type CSSProperties, type FormEvent, type ReactNode } from "react";
import { Darumadrop_One, Familjen_Grotesk, Modak, Unbounded } from "next/font/google";
import { ArrowUpRight, Check, Coffee, Menu, ShoppingBag, X } from "lucide-react";
import Link from "next/link";
import { px, type WorkSite } from "@/content/work";
import { Marquee, SampleBadge, useClock, useInView, useProgress } from "../kit";

const hand = Darumadrop_One({ subsets: ["latin"], weight: "400", display: "swap" });
const blob = Modak({ subsets: ["latin"], weight: "400", display: "swap" });
const uni = Unbounded({ subsets: ["latin"], weight: ["500", "600", "700"], display: "swap" });
const grot = Familjen_Grotesk({ subsets: ["latin"], weight: ["400", "500", "600"], display: "swap" });

const HAND = hand.style.fontFamily;
const BLOB = blob.style.fontFamily;
const UNI = uni.style.fontFamily;
const BODY = grot.style.fontFamily;

const CHOC = "#33241a";
const COCOA = "#5a4030";
const MOCHA = "#8b6c58";
const FOOT = "#6f4f3c";
const BUTTER = "#fff6a3";
const CREAM = "#fdf8e6";
const TAN = "#c8a98c";
const SAGE = "#cfdc8f";
const TOMATO = "#d9472b";
const EASE = "cubic-bezier(.2,.75,.2,1)";
const SPRING = "cubic-bezier(.34,1.45,.5,1)";

/* Photos (Pexels), chosen to match each spot: warm, low-light café scenes on wooden tables. */
const ph = (id: string, w = 1200) => px(id, w);
const IMG = {
  hero: "3775126",
  croissant: "3943179",
  icedPair: "33217892",
  bunCombo: "3670580",
  latteArt: "35667656",
  tiramisu: "27305272",
  flatWhite: "12620633",
  cappuccino: "62428",
  mocha: "5419235",
  matcha: "15029060",
  icedLatte: "40461783",
  butterCroissant: "5018373",
  almondCroissant: "30427445",
  cinnamonBun: "19137635",
  bag1: "29795391",
  bag2: "29795384",
  bag3: "29795381",
  space: "26730484",
  icedHands: "32927777",
  sipping: "4560472",
};

const NAV = [["menu", "#menu"], ["shop", "#shop"], ["roastery", "#roastery"], ["community", "#community"], ["visit", "#visit"]] as const;

/* ---------- small building blocks ---------- */

/** Words fade up out of a soft blur, one after another (the template's signature heading motion). */
function BlurWords({ text, className = "", style, delay = 0, stagger = 45 }: { text: string; className?: string; style?: CSSProperties; delay?: number; stagger?: number }) {
  const [ref, on] = useInView<HTMLSpanElement>(0.2);
  return (
    <span ref={ref} className={className} style={style}>
      {text.split(" ").map((w, i) => (
        <span key={i} className="inline-block" style={{
          opacity: on ? 1 : 0.001, filter: on ? "blur(0)" : "blur(6px)", transform: on ? "none" : "translateY(26px)",
          transition: `opacity .8s ${delay + i * stagger}ms ${EASE}, filter .8s ${delay + i * stagger}ms ${EASE}, transform .8s ${delay + i * stagger}ms ${EASE}`,
        }}>{w}{" "}</span>
      ))}
    </span>
  );
}

/** Plain fade-and-rise on scroll. */
function Rise({ children, className = "", style, delay = 0, y = 40 }: { children: ReactNode; className?: string; style?: CSSProperties; delay?: number; y?: number }) {
  const [ref, on] = useInView<HTMLDivElement>(0.12);
  return (
    <div ref={ref} className={className} style={{ ...style, opacity: on ? 1 : 0, transform: on ? style?.transform ?? "none" : `translateY(${y}px)`, transition: `opacity .9s ${delay}ms ${EASE}, transform .9s ${delay}ms ${EASE}` }}>{children}</div>
  );
}

/** Springs in from small and tilted, settling at its own resting angle. */
function Pop({ children, className = "", style, delay = 0, rot = 0 }: { children: ReactNode; className?: string; style?: CSSProperties; delay?: number; rot?: number }) {
  const [ref, on] = useInView<HTMLDivElement>(0.15);
  return (
    <div ref={ref} className={className} style={{
      ...style, opacity: on ? 1 : 0,
      transform: on ? `rotate(${rot}deg)` : `translateY(30px) scale(.6) rotate(${rot - 6}deg)`,
      transition: `opacity .6s ${delay}ms ${EASE}, transform .9s ${delay}ms ${SPRING}`,
    }}>{children}</div>
  );
}

function Tag({ children, tone = "dark", className = "", rot = 0 }: { children: ReactNode; tone?: "dark" | "butter" | "sage"; className?: string; rot?: number }) {
  const s = tone === "dark" ? { background: CHOC, color: BUTTER } : tone === "sage" ? { background: SAGE, color: CHOC } : { background: BUTTER, color: CHOC };
  return <span className={`inline-block rounded-[6px] px-2.5 py-[5px] text-[11px] font-semibold leading-none ${className}`} style={{ ...s, fontFamily: UNI, transform: rot ? `rotate(${rot}deg)` : undefined }}>{children}</span>;
}

/** Pill button with the little round arrow, as used all over the template. */
function Btn({ children, href, tone = "butter", onClick, type, className = "", full = false }: { children: ReactNode; href?: string; tone?: "butter" | "dark" | "ghost"; onClick?: () => void; type?: "submit"; className?: string; full?: boolean }) {
  const look = tone === "dark"
    ? { background: CHOC, color: BUTTER, borderColor: CHOC, dot: BUTTER, dotInk: CHOC }
    : tone === "ghost"
      ? { background: "transparent", color: CREAM, borderColor: CREAM, dot: BUTTER, dotInk: CHOC }
      : { background: BUTTER, color: CHOC, borderColor: CHOC, dot: CHOC, dotInk: BUTTER };
  const cls = `bb-btn group inline-flex items-center gap-3 rounded-full border-[1.5px] py-[7px] pl-5 pr-[7px] text-[13px] font-semibold tracking-[-.01em] ${full ? "w-full justify-center" : ""} ${className}`;
  const inner = (
    <>
      <span>{children}</span>
      <span className="bb-dot grid size-[26px] place-items-center rounded-full" style={{ background: look.dot, color: look.dotInk }}><ArrowUpRight className="size-3.5" strokeWidth={2.4} /></span>
    </>
  );
  const style = { background: look.background, color: look.color, borderColor: look.borderColor, fontFamily: UNI };
  if (href) return <a href={href} className={cls} style={style} target={href.startsWith("http") ? "_blank" : undefined} rel={href.startsWith("http") ? "noreferrer" : undefined}>{inner}</a>;
  return <button type={type ?? "button"} onClick={onClick} className={cls} style={style}>{inner}</button>;
}

function OpenPill({ open, light = false }: { open: boolean; light?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2 rounded-full px-3 py-[5px] text-[11px] font-semibold" style={{ fontFamily: UNI, background: open ? SAGE : light ? "#f1c9b8" : "#e8b7a4", color: CHOC }}>
      <span className="size-[7px] rounded-full" style={{ background: CHOC, opacity: 0.85 }} />
      {open ? "open now · till 22:00" : "closed · back at 07:00"}
    </span>
  );
}

function useCafeClock() {
  const { now, hm } = useClock();
  const h = now ? Number(hm.slice(0, 2)) : 10;
  return { hm, open: h >= 7 && h < 22 };
}

/* ---------- data ---------- */

const SPECIALS = [
  { img: IMG.croissant, tag: "warm from the oven at 9", title: "new: jam & butter croissant", text: "torn open hot, with salted butter and our mango-chilli jam. only 40 a day." },
  { img: IMG.icedPair, tag: "2 for ₹399", title: "iced latte pact", text: "bring a friend before noon on weekdays. any milk, any syrup, two cold ones." },
  { img: IMG.bunCombo, tag: "best seller combo · ₹299", title: "bun + flat white", text: "the breakfast half of besant nagar walks in for." },
  { img: IMG.latteArt, tag: "every sunday · 10:00", title: "pour-over & latte art club", text: "a relaxed hour behind the bar with our baristas. bring patience, leave with a heart (or a tulip)." },
  { img: IMG.tiramisu, tag: "made fresh at 7am", title: "the last-slice problem", text: "tiramisu soaked in our chikmagalur espresso. most days it's gone by four." },
];

const REGULARS = [
  { n: "flat white", d: "double ristretto, velvet milk.", p: "₹220", img: IMG.flatWhite, rot: -2.5 },
  { n: "koki mocha", d: "dark cocoa, espresso, whipped cream.", p: "₹260", img: IMG.mocha, rot: 1.8 },
  { n: "matcha latte", d: "ceremonial grade, whisked to order.", p: "₹280", img: IMG.matcha, rot: -1.5 },
  { n: "almond croissant", d: "twice-baked, frangipane, toasted almonds.", p: "₹240", img: IMG.almondCroissant, rot: 2.2 },
  { n: "cappuccino", d: "tall foam, a dust of cocoa.", p: "₹210", img: IMG.cappuccino, rot: 1.6 },
  { n: "iced latte", d: "house espresso over ice, any milk.", p: "₹240", img: IMG.icedLatte, rot: -1.8 },
  { n: "butter croissant", d: "72-hour dough, shatters properly.", p: "₹180", img: IMG.butterCroissant, rot: 2 },
  { n: "cinnamon bun", d: "cardamom dough, brown sugar glaze.", p: "₹190", img: IMG.cinnamonBun, rot: -2.2 },
];

const DRINKS: [string, string][] = [
  ["filter kaapi", "₹120"], ["espresso", "₹150"], ["cortado", "₹200"], ["cappuccino", "₹210"], ["flat white", "₹220"], ["latte", "₹230"],
  ["koki mocha", "₹260"], ["pour-over of the day", "₹280"], ["iced latte", "₹240"], ["cold brew", "₹250"], ["matcha latte", "₹280"], ["masala chai", "₹140"], ["hot chocolate", "₹240"],
];
const FOOD: [string, string][] = [
  ["butter croissant", "₹180"], ["almond croissant", "₹240"], ["pain au chocolat", "₹220"], ["cinnamon bun", "₹190"], ["banana bread slice", "₹160"], ["avocado toast", "₹380"],
  ["akuri on sourdough", "₹340"], ["granola bowl", "₹320"], ["pancake stack", "₹360"], ["carrot cake", "₹220"], ["tiramisu", "₹290"], ["basque cheesecake", "₹310"], ["choc chip cookie", "₹120"],
];

const BEANS = [
  { n: "besant blend", d: "the one in your flat white. cocoa, jaggery, hazelnut.", p: "₹650", w: "250 g", img: IMG.bag1 },
  { n: "baba budan estate", d: "bright, juicy, a little bit showy.", p: "₹780", w: "250 g", img: IMG.bag2 },
  { n: "monsoon malabar", d: "low acid, big body, smells like rain.", p: "₹720", w: "250 g", img: IMG.bag3 },
];

const STEPS = [
  { k: "01 · source", tone: "butter" as const, h: "we buy straight from three family farms in chikmagalur.", t: "we visit every harvest and pay well above the market rate." },
  { k: "02 · roast", tone: "sage" as const, h: "we roast small batches and taste every single one.", t: "the roaster upstairs fires up every monday and thursday." },
  { k: "03 · brew", tone: "butter" as const, h: "we dial in for sweetness, body and balance.", t: "every shot is weighed. every pour-over is timed." },
  { k: "04 · pour", tone: "sage" as const, h: "then it's all yours, exactly how you like it.", t: "oat, extra shot, less sugar, kaapi-style. no judgement." },
];

const INSTA = ["9500259", "16541078", "8376471", "36765306", "40408093"];

const REVIEWS = [
  { who: "ananya", av: "3785425", t: "came in for one flat white and stayed till lunch. the almond croissant has ruined all other croissants for me." },
  { who: "karthik", av: "15654482", t: "the cold brew got me through a monday deadline. they remembered my order on my second visit." },
  { who: "meera", av: "3768906", t: "the tiramisu actually tastes of coffee and isn't too sweet. dessert at 11am feels very correct here." },
  { who: "rohan", av: "12797191", t: "best filter kaapi on this side of adyar, and i will argue about it. great playlist too." },
  { who: "divya", av: "16975244", t: "perfect for a quiet solo morning that somehow becomes two coffees and a bun. nobody rushes you." },
  { who: "arjun", av: "3775126", t: "did the latte art club with my sister. made one heart, nine blobs, zero regrets." },
];

const CREW = [
  { img: "7175965", name: "vikram", role: "head roaster", line: "can tell a roast day by the smell on the stairs." },
  { img: "6684767", name: "leena", role: "pastry", line: "knows what's coming out of the oven before the timer does." },
  { img: "29647355", name: "farhan", role: "head barista", line: "the reason your latte looks that good." },
  { img: "6205635", name: "nila", role: "front of house", line: "remembers your order before you've sat down." },
  { img: "31967785", name: "joel", role: "bar & brunch", line: "will talk you into trying the pour-over." },
  { img: "20344562", name: "sameer", role: "weekend bar", line: "makes the sunday rush feel like a party." },
];

const BOARD = [
  { title: "events", items: [["mango bun week", "jun 9–15"], ["cupping at the roastery", "every sat"], ["latte art club", "every sun"]] },
  { title: "recipes", items: [["filter kaapi at home", "5 min read"], ["our brown butter cookie", "bake"], ["the perfect iced latte", "3 min read"]] },
  { title: "journal", items: [["why we roast on mondays", "story"], ["a morning at the farm", "photo diary"], ["meet our new barista", "people"]] },
];

const TICKER = ["filter kaapi", "cinnamon bun", "iced latte", "jam croissant", "cortado", "brown butter cookie", "almond croissant", "koki mocha", "matcha latte", "tiramisu"];

/* ---------- sections ---------- */

function Nav({ bag }: { bag: number }) {
  const [open, setOpen] = useState(false);
  return (
    <header className="fixed inset-x-2.5 top-2.5 z-50 md:inset-x-5 md:top-3.5">
      <div className="flex items-center justify-between rounded-[16px] py-2 pl-4 pr-2 md:pl-6" style={{ background: CHOC }}>
        <a href="#top" className="bb-logo whitespace-nowrap text-[21px] leading-none md:text-[28px]" style={{ fontFamily: BLOB, color: BUTTER }} aria-label="Koki Coffee & Co. home">Koki Coffee &amp; Co.</a>
        <nav className="hidden items-center gap-8 lg:flex">
          {NAV.map(([l, h]) => <a key={l} href={h} className="bb-link text-[13px] font-semibold" style={{ fontFamily: UNI, color: CREAM }}>{l}</a>)}
        </nav>
        <div className="flex items-center gap-2">
          <a href="#regulars" aria-label="Your bag" className="relative grid size-[42px] place-items-center rounded-[10px] transition-transform hover:-rotate-6" style={{ background: BUTTER, color: CHOC }}>
            <ShoppingBag className="size-[18px]" />
            {bag > 0 && <span className="absolute -right-1.5 -top-1.5 grid size-5 place-items-center rounded-full text-[10px] font-bold" style={{ background: TOMATO, color: CREAM, fontFamily: UNI }}>{bag}</span>}
          </a>
          <span className="hidden sm:inline-flex"><Btn href="#visit">book a table</Btn></span>
          <button type="button" onClick={() => setOpen((o) => !o)} aria-label="Open menu" className="grid size-[42px] place-items-center rounded-[10px] lg:hidden" style={{ background: COCOA, color: BUTTER }}>
            {open ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </div>
      <div className="overflow-hidden rounded-[16px] lg:hidden" style={{ background: CHOC, maxHeight: open ? 420 : 0, marginTop: open ? 8 : 0, transition: `max-height .5s ${EASE}, margin .3s` }}>
        <div className="flex flex-col gap-1 p-5">
          {NAV.map(([l, h]) => <a key={l} href={h} onClick={() => setOpen(false)} className="py-1.5 text-[34px] leading-tight" style={{ fontFamily: HAND, color: BUTTER }}>{l}</a>)}
          <div className="pt-3 sm:hidden"><Btn href="#visit">book a table</Btn></div>
        </div>
      </div>
    </header>
  );
}

function Hero() {
  const { hm, open } = useCafeClock();
  return (
    <section id="top" className="relative h-[86svh] min-h-[620px] overflow-hidden" style={{ background: CHOC }}>
      <img src={ph(IMG.hero, 2200)} alt="A guest biting into a croissant by the window at Koki Coffee & Co." className="bb-zoom absolute inset-0 size-full object-cover object-[50%_45%]" style={{ filter: "brightness(.74) contrast(1.08) saturate(.95) sepia(.22)" }} />
      <div className="absolute inset-0" style={{ background: "linear-gradient(180deg, rgba(51,36,26,.45) 0%, rgba(51,36,26,0) 22%, rgba(51,36,26,0) 45%, rgba(51,36,26,.78) 80%, #33241a 100%)" }} />
      <div className="absolute inset-x-0 bottom-0 flex flex-col gap-8 px-5 pb-8 md:flex-row md:items-end md:justify-between md:px-10 md:pb-12">
        <p className="max-w-[640px] text-[clamp(23px,2.35vw,34px)] leading-[1.16]" style={{ fontFamily: HAND, color: CREAM }}>
          <BlurWords text="a neighbourhood coffee house for strong kaapi, warm bakes and lazy long chats. walk in sleepy, walk out with a pastry and a new favourite seat." stagger={28} delay={250} />
        </p>
        <div className="flex items-end gap-5">
          <div className="bb-in grid size-[118px] shrink-0 place-items-center rounded-full border-[1.5px] text-center text-[21px] leading-[1.02] md:size-[132px] md:text-[23px]" style={{ background: BUTTER, color: CHOC, borderColor: CHOC, fontFamily: HAND, animationDelay: ".9s", ["--r" as string]: "-8deg" }}>
            fresh<br />bakes<br />from 7:00
          </div>
          <div className="bb-up flex flex-col items-start gap-2.5" style={{ animationDelay: "1.1s" }}>
            <span className="text-[11px] font-semibold" style={{ fontFamily: UNI, color: CREAM }}>chennai · {hm}</span>
            <OpenPill open={open} />
            <Btn href="#menu">see the menu</Btn>
            <Btn href="#visit" tone="ghost">book a table</Btn>
          </div>
        </div>
      </div>
    </section>
  );
}

function Wordmark() {
  const [ref, on] = useInView<HTMLDivElement>(0.25);
  return (
    <section aria-hidden className="overflow-hidden px-3 pb-[2vw] md:px-6" style={{ background: CHOC }}>
      <div ref={ref} className="flex justify-center whitespace-nowrap text-[9.6vw] leading-[1.15]" style={{ fontFamily: BLOB, color: BUTTER }}>
        {"Koki Coffee & Co.".split("").map((c, i) => (
          <span key={i} className="inline-block" style={{ transform: on ? "none" : "translateY(70%) scale(.8)", opacity: on ? 1 : 0, transition: `transform 1s ${i * 60}ms ${SPRING}, opacity .6s ${i * 60}ms` }}>{c === " " ? "\u00a0" : c}</span>
        ))}
      </div>
    </section>
  );
}

function Hello() {
  return (
    <section className="px-4 py-20 md:px-10 md:py-28" style={{ background: MOCHA }}>
      <div className="grid gap-5 md:grid-cols-[1fr_1.1fr]">
        <div className="self-start md:sticky md:top-[104px]">
          <Rise className="rounded-[18px] p-7 md:p-9" style={{ background: CHOC }}>
            <Tag tone="butter">hello, neighbour</Tag>
            <p className="mt-10 text-[clamp(26px,2.5vw,36px)] leading-[1.18]" style={{ fontFamily: HAND, color: TAN }}>
              <BlurWords text="coffee when you need it, food when you're hungry, something sweet because why not, and a sunny corner while the day sorts itself out." stagger={22} />
            </p>
          </Rise>
          <Rise delay={120} className="mt-4 rounded-[18px] border-[1.5px] p-7 md:p-8" style={{ background: BUTTER, borderColor: CHOC }}>
            <p className="text-[18px] leading-[1.3]" style={{ fontFamily: HAND, color: CHOC }}>single-estate beans from chikmagalur, roasted upstairs twice a week. careful sourcing, zero snobbery. coffee nerds will get it. everyone else just gets really good coffee.</p>
            <a href="#roastery" className="bb-under mt-5 inline-flex items-center gap-1 text-[12px] font-semibold" style={{ fontFamily: UNI, color: CHOC }}>meet the roastery <ArrowUpRight className="size-3.5" /></a>
          </Rise>
        </div>
        <div className="grid gap-5">
          {SPECIALS.map((s, i) => (
            <Rise key={s.title} delay={i === 0 ? 150 : 0}>
              <article className="group relative aspect-[1.13] overflow-hidden rounded-[18px] border-[1.5px]" style={{ borderColor: CHOC, background: CHOC }}>
                <img src={ph(s.img, 1100)} alt={s.title.replace("new: ", "")} loading="lazy" className="absolute inset-0 size-full object-cover transition-transform duration-[1.2s] group-hover:scale-[1.05]" style={{ transitionTimingFunction: EASE, filter: "saturate(.95) sepia(.08)" }} />
                <div className="absolute inset-0" style={{ background: "linear-gradient(180deg, rgba(0,0,0,0) 45%, rgba(30,20,12,.82) 100%)" }} />
                <div className="absolute inset-x-0 bottom-0 p-5 md:p-6">
                  <span className="inline-block rounded-full border-[1.5px] px-2.5 py-1 text-[10.5px] font-semibold transition-transform duration-500 group-hover:rotate-0" style={{ fontFamily: UNI, background: BUTTER, color: CHOC, borderColor: CHOC, transform: "rotate(-4deg)" }}>{s.tag}</span>
                  <h3 className="mt-3 text-[clamp(30px,3vw,46px)] leading-[1]" style={{ fontFamily: HAND, color: BUTTER }}>{s.title}</h3>
                  <p className="mt-2 max-w-[400px] text-[14px] leading-[1.45]" style={{ fontFamily: BODY, color: CREAM }}>{s.text}</p>
                </div>
              </article>
            </Rise>
          ))}
        </div>
      </div>
    </section>
  );
}

function Regulars({ add }: { add: (n: string) => void }) {
  const [added, setAdded] = useState<string | null>(null);
  useEffect(() => { if (!added) return; const t = setTimeout(() => setAdded(null), 1400); return () => clearTimeout(t); }, [added]);
  const offsets = [0, 48, 36, 82];
  return (
    <section id="regulars" className="px-4 pb-28 pt-8 md:px-10 md:pb-36" style={{ background: MOCHA }}>
      <Tag>the usual suspects</Tag>
      <div className="mt-6 flex flex-wrap items-end justify-between gap-6">
        <h2 className="max-w-[720px] text-[clamp(40px,4.4vw,64px)] leading-[1.02]" style={{ fontFamily: HAND, color: CHOC }}>
          <BlurWords text="what the regulars order (you'll be one soon)" />
        </h2>
        <a href="#menu" className="bb-under inline-flex items-center gap-1 text-[12px] font-semibold" style={{ fontFamily: UNI, color: CHOC }}>see the full menu <ArrowUpRight className="size-3.5" /></a>
      </div>
      <div className="mt-12 grid grid-cols-2 gap-x-3 gap-y-5 md:gap-x-5 lg:grid-cols-4">
        {[0, 1, 2, 3].map((col) => (
          <div key={col} className="contents lg:flex lg:flex-col lg:gap-5">
            <div className="hidden lg:block" style={{ height: offsets[col] }} />
            {[REGULARS[col], REGULARS[col + 4]].map((m, j) => (
              <Pop key={m.n} rot={m.rot} delay={col * 90 + j * 140}>
                <article className="bb-card rounded-[14px] border-[1.5px] p-2.5 md:p-3" style={{ background: BUTTER, borderColor: CHOC }}>
                  <div className="aspect-[4/3] overflow-hidden rounded-[10px]"><img src={ph(m.img, 700)} alt={m.n} loading="lazy" className="size-full object-cover" /></div>
                  <h3 className="mt-3 px-1 text-[20px] leading-tight md:text-[22px]" style={{ fontFamily: HAND, color: CHOC }}>{m.n}</h3>
                  <p className="mt-1 px-1 text-[12.5px] leading-snug" style={{ fontFamily: BODY, color: COCOA }}>{m.d}</p>
                  <div className="mt-3 flex items-center justify-between px-1 pb-1">
                    <span className="text-[14px] font-bold" style={{ fontFamily: UNI, color: CHOC }}>{m.p}</span>
                    <button type="button" onClick={() => { add(m.n); setAdded(m.n); }} className="rounded-full px-3 py-1.5 text-[10.5px] font-semibold transition-transform hover:scale-105 active:scale-95" style={{ fontFamily: UNI, background: added === m.n ? SAGE : CHOC, color: added === m.n ? CHOC : BUTTER }}>
                      {added === m.n ? <span className="inline-flex items-center gap-1"><Check className="size-3" /> added</span> : "order"}
                    </button>
                  </div>
                </article>
              </Pop>
            ))}
          </div>
        ))}
      </div>
    </section>
  );
}

function PriceList({ title, rows, bg }: { title: string; rows: [string, string][]; bg: string }) {
  return (
    <Rise className="rounded-[22px] px-6 pb-7 pt-8 md:px-7" style={{ background: bg }}>
      <h3 className="text-center text-[44px] leading-none" style={{ fontFamily: HAND, color: CHOC }}>{title}</h3>
      <ul className="mt-6 space-y-[9px]">
        {rows.map(([n, p]) => (
          <li key={n} className="flex items-end gap-2 text-[13px]" style={{ color: CHOC }}>
            <span className="font-semibold" style={{ fontFamily: BODY }}>{n}</span>
            <span className="mb-[4px] flex-1 border-b-[1.5px] border-dotted" style={{ borderColor: CHOC }} />
            <span className="font-bold" style={{ fontFamily: UNI }}>{p}</span>
          </li>
        ))}
      </ul>
    </Rise>
  );
}

function MenuSection() {
  return (
    <section id="menu" className="scroll-mt-20 px-4 py-24 md:px-10 md:py-32" style={{ background: CHOC }}>
      <div className="grid gap-12 md:grid-cols-2 md:gap-10">
        <div className="self-start md:sticky md:top-[110px]">
          <Tag tone="butter">menu</Tag>
          <h2 className="mt-10 text-[clamp(50px,5.8vw,86px)] leading-[1.02]" style={{ fontFamily: HAND, color: TAN }}>
            <BlurWords text="first sips, flaky layers, sticky buns, cold brews, warm cups, second coffees, long chats." stagger={55} />
          </h2>
          <div className="mt-6"><Btn href="#visit">come hungry</Btn></div>
        </div>
        <div className="grid gap-4">
          <PriceList title="drinks" rows={DRINKS} bg={BUTTER} />
          <PriceList title="food" rows={FOOD} bg={CREAM} />
          <p className="px-2 text-[12px]" style={{ fontFamily: BODY, color: TAN }}>oat, almond or soy milk at no extra charge. prices include GST.</p>
        </div>
      </div>
    </section>
  );
}

function BeanCard({ b, i }: { b: (typeof BEANS)[number]; i: number }) {
  const [ref, p] = useProgress<HTMLDivElement>();
  const k = Math.min(1, Math.max(0, (p - 0.08) / 0.32));
  const tilt = (1 - k) * 32;
  return (
    <div ref={ref} style={{ perspective: 1100 }}>
      <article className="bb-card rounded-[18px] border-[1.5px] p-2.5" style={{ background: CREAM, borderColor: CHOC, transform: `rotateX(${tilt}deg) translateY(${(1 - k) * 40}px)`, transformOrigin: "50% 100%", opacity: 0.35 + k * 0.65, transitionDelay: `${i * 40}ms` }}>
        <div className="relative aspect-[1.35] overflow-hidden rounded-[12px]" style={{ background: "#d9a441" }}>
          <img src={ph(b.img, 800)} alt={`${b.n} coffee beans bag`} loading="lazy" className="size-full object-cover" style={{ filter: "sepia(.18) saturate(1.05)" }} />
          <span className="absolute left-2.5 top-2.5"><Tag tone="butter">beans · {b.w}</Tag></span>
        </div>
        <div className="px-2 pb-2 pt-4">
          <h3 className="text-[26px] leading-none" style={{ fontFamily: HAND, color: CHOC }}>{b.n}</h3>
          <p className="mt-2 text-[12.5px]" style={{ fontFamily: BODY, color: COCOA }}>{b.d}</p>
          <div className="mt-5 flex items-center justify-between">
            <span className="text-[15px] font-bold" style={{ fontFamily: UNI, color: CHOC }}>{b.p}</span>
            <a href="#visit" className="rounded-full px-3.5 py-1.5 text-[10.5px] font-semibold transition-transform hover:scale-105" style={{ fontFamily: UNI, background: CHOC, color: BUTTER }}>pick up in store</a>
          </div>
        </div>
      </article>
    </div>
  );
}

function Shop() {
  return (
    <section id="shop" className="scroll-mt-20 overflow-hidden pb-28 pt-20 md:pb-36 md:pt-28" style={{ background: MOCHA }}>
      <div style={{ transform: "rotate(-2deg)" }}>
        <Marquee seconds={38}>
          {[0, 1].map((k) => (
            <span key={k} className="whitespace-nowrap pr-8 text-[clamp(64px,8vw,120px)] leading-[1.1]" style={{ fontFamily: BLOB, color: CHOC }}>
              Koki Coffee &amp; Co. shop · beans · mugs · gift cards · filters ·{" "}
            </span>
          ))}
        </Marquee>
      </div>
      <div className="mx-auto mt-20 grid max-w-[1000px] gap-4 px-4 md:mt-28 md:grid-cols-3 md:px-0">
        {BEANS.map((b, i) => <BeanCard key={b.n} b={b} i={i} />)}
      </div>
      <div className="mt-8 flex justify-center"><Btn href="#visit" tone="dark">ask about beans at the bar</Btn></div>
    </section>
  );
}

function Space() {
  const [ref, p] = useProgress<HTMLDivElement>();
  const k = Math.min(1, Math.max(0, (p - 0.12) / 0.38));
  const stickers = [
    { t: "40 seats", bg: BUTTER, c: "left-[6%] top-[8%]", r: -6 },
    { t: "dogs welcome", bg: SAGE, c: "right-[6%] top-[15%]", r: 4 },
    { t: "wi-fi, obviously", bg: CREAM, c: "left-[9%] bottom-[10%]", r: -4 },
    { t: "roaster upstairs", bg: TOMATO, c: "right-[9%] bottom-[16%]", r: 5, light: true },
  ];
  return (
    <section className="px-3 pb-20 pt-10 md:px-6 md:pb-28" style={{ background: MOCHA }}>
      <div className="flex flex-col items-center text-center">
        <Tag>the space</Tag>
        <h2 className="mt-6 text-[clamp(40px,4.4vw,64px)] leading-[1.02]" style={{ fontFamily: HAND, color: CHOC }}><BlurWords text="grab a chair. stay a while." /></h2>
        <Rise><p className="mx-auto mt-4 max-w-[520px] text-[16px] leading-[1.5]" style={{ fontFamily: BODY, color: CHOC }}>big windows onto 2nd avenue, a long table for laptops on weekdays, a water bowl by the door and a roaster humming away upstairs.</p></Rise>
      </div>
      <div ref={ref} className="mt-14 flex justify-center">
        <div className="relative aspect-[16/10] overflow-hidden rounded-[22px] md:aspect-[16/9]" style={{ width: `${54 + k * 46}%`, minWidth: "min(100%, 520px)", transition: "width .15s linear" }}>
          <img src={ph(IMG.space, 2000)} alt="Inside Koki Coffee & Co., tables by the big front window" loading="lazy" className="absolute inset-0 size-full object-cover" style={{ transform: `scale(${1.25 - k * 0.25})`, filter: "sepia(.12)" }} />
          {stickers.map((s, i) => (
            <span key={s.t} className={`absolute ${s.c} rounded-[12px] border-[1.5px] px-3 py-1.5 text-[clamp(16px,2vw,30px)] leading-none md:px-5 md:py-2.5`} style={{
              fontFamily: HAND, background: s.bg, color: s.light ? CREAM : CHOC, borderColor: CHOC, boxShadow: `4px 4px 0 ${CHOC}`,
              opacity: k > 0.35 + i * 0.1 ? 1 : 0, transform: k > 0.35 + i * 0.1 ? `rotate(${s.r}deg) scale(1)` : `rotate(${s.r - 10}deg) scale(.5)`,
              transition: `opacity .4s, transform .7s ${SPRING}`,
            }}>{s.t}</span>
          ))}
        </div>
      </div>
    </section>
  );
}

function Roastery() {
  const drop = [0, 130, 40, 190];
  return (
    <section id="roastery" className="scroll-mt-20 px-4 pb-28 pt-16 md:px-10 md:pb-36" style={{ background: MOCHA }}>
      <Tag>bean to cup</Tag>
      <h2 className="mt-6 max-w-[900px] text-[clamp(40px,4.4vw,64px)] leading-[1.05]" style={{ fontFamily: HAND, color: CHOC }}>
        <BlurWords text="from a hillside in chikmagalur to your cup in besant nagar, in four small steps." />
      </h2>
      <div className="mt-16 grid gap-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-12">
        {STEPS.map((s, i) => (
          <Rise key={s.k} delay={i * 120} className="lg:[margin-top:var(--d)]" style={{ ["--d" as string]: `${drop[i]}px` }}>
            <Tag tone={s.tone}>{s.k}</Tag>
            <h3 className="mt-5 text-[clamp(24px,2.1vw,31px)] leading-[1.15]" style={{ fontFamily: HAND, color: CHOC }}>{s.h}</h3>
            <p className="mt-3 text-[13.5px] leading-[1.5]" style={{ fontFamily: BODY, color: CREAM }}>{s.t}</p>
          </Rise>
        ))}
      </div>
    </section>
  );
}

function YourWay() {
  const [ref, p] = useProgress<HTMLDivElement>();
  const chips = [
    { t: "oat milk", bg: BUTTER, c: "left-[7%] top-[46%]", r: -6, d: 0 },
    { t: "extra shot", bg: CREAM, c: "right-[8%] top-[40%]", r: 5, d: 0.6 },
    { t: "less sugar", bg: TOMATO, c: "right-[16%] bottom-[16%]", r: 4, d: 1.2, light: true },
    { t: "kaapi-style", bg: SAGE, c: "left-[14%] bottom-[12%]", r: -3, d: 1.8 },
    { t: "no ice", bg: BUTTER, c: "left-[44%] bottom-[6%]", r: 6, d: 2.4 },
  ];
  return (
    <section ref={ref} className="relative min-h-[92svh] overflow-hidden" style={{ background: CHOC }}>
      <img src={ph(IMG.icedHands, 2000)} alt="Iced coffees lined up on a café table" loading="lazy" className="absolute inset-0 size-full object-cover" style={{ transform: `translateY(${(p - 0.5) * -60}px) scale(1.1)`, filter: "brightness(.72) sepia(.12)" }} />
      <div className="relative z-10 flex flex-col items-center px-5 pt-[14svh] text-center">
        <Tag tone="butter">your order, your way</Tag>
        <h2 className="mt-7 max-w-[960px] text-[clamp(44px,5.8vw,88px)] leading-[1.02]" style={{ fontFamily: HAND, color: CREAM, textShadow: "0 4px 30px rgba(0,0,0,.35)" }}>
          <BlurWords text="oat? double shot? no sugar? we don't judge." stagger={70} />
        </h2>
      </div>
      {chips.map((c) => (
        <span key={c.t} className={`bb-bob absolute ${c.c} z-10 rounded-[14px] border-[1.5px] px-4 py-2 text-[clamp(18px,2.2vw,32px)] leading-none md:px-6 md:py-3`} style={{
          fontFamily: HAND, background: c.bg, color: c.light ? CREAM : CHOC, borderColor: CHOC, boxShadow: `4px 4px 0 ${CHOC}`,
          ["--r" as string]: `${c.r}deg`, animationDelay: `${c.d}s`,
        }}>{c.t}</span>
      ))}
    </section>
  );
}

function Insta() {
  const rot = [-13, -6, 0, 6, 13];
  const lift = [34, 12, 0, 12, 34];
  return (
    <section className="overflow-hidden px-4 py-24 md:py-32" style={{ background: MOCHA }}>
      <div className="flex justify-center">
        {INSTA.map((id, i) => (
          <Pop key={id} rot={rot[i]} delay={Math.abs(i - 2) * 120} className={`relative -mx-[3.5vw] shrink-0 md:-mx-[1.6vw] ${i === 0 || i === 4 ? "hidden sm:block" : ""}`} style={{ zIndex: i === 2 ? 5 : 4 - Math.abs(i - 2), marginTop: lift[i] }}>
            <a href="https://instagram.com" target="_blank" rel="noreferrer" className="bb-fan block aspect-[3/4] w-[42vw] overflow-hidden rounded-[18px] border-[3px] sm:w-[26vw] md:w-[21vw] lg:w-[300px]" style={{ borderColor: CREAM, boxShadow: "0 24px 50px -20px rgba(30,18,10,.55)" }}>
              <img src={ph(id, 700)} alt="A moment at Koki Coffee & Co." loading="lazy" className="size-full object-cover" />
              {i === 2 && (
                <span className="absolute inset-0 flex flex-col items-center justify-between bg-[linear-gradient(180deg,rgba(30,18,10,.55),transparent_40%,transparent_70%,rgba(30,18,10,.45))] px-4 py-6 text-center">
                  <span className="text-[clamp(22px,2.3vw,32px)] leading-[1.05]" style={{ fontFamily: HAND, color: CREAM }}>follow us on instagram</span>
                  <span className="rounded-full px-3 py-1.5 text-[11px] font-semibold" style={{ fontFamily: UNI, background: BUTTER, color: CHOC }}>@kokicoffee.chennai</span>
                </span>
              )}
            </a>
          </Pop>
        ))}
      </div>
      <div className="mt-12 flex justify-center"><Btn href="https://instagram.com" tone="dark">say hi on instagram</Btn></div>
    </section>
  );
}

function Reviews() {
  const left = REVIEWS.slice(0, 3);
  const right = REVIEWS.slice(3);
  const Card = ({ r, i, side }: { r: (typeof REVIEWS)[number]; i: number; side: number }) => (
    <Rise delay={i * 140} y={30}>
      <figure className="rounded-[14px] border-[1.5px] p-4 transition-transform duration-500 hover:-translate-y-1 md:p-5" style={{ background: CREAM, borderColor: CHOC, boxShadow: `4px 4px 0 ${CHOC}`, transform: `rotate(${side * (i % 2 ? 0.6 : -0.4)}deg)` }}>
        <figcaption className="flex items-center gap-3">
          <img src={ph(r.av, 120)} alt="" loading="lazy" className="size-8 rounded-full border-[1.5px] object-cover" style={{ borderColor: CHOC }} />
          <span className="text-[12px] font-semibold" style={{ fontFamily: UNI, color: CHOC }}>{r.who}</span>
          <span className="text-[12px]" style={{ fontFamily: UNI, color: COCOA }}>says…</span>
        </figcaption>
        <blockquote className="mt-3 text-[14.5px] leading-[1.55]" style={{ fontFamily: BODY, color: CHOC }}>{r.t}</blockquote>
      </figure>
    </Rise>
  );
  return (
    <section style={{ background: MOCHA }}>
      <h2 className="px-5 pb-10 text-center text-[clamp(40px,4.4vw,64px)] leading-[1.02]" style={{ fontFamily: HAND, color: CHOC }}><BlurWords text="overheard at the counter" /></h2>
      <div className="relative overflow-hidden">
        <img src={ph(IMG.sipping, 2000)} alt="A guest sipping coffee at Koki Coffee & Co." loading="lazy" className="absolute inset-0 size-full object-cover object-[50%_30%]" style={{ filter: "brightness(.85) sepia(.1)" }} />
        <div className="relative grid gap-4 px-4 py-14 md:grid-cols-[minmax(0,360px)_1fr_minmax(0,360px)] md:px-10 md:py-20">
          <div className="grid content-start gap-4">{left.map((r, i) => <Card key={r.who} r={r} i={i} side={-1} />)}</div>
          <div className="hidden md:block" />
          <div className="grid content-start gap-4 md:pt-40">{right.map((r, i) => <Card key={r.who} r={r} i={i} side={1} />)}</div>
        </div>
      </div>
    </section>
  );
}

function Crew() {
  return (
    <section className="overflow-hidden py-24 md:py-32" style={{ background: CHOC }}>
      <div className="flex flex-col items-center px-5 text-center">
        <Tag tone="butter">the crew</Tag>
        <p className="mt-8 max-w-[820px] text-[clamp(26px,2.7vw,40px)] leading-[1.22]" style={{ fontFamily: HAND, color: TAN }}>
          <BlurWords text="we pull shots and bake things, often at the same time. Koki Coffee & Co. is run by people who care about good coffee, good bakes and remembering your order." stagger={22} />
        </p>
      </div>
      <div className="mt-16">
        <Marquee seconds={45}>
          {CREW.map((c) => (
            <article key={c.name} className="group relative mx-2.5 h-[360px] w-[250px] overflow-hidden rounded-[18px] border-[1.5px] md:h-[380px] md:w-[270px]" style={{ borderColor: COCOA }}>
              <img src={ph(c.img, 600)} alt={`${c.name}, ${c.role}`} loading="lazy" className="absolute inset-0 size-full object-cover transition-transform duration-700 group-hover:scale-105" style={{ filter: "sepia(.12)" }} />
              <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(30,18,10,.72),transparent_42%,transparent_75%,rgba(30,18,10,.5))]" />
              <p className="absolute inset-x-4 top-4 text-[21px] leading-[1.12]" style={{ fontFamily: HAND, color: BUTTER }}>{c.line}</p>
              <span className="absolute bottom-4 left-4 rounded-full px-3 py-1.5 text-[11px] font-semibold" style={{ fontFamily: UNI, background: CREAM, color: CHOC }}>{c.name}<span className="ml-2 font-medium opacity-70">{c.role}</span></span>
            </article>
          ))}
        </Marquee>
      </div>
    </section>
  );
}

function Stamps() {
  const [ref, on] = useInView<HTMLDivElement>(0.3);
  return (
    <section className="grid items-center gap-12 px-4 py-24 md:grid-cols-2 md:px-10 md:py-32" style={{ background: MOCHA }}>
      <div>
        <Tag>the stamp card</Tag>
        <h2 className="mt-6 text-[clamp(44px,4.6vw,68px)] leading-[1.04]" style={{ fontFamily: HAND, color: CHOC }}><BlurWords text="nine coffees in, the tenth one's on us." /></h2>
        <Rise><p className="mt-5 max-w-[500px] text-[17px] leading-[1.6]" style={{ fontFamily: BODY, color: CHOC }}>no app, no sign-up. pick up a card at the bar (or we&apos;ll stamp a photo of it on your phone) and every hot or iced drink earns a stamp. gift cards work for beans, bakes and the latte art club too.</p></Rise>
        <div className="mt-7 flex flex-wrap gap-3"><Btn href="#visit" tone="dark">buy a gift card</Btn><Btn href="#visit">visit us</Btn></div>
      </div>
      <div ref={ref} className="relative rounded-[22px] border-2 p-5 md:p-7" style={{ background: CREAM, borderColor: CHOC, boxShadow: `10px 10px 0 ${CHOC}`, transform: on ? "rotate(-2deg)" : "rotate(-8deg) translateY(40px)", opacity: on ? 1 : 0, transition: `transform 1s ${SPRING}, opacity .6s` }}>
        <div className="flex items-start justify-between">
          <div>
            <p className="text-[10.5px] font-semibold uppercase tracking-[.08em]" style={{ fontFamily: UNI, color: COCOA }}>loyalty card · no app needed</p>
            <p className="mt-2 text-[clamp(24px,2.2vw,32px)] leading-none" style={{ fontFamily: HAND, color: CHOC }}>the Koki Coffee &amp; Co. stamp card</p>
          </div>
          <span className="text-[40px] leading-none" style={{ fontFamily: BLOB, color: TOMATO }}>b</span>
        </div>
        <div className="mt-6 grid grid-cols-5 gap-2.5 md:gap-3.5">
          {Array.from({ length: 10 }, (_, i) => (
            <span key={i} className="grid aspect-square place-items-center rounded-full border-[1.5px] border-dashed" style={{ borderColor: CHOC, background: i === 9 ? BUTTER : "transparent" }}>
              {i < 8 && <span className="grid size-[86%] place-items-center rounded-full" style={{ background: CHOC, color: BUTTER, transform: on ? "scale(1) rotate(0)" : "scale(0) rotate(-40deg)", transition: `transform .55s ${400 + i * 130}ms ${SPRING}` }}><Coffee className="size-[42%]" strokeWidth={2.2} /></span>}
              {i === 9 && <span className="text-[clamp(13px,1.3vw,18px)]" style={{ fontFamily: HAND, color: CHOC }}>free!</span>}
            </span>
          ))}
        </div>
        <p className="mt-6 text-[12.5px]" style={{ fontFamily: BODY, color: COCOA }}>ask for a card at the bar, or we&apos;ll stamp a photo of it on your phone. stamps never expire.</p>
      </div>
    </section>
  );
}

function Board() {
  return (
    <section id="community" className="scroll-mt-20 px-4 pb-24 pt-8 md:px-10 md:pb-32" style={{ background: MOCHA }}>
      <Tag>community board</Tag>
      <h2 className="mt-6 max-w-[820px] text-[clamp(44px,4.6vw,68px)] leading-[1.05]" style={{ fontFamily: HAND, color: CHOC }}>
        <BlurWords text="a little corner for what's fresh, fun or just very us lately." />
      </h2>
      <div className="mt-14 grid gap-4 md:grid-cols-3">
        {BOARD.map((b, i) => (
          <Pop key={b.title} rot={0} delay={i * 120}>
            <article className="bb-card flex h-[300px] flex-col justify-between rounded-[22px] border-[1.5px] p-6 md:h-[440px] md:p-7" style={{ background: BUTTER, borderColor: CHOC }}>
              <ul className="space-y-3">
                {b.items.map(([t, m]) => (
                  <li key={t} className="flex items-baseline justify-between gap-3 border-b pb-3 text-[15px]" style={{ fontFamily: BODY, color: CHOC, borderColor: "rgba(51,36,26,.18)" }}>
                    <span className="font-medium">{t}</span>
                    <span className="shrink-0 text-[10.5px] font-semibold" style={{ fontFamily: UNI, color: COCOA }}>{m}</span>
                  </li>
                ))}
              </ul>
              <h3 className="text-[clamp(54px,5vw,72px)] leading-none" style={{ fontFamily: HAND, color: CHOC }}>{b.title}</h3>
            </article>
          </Pop>
        ))}
      </div>
    </section>
  );
}

function Visit({ site }: { site: WorkSite }) {
  const { hm, open } = useCafeClock();
  const [sent, setSent] = useState(false);
  const field = "h-12 w-full rounded-[12px] border-[1.5px] px-4 text-[14px] outline-none transition focus:-translate-y-px focus:shadow-[3px_3px_0_#33241a]";
  const fs = { background: CREAM, borderColor: CHOC, color: CHOC, fontFamily: BODY };
  const label = "mb-1.5 block text-[11px] font-semibold";
  const submit = (e: FormEvent) => { e.preventDefault(); setSent(true); };
  return (
    <section id="visit" className="scroll-mt-20 grid gap-5 px-4 pb-24 pt-8 md:grid-cols-[1fr_.9fr] md:px-10 md:pb-32" style={{ background: MOCHA }}>
      <Rise className="flex flex-col justify-between gap-12 rounded-[22px] p-7 md:p-10" style={{ background: CHOC }}>
        <h2 className="text-[clamp(44px,4.4vw,66px)] leading-[1.06]" style={{ fontFamily: HAND, color: BUTTER }}><BlurWords text="some days need coffee. some need cake. most days need both." /></h2>
        <div>
          <p className="text-[clamp(20px,1.8vw,26px)] leading-tight" style={{ fontFamily: HAND, color: CREAM }}>{site.contact.address}</p>
          <p className="mt-2 text-[14px]" style={{ fontFamily: BODY, color: TAN }}>every day · 7:00 – 22:00 · {site.contact.phone}</p>
          <div className="mt-4 flex flex-wrap items-center gap-3"><span className="text-[11px] font-semibold" style={{ fontFamily: UNI, color: CREAM }}>chennai · {hm}</span><OpenPill open={open} /></div>
          <a href="https://www.google.com/maps/search/?api=1&query=2nd+Avenue+Besant+Nagar+Chennai" target="_blank" rel="noreferrer" className="bb-under mt-5 inline-flex items-center gap-1 text-[13px] font-semibold" style={{ fontFamily: UNI, color: BUTTER }}>open in maps <ArrowUpRight className="size-3.5" /></a>
        </div>
      </Rise>
      <Rise delay={120} className="rounded-[22px] border-[1.5px] p-6 md:p-8" style={{ background: BUTTER, borderColor: CHOC }}>
        <p className="text-[11px] font-semibold" style={{ fontFamily: UNI, color: CHOC }}>plan ahead</p>
        <h3 className="mt-3 text-[clamp(28px,2.4vw,34px)] leading-tight" style={{ fontFamily: HAND, color: CHOC }}>save your favourite window seat.</h3>
        {sent ? (
          <div className="mt-8 rounded-[16px] border-[1.5px] p-6" style={{ background: CREAM, borderColor: CHOC }}>
            <p className="text-[30px] leading-tight" style={{ fontFamily: HAND, color: CHOC }}>done! see you soon.</p>
            <p className="mt-2 text-[14px]" style={{ fontFamily: BODY, color: COCOA }}>we&apos;ll confirm on WhatsApp within the hour. (this is a sample site, so nothing was actually sent.)</p>
            <button type="button" onClick={() => setSent(false)} className="bb-under mt-4 text-[12px] font-semibold" style={{ fontFamily: UNI, color: CHOC }}>book another table</button>
          </div>
        ) : (
          <form onSubmit={submit} className="mt-6 grid grid-cols-2 gap-x-3 gap-y-4" style={{ fontFamily: UNI, color: CHOC }}>
            <label className="col-span-2 sm:col-span-1"><span className={label}>name</span><input required placeholder="your name" className={field} style={fs} /></label>
            <label className="col-span-2 sm:col-span-1"><span className={label}>email</span><input required type="email" placeholder="you@email.com" className={field} style={fs} /></label>
            <label className="col-span-2 sm:col-span-1"><span className={label}>phone (optional)</span><input type="tel" placeholder="+91 98…" className={field} style={fs} /></label>
            <label className="col-span-2 sm:col-span-1"><span className={label}>people</span>
              <select className={field} style={fs} defaultValue="1–2">{["1–2", "3–4", "5–6", "7–8"].map((o) => <option key={o}>{o}</option>)}</select>
            </label>
            <label><span className={label}>date</span><input required type="date" className={field} style={fs} /></label>
            <label><span className={label}>time</span><input required type="time" min="07:00" max="21:30" className={field} style={fs} /></label>
            <label className="col-span-2"><span className={label}>anything else? (optional)</span><textarea rows={3} placeholder="birthdays, high chairs, the window seat…" className={`${field} h-auto py-3`} style={fs} /></label>
            <div className="col-span-2 mt-1"><Btn type="submit" tone="dark" full>get me a table</Btn></div>
          </form>
        )}
      </Rise>
    </section>
  );
}

function Bean({ style }: { style: CSSProperties }) {
  return (
    <svg viewBox="0 0 60 84" className="bb-bean absolute" style={style} aria-hidden>
      <defs>
        <radialGradient id="bbg" cx="35%" cy="30%" r="75%"><stop offset="0" stopColor="#b07a4c" /><stop offset=".6" stopColor="#7d4f2c" /><stop offset="1" stopColor="#4e2f19" /></radialGradient>
      </defs>
      <ellipse cx="30" cy="42" rx="26" ry="38" fill="url(#bbg)" />
      <path d="M30 6 C 20 26, 40 56, 30 78" stroke="#3b2414" strokeWidth="4" fill="none" strokeLinecap="round" />
      <ellipse cx="20" cy="24" rx="6" ry="10" fill="#fff" opacity=".18" />
    </svg>
  );
}

const IconIG = () => <svg viewBox="0 0 24 24" className="size-[18px]" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.5" cy="6.5" r="1" fill="currentColor" /></svg>;
const IconYT = () => <svg viewBox="0 0 24 24" className="size-[18px]" fill="none" stroke="currentColor" strokeWidth="2"><rect x="2.5" y="5" width="19" height="14" rx="4" /><path d="M10 9.5v5l4.5-2.5z" fill="currentColor" /></svg>;
const IconWA = () => <svg viewBox="0 0 24 24" className="size-[18px]" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4 20l1.3-3.9A8 8 0 1 1 8 19z" strokeLinejoin="round" /><path d="M9 9.5c.3 2 2.5 4.3 5 5l1-1.3-1.8-.9-.8.8c-.8-.4-1.6-1.2-2-2l.8-.8-.9-1.8z" fill="currentColor" stroke="none" /></svg>;
const IconMap = () => <svg viewBox="0 0 24 24" className="size-[18px]" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0C18.5 15.4 12 21 12 21z" /><circle cx="12" cy="10" r="2.4" /></svg>;

function Footer({ site }: { site: WorkSite }) {
  const { hm, open } = useCafeClock();
  const beans: CSSProperties[] = [
    { left: "4%", top: "6%", width: 46, ["--r" as string]: "-30deg" }, { left: "22%", top: "38%", width: 38, ["--r" as string]: "40deg" },
    { left: "33%", top: "8%", width: 52, ["--r" as string]: "70deg" }, { left: "49%", top: "30%", width: 44, ["--r" as string]: "-60deg" },
    { left: "61%", top: "4%", width: 58, ["--r" as string]: "20deg" }, { left: "74%", top: "40%", width: 40, ["--r" as string]: "-20deg" },
    { left: "86%", top: "12%", width: 50, ["--r" as string]: "55deg" }, { left: "93%", top: "48%", width: 36, ["--r" as string]: "-45deg" },
    { left: "8%", top: "70%", width: 54, ["--r" as string]: "15deg" }, { left: "28%", top: "82%", width: 44, ["--r" as string]: "-70deg" },
    { left: "55%", top: "78%", width: 50, ["--r" as string]: "35deg" }, { left: "80%", top: "84%", width: 46, ["--r" as string]: "-10deg" },
  ];
  const email = "naveenymsd@gmail.com";
  return (
    <footer className="relative overflow-hidden pb-8 pt-20 md:pt-24" style={{ background: FOOT }}>
      {beans.map((s, i) => <Bean key={i} style={{ ...s, animationDelay: `${i * 0.7}s`, animationDuration: `${7 + (i % 4)}s` }} />)}
      <div className="relative px-4 md:px-10">
        <div className="flex items-start justify-between gap-6">
          <div>
            <p className="text-[12px] font-semibold" style={{ fontFamily: UNI, color: BUTTER }}>say hi, book a table, ask about beans</p>
            <a href={`mailto:${email}`} className="mt-6 block text-[clamp(34px,5.2vw,76px)] leading-none" style={{ fontFamily: HAND, color: CHOC }} aria-label={`Email ${email}`}>
              {email.split("").map((c, i) => <span key={i} className="bb-letter inline-block">{c}</span>)}
            </a>
          </div>
          <a href="#top" aria-label="Back to top" className="hidden size-14 shrink-0 place-items-center rounded-[12px] text-[34px] leading-none transition-transform hover:-rotate-12 sm:grid" style={{ background: BUTTER, color: CHOC, fontFamily: BLOB }}>b</a>
        </div>
        <div className="mt-6 flex gap-2">
          {[["Instagram", "https://instagram.com", <IconIG key="i" />], ["YouTube", "https://youtube.com", <IconYT key="y" />], ["WhatsApp", "https://wa.me/917036282178", <IconWA key="w" />], ["Map", "https://www.google.com/maps/search/?api=1&query=Besant+Nagar+Chennai", <IconMap key="m" />]].map(([l, h, ic]) => (
            <a key={l as string} href={h as string} target="_blank" rel="noreferrer" aria-label={l as string} className="grid size-10 place-items-center rounded-[10px] transition-transform hover:-translate-y-1 hover:rotate-6" style={{ background: BUTTER, color: CHOC }}>{ic}</a>
          ))}
        </div>
        <nav className="mt-7 flex flex-wrap items-center gap-x-3 gap-y-2 text-[12.5px] font-semibold uppercase tracking-[.1em]" style={{ fontFamily: UNI, color: CHOC }}>
          {NAV.map(([l, h], i) => (
            <span key={l} className="flex items-center gap-3">{i > 0 && <span className="opacity-60">·</span>}<a href={h} className="transition-colors hover:text-[#fff6a3]">{l}</a></span>
          ))}
        </nav>
        <p className="mt-5 flex flex-wrap gap-x-5 gap-y-1 text-[13px]" style={{ fontFamily: BODY, color: "rgba(51,36,26,.85)" }}>
          <span>{site.contact.address}</span><span>{site.contact.phone}</span><span>every day · 7:00 – 22:00</span>
        </p>
        <div className="mt-4 flex flex-wrap items-center gap-3"><span className="text-[11px] font-semibold" style={{ fontFamily: UNI, color: CHOC }}>chennai · {hm}</span><OpenPill open={open} /></div>
      </div>
      <div className="relative mt-10" style={{ transform: "rotate(-2deg)" }}>
        <Marquee seconds={50}>
          <span className="whitespace-nowrap pr-6 text-[clamp(80px,11vw,170px)] leading-[1.15]" style={{ fontFamily: BLOB, color: BUTTER }}>{TICKER.join(" · ")} ·{" "}</span>
        </Marquee>
      </div>
      <div className="relative mt-10 flex flex-col gap-2 px-4 text-[12px] font-semibold sm:flex-row sm:items-center sm:justify-between md:px-10" style={{ fontFamily: UNI, color: BUTTER }}>
        <span>© 2026 Koki Coffee &amp; Co. · Besant Nagar, Chennai</span>
        <span className="opacity-80">FSSAI licensed · GST included in prices</span>
        <Link href="/" className="bb-under">sample site made with Vibly</Link>
      </div>
    </footer>
  );
}

const CSS = `
.bb-root ::selection { background: ${BUTTER}; color: ${CHOC}; }
@keyframes bb-zoom { from { transform: scale(1.14); } to { transform: scale(1); } }
.bb-zoom { animation: bb-zoom 2.6s ${EASE} both; }
@keyframes bb-up { from { opacity: 0; transform: translateY(26px); filter: blur(6px); } to { opacity: 1; transform: none; filter: blur(0); } }
.bb-up { animation: bb-up 1s ${EASE} both; }
@keyframes bb-in { 0% { opacity: 0; transform: scale(.4) rotate(-30deg); } 100% { opacity: 1; transform: scale(1) rotate(var(--r, 0deg)); } }
.bb-in { animation: bb-in 1s ${SPRING} both; }
@keyframes bb-bob { 0%,100% { transform: translateY(0) rotate(var(--r, 0deg)); } 50% { transform: translateY(-12px) rotate(calc(var(--r, 0deg) * -0.6)); } }
.bb-bob { animation: bb-bob 5s ease-in-out infinite; }
@keyframes bb-bean { 0%,100% { transform: translateY(0) rotate(var(--r, 0deg)); } 50% { transform: translateY(-14px) rotate(calc(var(--r, 0deg) + 14deg)); } }
.bb-bean { animation: bb-bean 8s ease-in-out infinite; filter: drop-shadow(0 8px 10px rgba(40,22,10,.35)); height: auto; }
.bb-btn { transition: transform .35s ${SPRING}, box-shadow .35s ${EASE}; }
.bb-btn:hover { transform: translateY(-2px); box-shadow: 3px 3px 0 ${CHOC}; }
.bb-btn .bb-dot { transition: transform .45s ${SPRING}; }
.bb-btn:hover .bb-dot { transform: rotate(45deg) scale(1.08); }
.bb-link { position: relative; }
.bb-link::after { content: ""; position: absolute; left: 0; right: 0; bottom: -5px; height: 2px; border-radius: 2px; background: ${BUTTER}; transform: scaleX(0); transform-origin: right; transition: transform .4s ${EASE}; }
.bb-link:hover::after { transform: scaleX(1); transform-origin: left; }
.bb-link:hover { color: ${BUTTER} !important; }
.bb-under { background-image: linear-gradient(currentColor, currentColor); background-size: 100% 1.5px; background-position: 0 100%; background-repeat: no-repeat; padding-bottom: 3px; transition: background-size .4s ${EASE}; }
.bb-under:hover { background-size: 35% 1.5px; }
.bb-logo { display: inline-block; transition: transform .4s ${SPRING}; }
.bb-logo:hover { transform: rotate(-4deg) scale(1.05); }
.bb-card { transition: transform .5s ${SPRING}, box-shadow .5s ${EASE}; }
.bb-card:hover { transform: translateY(-6px) rotate(0deg) !important; box-shadow: 6px 6px 0 ${CHOC}; }
.bb-fan { position: relative; transition: transform .5s ${SPRING}; }
.bb-fan:hover { transform: translateY(-14px) scale(1.04); }
.bb-letter { transition: transform .35s ${SPRING}, color .2s; }
.bb-letter:hover { transform: translateY(-10px) rotate(-8deg); color: ${BUTTER}; }
.bb-grain { position: fixed; inset: 0; pointer-events: none; z-index: 60; opacity: .09; mix-blend-mode: multiply; background-size: 160px 160px;
  background-image: url("data:image/svg+xml;utf8,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='.9'/%3E%3C/svg%3E"); }
@media (prefers-reduced-motion: reduce) { .bb-zoom, .bb-up, .bb-in, .bb-bob, .bb-bean { animation: none !important; } }
`;

export function CafeSite({ site }: { site: WorkSite }) {
  const [bag, setBag] = useState(0);
  useEffect(() => {
    const html = document.documentElement;
    const prev = html.style.scrollBehavior;
    html.style.scrollBehavior = "smooth";
    return () => { html.style.scrollBehavior = prev; };
  }, []);
  return (
    <div className={`bb-root min-h-screen overflow-x-clip ${hand.className}`} style={{ fontFamily: BODY, background: MOCHA, color: CHOC }}>
      <style>{CSS}</style>
      <div className="bb-grain" aria-hidden />
      <Nav bag={bag} />
      <Hero />
      <Wordmark />
      <Hello />
      <Regulars add={() => setBag((b) => b + 1)} />
      <MenuSection />
      <Shop />
      <Space />
      <Roastery />
      <YourWay />
      <Insta />
      <Reviews />
      <Crew />
      <Stamps />
      <Board />
      <Visit site={site} />
      <Footer site={site} />
      <SampleBadge site={site} dark />
    </div>
  );
}
