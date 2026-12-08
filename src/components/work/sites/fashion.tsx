"use client";
/* eslint-disable @next/next/no-img-element */
/* Vastra Studio — contemporary Indian wear from Delhi.
   A playful "pick a colour" store: sherbet palette named after Indian flavours, a shuffling outfit
   builder in the hero, colour-block categories, a hanger rail, stacked look cards and till receipts. */
import { useEffect, useState, type CSSProperties, type FormEvent, type ReactNode } from "react";
import { Archivo, Figtree } from "next/font/google";
import { ArrowUpRight, Check, Dices, Leaf, Menu, RotateCcw, Scissors, Search, ShoppingBag, Star, Truck, X } from "lucide-react";
import { px, type WorkSite } from "@/content/work";
import { Reveal, SampleBadge, useProgress } from "../kit";

const archivo = Archivo({ subsets: ["latin"], axes: ["wdth"], display: "swap" });
const figtree = Figtree({ subsets: ["latin"], weight: ["400", "500", "600", "700"], display: "swap" });

const BODY = figtree.style.fontFamily;
/** Wide, heavy display face (Archivo stretched), close to the reference's Clash Display. */
const DISPLAY: CSSProperties = { fontFamily: archivo.style.fontFamily, fontStretch: "122%", fontWeight: 700, letterSpacing: "-0.035em" };

const INK = "#17140f";
const CREAM = "#f7f3ec";
const C = { pista: "#d5e5be", gulab: "#f6c9cf", kesar: "#f5e7a6", jamun: "#c9d2f2", aam: "#f7d2b8" };

const rs = (n: number) => `₹${n.toLocaleString("en-IN")}`;
const img = (id: string, w = 900) => px(id, w);

/* ---------- Cut-outs: product photos on white, blended onto the colour behind them ---------- */
type Cut = { id: string; ar: number; b: [number, number, number, number]; fade?: boolean; boost?: number };
const cut = (id: string, ar: number, b: [number, number, number, number], fade = false, boost = 1.07): Cut => ({ id, ar, b, fade, boost });

const K = {
  phool: cut("35504999", 2 / 3, [0.1, 0.09, 0.84, 1], true, 1.12),
  gulabAnarkali: cut("20110516", 1, [0.34, 0.025, 0.66, 0.98]),
  kesarKurta: cut("8771006", 2 / 3, [0.29, 0.24, 0.86, 0.975]),
  chandanSet: cut("20788490", 2 / 3, [0.28, 0.02, 0.71, 0.975], true, 1.22),
  haldi: cut("8770996", 2 / 3, [0.03, 0.27, 0.85, 0.965]),
  pathani: cut("8770930", 1.5, [0.56, 0.06, 0.9, 1], true),
  saffron: cut("8770944", 1.5, [0.33, 0.05, 0.9, 1], true),
  pistaTote: cut("22432980", 600 / 849, [0.27, 0.26, 0.76, 0.82]),
  blushBag: cut("22432983", 600 / 849, [0.22, 0.21, 0.79, 0.78]),
  roseTote: cut("22432987", 600 / 849, [0.21, 0.26, 0.78, 0.78]),
  sindoorBag: cut("22432994", 600 / 849, [0.27, 0.15, 0.79, 0.84]),
  barrelBag: cut("22434763", 600 / 849, [0.14, 0.24, 0.8, 0.77]),
  tanSling: cut("36581188", 1.5, [0.04, 0.22, 0.95, 0.94]),
  redHeels: cut("39316280", 600 / 397, [0.12, 0.15, 0.89, 0.94]),
  nudeHeel: cut("36589772", 2 / 3, [0.05, 0.36, 0.91, 0.96]),
  blackSling: cut("39457488", 2 / 3, [0.08, 0.32, 0.89, 0.77]),
  oxford: cut("15557047", 2 / 3, [0.08, 0.24, 0.88, 0.77]),
};

/** Shows just the subject of a white-background photo at a given height, multiplied onto whatever is behind it.
 *  Animations go on the <img> itself so the blend is never trapped inside an isolated group. */
function CutOut({ c, h, alt = "", imgClass = "", imgStyle }: { c: Cut; h: string; alt?: string; imgClass?: string; imgStyle?: CSSProperties }) {
  const [x0, y0, x1, y1] = c.b;
  const bw = x1 - x0, bh = y1 - y0;
  return (
    <div className="relative shrink-0" style={{ height: h, aspectRatio: `${(bw * c.ar) / bh}` }}>
      <img src={img(c.id, 700)} alt={alt} loading="lazy" draggable={false} className={`absolute max-w-none select-none ${imgClass}`}
        style={{
          width: `${100 / bw}%`, left: `${(-x0 / bw) * 100}%`, top: `${(-y0 / bh) * 100}%`, mixBlendMode: "multiply",
          WebkitMaskImage: c.fade ? "linear-gradient(to bottom, #000 82%, transparent 99%)" : undefined,
          maskImage: c.fade ? "linear-gradient(to bottom, #000 82%, transparent 99%)" : undefined,
          ...imgStyle,
          filter: `brightness(${c.boost ?? 1.07}) contrast(1.06) ${imgStyle?.filter ?? ""}`,
        }} />
    </div>
  );
}

/* ---------- Hero: four colour moods, each with a full look ---------- */
type Piece = { c: Cut; n: string; p: number };
const MOODS = [
  { n: "Pista", bg: C.pista, word: "#c3d6a6", look: [{ c: K.phool, n: "Phool print kurta", p: 3800 }, { c: K.pistaTote, n: "Pista mini tote", p: 2600 }, { c: K.tanSling, n: "Tan slingback", p: 2900 }] },
  { n: "Gulab", bg: C.gulab, word: "#ecb3bb", look: [{ c: K.gulabAnarkali, n: "Gulab anarkali", p: 4600 }, { c: K.blushBag, n: "Blush frame bag", p: 2900 }, { c: K.nudeHeel, n: "Nude block heel", p: 3200 }] },
  { n: "Kesar", bg: C.kesar, word: "#e9d47e", look: [{ c: K.kesarKurta, n: "Kesar chikan kurta", p: 3900 }, { c: K.sindoorBag, n: "Sindoor shopper", p: 2800 }, { c: K.redHeels, n: "Red mesh heels", p: 3400 }] },
  { n: "Chandan", bg: C.aam, word: "#eebd9c", look: [{ c: K.chandanSet, n: "Chandan kurta set", p: 5200 }, { c: K.barrelBag, n: "Maroon barrel bag", p: 3100 }, { c: K.blackSling, n: "Black slingback", p: 3100 }] },
] satisfies { n: string; bg: string; word: string; look: Piece[] }[];
const POOLS: Cut[][] = [
  [K.pathani, K.phool, K.saffron, K.gulabAnarkali, K.kesarKurta, K.chandanSet, K.haldi],
  [K.roseTote, K.pistaTote, K.blushBag, K.sindoorBag, K.barrelBag],
  [K.oxford, K.tanSling, K.redHeels, K.nudeHeel, K.blackSling],
];
const ROW_H = ["clamp(200px, 37vh, 370px)", "clamp(70px, 12.5vh, 124px)", "clamp(46px, 8.5vh, 88px)"];

/* ---------- Page content ---------- */
const CATS = [
  { n: "Kurta sets", count: "14 pieces", bg: C.pista, c: K.chandanSet, h: "78%" },
  { n: "Anarkalis", count: "9 pieces", bg: C.kesar, c: K.gulabAnarkali, h: "80%" },
  { n: "Everyday kurtas", count: "21 pieces", bg: C.jamun, c: K.kesarKurta, h: "70%" },
  { n: "Bags", count: "12 pieces", bg: C.gulab, c: K.blushBag, h: "38%" },
  { n: "Footwear", count: "16 pieces", bg: C.aam, c: K.nudeHeel, h: "30%" },
];
const RAIL: { c: Cut; n: string; p: number; bg: string; h: string }[] = [
  { c: K.gulabAnarkali, n: "Gulab anarkali", p: 4600, bg: C.pista, h: "92%" },
  { c: K.kesarKurta, n: "Kesar chikan kurta", p: 3900, bg: C.jamun, h: "86%" },
  { c: K.blushBag, n: "Blush frame bag", p: 2900, bg: C.kesar, h: "58%" },
  { c: K.chandanSet, n: "Chandan kurta set", p: 5200, bg: C.gulab, h: "92%" },
  { c: K.redHeels, n: "Red mesh heels", p: 3400, bg: C.pista, h: "36%" },
  { c: K.pathani, n: "Black pathani kurta", p: 4200, bg: C.aam, h: "88%" },
  { c: K.pistaTote, n: "Pista mini tote", p: 2600, bg: C.gulab, h: "58%" },
  { c: K.phool, n: "Phool print kurta", p: 3800, bg: C.kesar, h: "90%" },
  { c: K.tanSling, n: "Tan slingback", p: 2900, bg: C.jamun, h: "36%" },
  { c: K.saffron, n: "Saffron silk kurta", p: 4400, bg: C.pista, h: "88%" },
  { c: K.sindoorBag, n: "Sindoor shopper", p: 2800, bg: C.aam, h: "60%" },
  { c: K.haldi, n: "Haldi chikan kurta", p: 3600, bg: C.gulab, h: "84%" },
];
const DOTS: Record<string, string> = { Kesar: "#e8c94f", Gulab: "#ee9fab", Pista: "#a9c98a", Aam: "#f0a77a" };
type LookItem = { n: string; sub: string; p: number; id: string; pos?: string; zoom?: number; product?: boolean };
const LOOKS: { n: string; bg: string; photo: string; pos: string; line: string; items: LookItem[] }[] = [
  {
    n: "Kesar", bg: C.kesar, photo: "37851044", pos: "50% 22%", line: "A sindoor chiffon saree, black velvet and a red heel. Loud in the best way.",
    items: [
      { n: "Chiffon saree with gota border", sub: "Sindoor", p: 6800, id: "37851044", pos: "62% 72%", zoom: 2.2 },
      { n: "Velvet blouse", sub: "Black", p: 2200, id: "37851044", pos: "40% 34%", zoom: 2.6 },
      { n: "Red mesh heels", sub: "Red", p: 3400, id: "39316280", product: true },
    ],
  },
  {
    n: "Gulab", bg: C.gulab, photo: "8152090", pos: "50% 30%", line: "A cream ruffle blouse, a butter-yellow skirt and a blush bag. Soft, never sugary.",
    items: [
      { n: "Ruffle georgette blouse", sub: "Cream", p: 2900, id: "8152090", pos: "55% 58%", zoom: 2.4 },
      { n: "Satin midi skirt", sub: "Butter", p: 3200, id: "8152090", pos: "55% 96%", zoom: 2.4 },
      { n: "Blush frame bag", sub: "Blush", p: 2900, id: "22432983", product: true },
    ],
  },
  {
    n: "Pista", bg: C.pista, photo: "39317604", pos: "50% 26%", line: "Jamuni Baluchari silk with temple gold. For the wedding you actually want to dance at.",
    items: [
      { n: "Baluchari silk saree", sub: "Jamuni", p: 9800, id: "39317604", pos: "48% 80%", zoom: 2.2 },
      { n: "Temple-gold necklace", sub: "Gold-plated", p: 3600, id: "39317604", pos: "50% 54%", zoom: 3 },
      { n: "Pista mini tote", sub: "Pista", p: 2600, id: "22432980", product: true },
    ],
  },
  {
    n: "Aam", bg: C.aam, photo: "30365643", pos: "50% 30%", line: "A plum lehenga skirt that spins, a cropped blouse and a mango-bright mood.",
    items: [
      { n: "Gota lehenga skirt", sub: "Plum", p: 8400, id: "30365643", pos: "50% 78%", zoom: 2 },
      { n: "Cropped silk blouse", sub: "Plum", p: 2600, id: "30365643", pos: "50% 32%", zoom: 2.8 },
      { n: "Tan slingback", sub: "Tan", p: 2900, id: "36581188", product: true },
    ],
  },
];
const RECEIPTS = [
  { no: "VS-2041", date: "12 Oct 2026", lines: [["Gulab anarkali", 4600], ["Blush frame bag", 2900]] as [string, number][], quote: "Wore the anarkali to my cousin's mehendi and three aunties asked for my tailor's number. There is no tailor. It just fits like that.", who: "Ritika, Gurugram", tilt: -3 },
  { no: "VS-2117", date: "28 Oct 2026", lines: [["Kesar chikan kurta", 3900], ["Red mesh heels", 3400]] as [string, number][], quote: "Arrived ironed, wrapped in cloth, with a handwritten note. The chikan is proper hand-work. I checked the back.", who: "Zoya, Lucknow", tilt: 1.5 },
  { no: "VS-2190", date: "4 Nov 2026", lines: [["Chandan kurta set", 5200], ["Maroon barrel bag", 3100]] as [string, number][], quote: "Swapped a size in two days, no questions asked. The cotton breathes in May and still looks crisp at 6 pm.", who: "Priya, Bengaluru", tilt: -1.5 },
];
const PROMISES = [
  { i: Truck, t: "Free delivery over ₹2,999", r: -2 },
  { i: RotateCcw, t: "7-day easy returns", r: 1.5 },
  { i: Scissors, t: "Stitched in Okhla, Delhi", r: -1 },
  { i: Leaf, t: "Packed plastic-free", r: 2 },
];
const INFO: Record<string, { t: string; body: ReactNode }> = {
  delivery: {
    t: "Delivery & returns",
    body: (
      <ul className="space-y-3">
        <li><b>Delhi NCR:</b> next-day delivery on orders placed before 2 pm.</li>
        <li><b>Rest of India:</b> 3 to 5 working days. Free over ₹2,999, otherwise ₹99.</li>
        <li><b>Cash on delivery</b> is available on orders up to ₹15,000.</li>
        <li><b>Returns:</b> 7 days, free pick-up from your door. Altered pieces can be exchanged, not returned.</li>
      </ul>
    ),
  },
  size: {
    t: "Size guide",
    body: (
      <table className="w-full text-left text-[14px]">
        <thead><tr className="border-b border-black/10 text-black/50"><th className="py-2 font-medium">Size</th><th className="font-medium">Bust</th><th className="font-medium">Waist</th><th className="font-medium">Hip</th></tr></thead>
        <tbody>
          {[["XS", 32, 26, 35], ["S", 34, 28, 37], ["M", 36, 30, 39], ["L", 38, 32, 41], ["XL", 40, 34, 43], ["XXL", 42, 36, 45]].map((r) => (
            <tr key={r[0]} className="border-b border-black/5"><td className="py-2 font-semibold">{r[0]}</td><td>{r[1]}&quot;</td><td>{r[2]}&quot;</td><td>{r[3]}&quot;</td></tr>
          ))}
        </tbody>
        <caption className="caption-bottom pt-3 text-left text-[13px] text-black/50">Between sizes? Our Okhla studio alters any piece for free within 7 days.</caption>
      </table>
    ),
  },
};

/* ---------- Small parts ---------- */
function Logo({ className = "", style }: { className?: string; style?: CSSProperties }) {
  return <span className={className} style={{ ...DISPLAY, fontWeight: 800, letterSpacing: "-0.05em", ...style }}>vastra</span>;
}

function PillButton({ href, children, onClick, light = false }: { href?: string; children: ReactNode; onClick?: () => void; light?: boolean }) {
  const cls = `group inline-flex items-center gap-3 rounded-full py-1.5 pl-6 pr-1.5 text-[16px] font-medium transition-transform duration-300 hover:-translate-y-0.5 active:translate-y-0 ${light ? "bg-white text-[#17140f]" : "bg-[#17140f] text-[#f7f3ec]"}`;
  const inner = (
    <>
      {children}
      <span className={`grid size-[38px] place-items-center rounded-full transition-transform duration-500 group-hover:rotate-45 ${light ? "bg-[#17140f] text-white" : "bg-[#f7f3ec] text-[#17140f]"}`}><ArrowUpRight className="size-[18px]" /></span>
    </>
  );
  return href ? <a href={href} className={cls}>{inner}</a> : <button type="button" onClick={onClick} className={cls}>{inner}</button>;
}

function Hanger() {
  return (
    <svg viewBox="0 0 160 64" className="mx-auto -mb-[6px] block h-[64px] w-[160px]" aria-hidden>
      <path d="M80 30 C 80 22, 92 22, 92 12 C 92 4, 84 0, 79 1 C 73 2, 70 7, 71 11" fill="none" stroke="#8d8a86" strokeWidth="3.2" strokeLinecap="round" />
      <path d="M80 30 L 14 60 M80 30 L 146 60" fill="none" stroke="#a9a6a2" strokeWidth="4" strokeLinecap="round" />
      <circle cx="80" cy="30" r="3.5" fill="#8d8a86" />
    </svg>
  );
}

function Social({ label, d }: { label: string; d: string }) {
  return (
    <a href="#top" aria-label={label} title={`${label} (sample)`} className="grid size-12 place-items-center rounded-full bg-white/10 transition hover:-translate-y-0.5 hover:bg-white/20">
      <svg viewBox="0 0 24 24" className="size-[22px] fill-none stroke-current" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d={d} /></svg>
    </a>
  );
}

/* ---------- Page ---------- */
export function FashionSite({ site }: { site: WorkSite }) {
  const [m, setM] = useState(0);
  const [auto, setAuto] = useState(true);
  const [spin, setSpin] = useState(0);
  const [bag, setBag] = useState(0);
  const [toast, setToast] = useState<string | null>(null);
  const [cat, setCat] = useState(0);
  const [pick, setPick] = useState(1);
  const [menu, setMenu] = useState(false);
  const [search, setSearch] = useState(false);
  const [info, setInfo] = useState<string | null>(null);
  const [email, setEmail] = useState("");
  const [mail, setMail] = useState<"idle" | "bad" | "ok">("idle");
  const [archRef, archP] = useProgress<HTMLDivElement>();
  const [footRef, footP] = useProgress<HTMLElement>();

  useEffect(() => {
    if (!auto) return;
    const id = setInterval(() => { setM((x) => (x + 1) % MOODS.length); setSpin((s) => s + 1); }, 4200);
    return () => clearInterval(id);
  }, [auto]);
  useEffect(() => {
    if (!toast) return;
    const id = setTimeout(() => setToast(null), 2600);
    return () => clearTimeout(id);
  }, [toast]);

  const mood = MOODS[m];
  const total = mood.look.reduce((a, x) => a + x.p, 0);
  const shuffle = () => { setAuto(false); setM((x) => (x + 1 + Math.floor(Math.random() * (MOODS.length - 1))) % MOODS.length); setSpin((s) => s + 1); };
  const choose = (i: number) => { setAuto(false); setM(i); setSpin((s) => s + 1); };
  const add = (n: number, what: string) => { setBag((b) => b + n); setToast(`${what} added to your bag`); };

  const columns = Array.from({ length: 7 }, (_, k) => POOLS.map((pool, r) => {
    if (k === 3) return mood.look[r].c;
    const rest = pool.filter((x) => x.id !== mood.look[r].c.id);
    return rest[(k + spin * 2 + r) % rest.length];
  }));

  const arch = Math.min(1, Math.max(0, (archP - 0.08) / 0.34));
  const foot = Math.min(1, Math.max(0, (footP - 0.05) / 0.4));
  const PL = LOOKS[pick];
  const P = { n: PL.n, line: PL.line, p: PL.items.reduce((a, x) => a + x.p, 0) };
  const submit = (e: FormEvent) => { e.preventDefault(); setMail(/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) ? "ok" : "bad"); };
  const nav = [["Shop", "#shop"], ["New in", "#new"], ["Looks", "#looks"]];

  return (
    <div id="top" className="min-h-screen overflow-x-clip" style={{ background: CREAM, color: INK, fontFamily: BODY }}>
      <style>{`
        @keyframes vs-drop { from { opacity: 0; transform: translateY(-34px) scale(.94); filter: blur(16px); } }
        @keyframes vs-word { from { opacity: 0; transform: translateY(40px) scale(.96); filter: blur(12px); } }
        @keyframes vs-pop { from { opacity: 0; transform: translateX(-12px) scale(.9); } }
        @keyframes vs-up { from { opacity: 0; transform: translateY(14px); } }
        @keyframes vs-rail { to { transform: translateX(-50%); } }
        @keyframes vs-swing { 0%, 100% { transform: rotate(-1.4deg); } 50% { transform: rotate(1.4deg); } }
        .vs-rail { animation: vs-rail 70s linear infinite; }
        .vs-rail:hover { animation-play-state: paused; }
        .vs-hang { transform-origin: 50% 0; transition: transform .6s cubic-bezier(.3,1.6,.5,1); }
        .vs-hang:hover { animation: vs-swing 1.1s ease-in-out infinite; }
        @media (prefers-reduced-motion: reduce) { .vs-rail, .vs-hang:hover { animation: none; } }
      `}</style>

      {/* Nav */}
      <header className="fixed inset-x-3 top-3 z-50 mx-auto max-w-[1240px] md:inset-x-6 md:top-4">
        <div className="flex h-[56px] items-center justify-between rounded-full bg-white/60 pl-5 pr-2 shadow-[0_8px_30px_-12px_rgba(23,20,15,.25)] backdrop-blur-xl md:h-[64px] md:pl-6">
          <a href="#top" aria-label="Vastra Studio home"><Logo className="text-[26px] md:text-[28px]" /></a>
          <nav className="absolute left-1/2 hidden -translate-x-1/2 gap-8 text-[16px] text-black/60 md:flex">
            {nav.map(([l, h]) => <a key={l} href={h} className="transition hover:text-black">{l}</a>)}
          </nav>
          <div className="flex items-center gap-2">
            <button type="button" onClick={() => setSearch(true)} aria-label="Search" className="hidden size-[44px] place-items-center rounded-full bg-black/5 transition hover:bg-black/10 md:grid"><Search className="size-[18px]" /></button>
            <button type="button" onClick={() => setToast(bag ? `${bag} piece${bag > 1 ? "s" : ""} in your bag. This is a sample store.` : "Your bag is empty. Try “Add the look”.")} className="flex items-center gap-2.5 rounded-full bg-[#17140f] py-1.5 pl-4 pr-1.5 text-[15px] font-semibold text-white transition hover:-translate-y-0.5" style={DISPLAY}>
              Bag <span key={bag} className="grid size-[30px] place-items-center rounded-full text-[13px] text-[#17140f] transition-colors duration-700 md:size-[34px]" style={{ background: mood.bg, animation: bag ? "vs-pop .4s" : undefined }}>{bag}</span>
            </button>
            <button type="button" onClick={() => setMenu((x) => !x)} aria-label="Menu" className="grid size-[40px] place-items-center rounded-full bg-black/5 md:hidden">{menu ? <X className="size-[18px]" /> : <Menu className="size-[18px]" />}</button>
          </div>
        </div>
        {menu && (
          <div className="mt-2 rounded-[26px] bg-white/90 p-3 shadow-xl backdrop-blur-xl md:hidden" style={{ animation: "vs-up .3s" }}>
            {nav.map(([l, h]) => <a key={l} href={h} onClick={() => setMenu(false)} className="block rounded-2xl px-4 py-3 text-[22px] hover:bg-black/5" style={DISPLAY}>{l}</a>)}
            <button type="button" onClick={() => { setMenu(false); setSearch(true); }} className="flex w-full items-center gap-2 rounded-2xl px-4 py-3 text-left text-[16px] text-black/60 hover:bg-black/5"><Search className="size-4" /> Search</button>
          </div>
        )}
      </header>

      {/* Hero: outfit builder */}
      <section className="relative h-[100svh] min-h-[640px] overflow-hidden transition-colors duration-1000 md:min-h-[760px]" style={{ background: mood.bg }} aria-label="Build a look">
        <div className="pointer-events-none absolute left-1/2 top-[48%] size-[90vmin] -translate-x-1/2 -translate-y-1/2 rounded-full bg-white/50 blur-[90px]" />
        <div className="pointer-events-none absolute inset-x-0 top-[36%] -translate-y-1/2 overflow-hidden text-center md:top-[40%]">
          <p key={mood.n} className="whitespace-nowrap text-[clamp(110px,19vw,300px)] leading-none transition-colors duration-1000" style={{ ...DISPLAY, color: mood.word, opacity: 0.75, animation: "vs-word 1s cubic-bezier(.2,.75,.2,1)" }}>{mood.n}</p>
        </div>
        <h1 className="sr-only">{site.name}: contemporary Indian wear from Delhi. Shuffle a look.</h1>

        <div className="absolute inset-x-0 top-[84px] bottom-[150px] grid grid-cols-3 items-center md:top-[96px] md:bottom-[150px] md:grid-cols-7">
          {columns.map((col, k) => {
            const centre = k === 3;
            return (
              <div key={k} className={`relative flex flex-col items-center justify-center gap-[1.6vh] ${k < 2 || k > 4 ? "hidden md:flex" : "flex"}`}>
                {col.map((c, r) => (
                  <div key={r} className="relative flex items-center justify-center" style={{ height: ROW_H[r] }}>
                    <CutOut c={c} h={r === 0 && !centre ? `calc(${ROW_H[0]} * .86)` : ROW_H[r]} alt={centre ? mood.look[r].n : ""}
                      imgClass="transition-[filter,opacity,transform] duration-700"
                      imgStyle={{
                        opacity: centre ? 1 : 0.5,
                        filter: centre ? "" : "blur(5px)",
                        transform: centre ? "scale(1.04)" : "scale(.92)",
                        animation: `vs-drop .9s ${k * 60 + r * 110}ms both cubic-bezier(.2,.75,.2,1)`,
                      }}
                      key={`${c.id}-${spin}`} />
                    {centre && (
                      <span key={`${mood.n}-${r}`} className="absolute left-[calc(100%+6px)] top-[42%] z-10 hidden whitespace-nowrap rounded-full bg-white/75 px-3.5 py-1.5 text-[14px] shadow-[0_6px_18px_-8px_rgba(0,0,0,.3)] backdrop-blur sm:block"
                        style={{ animation: `vs-pop .6s ${400 + r * 140}ms both cubic-bezier(.2,.75,.2,1)` }}>
                        {mood.look[r].n} <b className="ml-1">{rs(mood.look[r].p)}</b>
                      </span>
                    )}
                  </div>
                ))}
              </div>
            );
          })}
        </div>

        <div className="absolute inset-x-4 bottom-[76px] flex flex-wrap items-end justify-between gap-3 md:inset-x-8 md:bottom-[80px]">
          <div className="flex items-center gap-2">
            <button type="button" onClick={shuffle} className="group flex items-center gap-2.5 rounded-full bg-[#17140f] py-1.5 pl-1.5 pr-5 text-[15px] font-semibold text-white transition hover:-translate-y-0.5" style={DISPLAY}>
              <span className="grid size-[38px] place-items-center rounded-full text-[#17140f] transition-[background,transform] duration-700 group-hover:rotate-[120deg]" style={{ background: mood.bg }}><Dices className="size-[18px]" /></span>
              Shuffle
            </button>
            <div className="hidden rounded-full bg-white/60 p-1 backdrop-blur md:flex">
              {MOODS.map((x, i) => (
                <button key={x.n} type="button" onClick={() => choose(i)} className={`rounded-full px-4 py-2 text-[15px] font-semibold transition ${i === m ? "bg-[#17140f] text-white" : "text-[#17140f] hover:bg-white/70"}`} style={DISPLAY}>{x.n}</button>
              ))}
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-right leading-tight">
              <p className="text-[13px] text-black/50">The look</p>
              <p key={total} className="text-[22px] font-semibold md:text-[26px]" style={{ ...DISPLAY, animation: "vs-up .5s" }}>{rs(total)}</p>
            </div>
            <button type="button" onClick={() => add(3, `The ${mood.n} look`)} className="flex items-center gap-2 rounded-full bg-white px-5 py-3.5 text-[15px] font-semibold shadow-[0_8px_24px_-12px_rgba(0,0,0,.35)] transition hover:-translate-y-0.5 md:px-7 md:py-4 md:text-[16px]">
              <ShoppingBag className="size-[17px]" /> Add the look
            </button>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section id="shop" className="mx-auto max-w-[1240px] scroll-mt-24 px-4 pb-20 pt-24 md:px-8 md:pb-28 md:pt-36">
        <Reveal className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
          <h2 className="text-[clamp(40px,5.2vw,72px)] leading-[1]" style={DISPLAY}>Pick a colour</h2>
          <PillButton href="#new">Shop everything</PillButton>
        </Reveal>
        <Reveal delay={120} className="mt-10 md:mt-12">
          <div className="flex flex-col gap-3 md:h-[560px] md:flex-row">
            {CATS.map((x, i) => {
              const on = cat === i;
              return (
                <a key={x.n} href="#new" onMouseEnter={() => setCat(i)} onFocus={() => setCat(i)}
                  className="group relative flex h-[320px] items-center justify-center overflow-hidden rounded-[30px] transition-[flex-grow] duration-700 ease-[cubic-bezier(.2,.75,.2,1)] md:h-auto"
                  style={{ background: x.bg, flexGrow: on ? 2.3 : 1, flexBasis: 0 }}>
                  <div className="flex h-[78%] items-center justify-center transition-transform duration-700 group-hover:scale-[1.04]" style={{ height: x.h }}>
                    <CutOut c={x.c} h="100%" alt={x.n} />
                  </div>
                  <span className={`absolute bottom-6 left-6 origin-bottom-left whitespace-nowrap text-[24px] leading-none transition-transform duration-700 md:text-[26px] ${on ? "" : "md:translate-x-[26px] md:-rotate-90"}`} style={DISPLAY}>{x.n}</span>
                  <span className={`absolute bottom-5 right-5 rounded-full bg-white/70 px-3 py-1.5 text-[14px] transition-opacity duration-500 ${on ? "opacity-100" : "md:opacity-0"}`}>{x.count}</span>
                </a>
              );
            })}
          </div>
        </Reveal>
      </section>

      {/* New in: the hanger rail */}
      <section id="new" className="scroll-mt-24 pb-20 md:pb-32">
        <Reveal className="mx-auto flex max-w-[1240px] flex-col items-start justify-between gap-6 px-4 md:flex-row md:items-center md:px-8">
          <h2 className="text-[clamp(40px,5.2vw,72px)] leading-[1]" style={DISPLAY}>Fresh off the rail</h2>
          <PillButton href="#looks">See all new in</PillButton>
        </Reveal>
        <Reveal delay={120} className="relative mt-10 md:mt-14">
          <div className="absolute inset-x-0 top-[3px] h-[6px] rounded-full bg-gradient-to-b from-[#c9c6c1] via-[#7c7873] to-[#5d5955] shadow-[0_3px_6px_rgba(0,0,0,.18)]" />
          <div className="overflow-hidden">
            <div className="vs-rail flex w-max">
              {[0, 1].map((dup) => (
                <div key={dup} className="flex shrink-0 gap-6 pr-6 md:gap-7 md:pr-7" aria-hidden={dup === 1}>
                  {RAIL.map((x) => (
                    <div key={x.n} className="vs-hang w-[220px] md:w-[250px]">
                      <Hanger />
                      <div className="flex h-[260px] items-center justify-center overflow-hidden rounded-[22px] md:h-[300px]" style={{ background: x.bg }}>
                        <div className="flex items-center justify-center" style={{ height: x.h }}><CutOut c={x.c} h="100%" alt={dup ? "" : x.n} /></div>
                      </div>
                      <div className="mt-3 flex items-baseline justify-between gap-2 px-1 text-[16px]"><span>{x.n}</span><span className="text-black/70">{rs(x.p)}</span></div>
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </Reveal>
      </section>

      {/* Today at the studio */}
      <section className="mx-auto max-w-[1240px] px-4 pb-24 md:px-8 md:pb-36">
        <Reveal><h2 className="text-center text-[clamp(44px,7.6vw,112px)] leading-[.95]" style={DISPLAY}>Today at the studio</h2></Reveal>
        <div ref={archRef} className="mx-auto mt-8 md:mt-10" style={{ width: `${62 + arch * 38}%`, minWidth: "min(100%, 340px)" }}>
          <div className="relative h-[520px] overflow-hidden md:h-[720px]" style={{ borderRadius: `${(1 - arch) * 50 + arch * 4}% ${(1 - arch) * 50 + arch * 4}% 32px 32px / ${(1 - arch) * 36 + arch * 5}% ${(1 - arch) * 36 + arch * 5}% 32px 32px` }}>
            <img src={img("8151760", 1800)} alt="A Vastra model in a cream ruffle blouse against a peach studio wall" loading="lazy" className="absolute inset-0 size-full object-cover object-[78%_40%] md:object-[70%_40%]" />
            <div className="absolute inset-x-4 bottom-5 md:inset-x-auto md:bottom-auto md:left-[6%] md:top-[16%] md:w-[400px]">
              <div key={P.n} className="hidden rounded-[24px] bg-white/80 p-5 shadow-[0_20px_40px_-20px_rgba(0,0,0,.35)] backdrop-blur-md md:block" style={{ animation: "vs-up .5s cubic-bezier(.2,.75,.2,1)" }}>
                <p className="text-[30px] leading-none" style={DISPLAY}>{P.n}</p>
                <p className="mt-2 text-[15px] leading-snug text-black/60">{P.line}</p>
                <div className="mt-4 flex items-center justify-between"><span className="text-[20px]" style={DISPLAY}>{rs(P.p)}</span><PillButton href="#looks">Shop the look</PillButton></div>
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                {LOOKS.map((x, i) => (
                  <button key={x.n} type="button" onClick={() => setPick(i)} onMouseEnter={() => setPick(i)}
                    className={`flex items-center gap-2 rounded-[10px] px-3 py-2 text-[14px] font-semibold shadow-[0_6px_14px_-8px_rgba(0,0,0,.4)] transition duration-300 hover:-translate-y-0.5 ${pick === i ? "bg-[#17140f] text-white" : "bg-white/90 text-[#17140f]"}`}
                    style={{ ...DISPLAY, letterSpacing: "-0.02em", rotate: `${[-2, 1.5, -1, 2][i]}deg` }}>
                    <span className="size-3 rounded-full" style={{ background: DOTS[x.n] }} />{x.n}
                  </button>
                ))}
              </div>
            </div>
          </div>
          <div key={`m-${P.n}`} className="mt-4 flex items-center justify-between gap-4 rounded-[24px] bg-white p-5 md:hidden" style={{ animation: "vs-up .5s" }}>
            <div><p className="text-[24px] leading-none" style={DISPLAY}>{P.n} · {rs(P.p)}</p><p className="mt-2 text-[14px] text-black/60">{P.line}</p></div>
            <a href="#looks" aria-label="Shop the look" className="grid size-11 shrink-0 place-items-center rounded-full bg-[#17140f] text-white"><ArrowUpRight className="size-5" /></a>
          </div>
        </div>
      </section>

      {/* Shop the look: stacked cards */}
      <section id="looks" className="mx-auto max-w-[1240px] scroll-mt-24 px-4 pb-24 md:px-8 md:pb-36">
        <Reveal><h2 className="text-[clamp(40px,5.2vw,72px)] leading-[1]" style={DISPLAY}>Shop the look</h2></Reveal>
        <div className="mt-10 md:mt-12">
          {LOOKS.map((L, i) => {
            const sum = L.items.reduce((a, x) => a + x.p, 0);
            return (
              <article key={L.n} className="relative mb-6 grid grid-cols-1 gap-6 md:sticky rounded-[32px] p-4 shadow-[0_-18px_40px_-24px_rgba(23,20,15,.35)] md:top-[96px] md:grid-cols-[minmax(0,470px)_1fr] md:gap-10 md:p-6" style={{ background: L.bg, zIndex: i + 1 }}>
                <div className="h-[420px] overflow-hidden rounded-[22px] md:h-[592px]">
                  <img src={img(L.photo, 1000)} alt={`The ${L.n} look`} loading="lazy" className="size-full object-cover transition duration-1000 hover:scale-[1.03]" style={{ objectPosition: L.pos }} />
                </div>
                <div className="flex flex-col justify-center pb-2 md:pr-6">
                  <h3 className="text-[clamp(44px,5vw,68px)] leading-none" style={DISPLAY}>{L.n}</h3>
                  <p className="mt-4 max-w-[440px] text-[18px] leading-relaxed text-black/60 md:text-[20px]">{L.line}</p>
                  <div className="mt-7 space-y-2.5">
                    {L.items.map((it) => (
                      <div key={it.n} className="group flex items-center gap-4 rounded-[20px] bg-white/55 p-2.5 pr-5 transition hover:bg-white/80">
                        <div className="relative size-[64px] shrink-0 overflow-hidden rounded-[14px] bg-white md:size-[72px]">
                          {it.product
                            ? <img src={img(it.id, 300)} alt="" loading="lazy" className="size-full scale-[1.5] object-contain transition duration-500 group-hover:scale-[1.6]" />
                            : <img src={img(it.id, 500)} alt="" loading="lazy" className="size-full object-cover transition duration-500 group-hover:scale-110" style={{ objectPosition: it.pos, transform: `scale(${it.zoom ?? 1})`, transformOrigin: it.pos }} />}
                        </div>
                        <div className="min-w-0 flex-1"><p className="truncate text-[16px] md:text-[17px]">{it.n}</p><p className="text-[14px] text-black/50">{it.sub}</p></div>
                        <span className="text-[16px] md:text-[17px]">{rs(it.p)}</span>
                      </div>
                    ))}
                  </div>
                  <div className="mt-7 flex flex-wrap items-center gap-4">
                    <PillButton onClick={() => add(3, `The ${L.n} look`)}>Add the look</PillButton>
                    <span className="text-[15px] text-black/55">{rs(sum)} for all three</span>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Reviews as till receipts */}
      <section className="mx-auto max-w-[1240px] px-4 pb-16 md:px-8 md:pb-24">
        <Reveal><h2 className="text-center text-[clamp(38px,4.8vw,68px)] leading-[1]" style={DISPLAY}>Overheard at the trial room</h2></Reveal>
        <div className="mt-12 grid gap-8 md:mt-14 md:grid-cols-3 md:gap-8 md:px-6">
          {RECEIPTS.map((r, i) => (
            <Reveal key={r.no} delay={i * 140} y={50}>
              <figure className="relative bg-white px-7 pb-9 pt-7 shadow-[0_20px_40px_-24px_rgba(23,20,15,.4)] transition-[rotate,scale] duration-500 [rotate:var(--t)] hover:[rotate:0deg] hover:scale-[1.02]"
                style={{ ["--t" as string]: `${r.tilt}deg` } as CSSProperties}>
                <span aria-hidden className="absolute inset-x-0 top-full h-[10px]" style={{ background: "linear-gradient(135deg, #fff 50%, transparent 50%) 0 0 / 16px 10px repeat-x, linear-gradient(225deg, #fff 50%, transparent 50%) 0 0 / 16px 10px repeat-x" }} />
                <div className="text-center"><Logo className="text-[24px]" /><p className="mt-1 text-[14px] text-black/55">Order {r.no} · {r.date}</p></div>
                <div className="mt-4 space-y-2.5 border-y border-dashed border-black/25 py-4 text-[15px]">
                  {r.lines.map(([n, p]) => <div key={n} className="flex justify-between"><span>{n}</span><span>{rs(p)}</span></div>)}
                </div>
                <div className="flex justify-between border-b border-dashed border-black/25 py-3.5 text-[15px] font-semibold"><span>Total</span><span>{rs(r.lines.reduce((a, [, p]) => a + p, 0))}</span></div>
                <div className="mt-4 flex gap-1">{[0, 1, 2, 3, 4].map((s) => <Star key={s} className="size-[18px] fill-current" />)}</div>
                <blockquote className="mt-3 text-[18px] leading-snug">“{r.quote}”</blockquote>
                <figcaption className="mt-4 text-[14px] text-black/55">{r.who}</figcaption>
              </figure>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Promises as woven labels */}
      <section className="mx-auto flex max-w-[1240px] flex-wrap justify-center gap-4 px-4 pb-24 pt-8 md:gap-5 md:px-8 md:pb-36 md:pt-16">
        {PROMISES.map((x, i) => (
          <Reveal key={x.t} delay={i * 90} y={20}>
            <div className="rounded-[6px] bg-[#17140f] p-[5px] shadow-[0_10px_20px_-12px_rgba(0,0,0,.6)] transition-[rotate,translate] duration-500 [rotate:var(--t)] hover:-translate-y-1 hover:[rotate:0deg]" style={{ ["--t" as string]: `${x.r}deg` } as CSSProperties}>
              <div className="flex items-center gap-2.5 rounded-[3px] border border-dashed border-white/40 px-5 py-3 text-[16px] font-semibold text-[#f7f3ec] md:text-[17px]"><x.i className="size-[18px]" />{x.t}</div>
            </div>
          </Reveal>
        ))}
      </section>

      {/* Newsletter + footer, framed by stripes of the palette */}
      <footer ref={footRef} className="relative" style={{ background: `linear-gradient(90deg, ${C.pista}, #eef5e2 45%, ${C.pista}) left / 50% 100% no-repeat, linear-gradient(90deg, ${C.gulab}, #fbe7ea 55%, ${C.gulab}) right / 50% 100% no-repeat` }}>
        <div className="relative bg-[#17140f] text-[#f7f3ec] shadow-[0_-10px_30px_-10px_rgba(0,0,0,.5)]" style={{ marginInline: `${(1 - foot) * 5}vw`, borderRadius: `${(1 - foot) * 36}px ${(1 - foot) * 36}px 0 0` }}>
          <div className="mx-auto max-w-[1240px] px-5 pb-28 pt-24 md:px-8 md:pb-24 md:pt-32">
            <Reveal className="text-center">
              <h2 className="text-[clamp(56px,8.6vw,128px)] leading-[.92]" style={DISPLAY}>Get first<br />dibs</h2>
              <p className="mx-auto mt-6 max-w-[430px] text-[18px] leading-relaxed text-white/60 md:text-[20px]">New drops, early access and the odd festive sale. One email a week, never more.</p>
              <form onSubmit={submit} noValidate className="mx-auto mt-8 flex max-w-[520px] items-center rounded-full border border-white/15 bg-white/[.06] p-1.5 focus-within:border-white/40">
                <input type="email" value={email} onChange={(e) => { setEmail(e.target.value); setMail("idle"); }} placeholder="Your email" aria-label="Your email" className="min-w-0 flex-1 bg-transparent px-5 py-3 text-[16px] text-white outline-none placeholder:text-white/40" />
                <button type="submit" className="rounded-full px-6 py-3.5 text-[16px] font-semibold text-[#17140f] transition hover:brightness-95" style={{ background: C.pista, ...DISPLAY, letterSpacing: "-0.02em" }}>{mail === "ok" ? <Check className="size-5" /> : "Subscribe"}</button>
              </form>
              <p className={`mt-3 h-5 text-[14px] ${mail === "bad" ? "text-[#f6a5ae]" : "text-[#d5e5be]"}`} aria-live="polite">{mail === "bad" ? "That email doesn't look right." : mail === "ok" ? "You're on the list. First dibs are yours." : ""}</p>
            </Reveal>
            <div className="mt-20 grid grid-cols-2 gap-10 border-t border-white/15 pt-12 text-[17px] md:mt-28 md:grid-cols-[1fr_1fr_1fr_auto]">
              <div><p className="font-semibold">Shop</p><ul className="mt-4 space-y-3 text-white/65">{[["Shop all", "#shop"], ["New in", "#new"], ["Looks", "#looks"]].map(([l, h]) => <li key={l}><a href={h} className="transition hover:text-white">{l}</a></li>)}</ul></div>
              <div><p className="font-semibold">Help</p><ul className="mt-4 space-y-3 text-white/65">
                <li><button type="button" onClick={() => setInfo("delivery")} className="transition hover:text-white">Delivery &amp; returns</button></li>
                <li><button type="button" onClick={() => setInfo("size")} className="transition hover:text-white">Size guide</button></li>
                <li><a href="mailto:naveenymsd@gmail.com" className="transition hover:text-white">naveenymsd@gmail.com</a></li>
              </ul></div>
              <div><p className="font-semibold">Visit</p><ul className="mt-4 space-y-3 text-white/65"><li>{site.contact.address}</li><li>{site.contact.hours}</li><li><a href={`tel:${site.contact.phone.replace(/\s/g, "")}`} className="transition hover:text-white">{site.contact.phone}</a></li></ul></div>
              <div className="flex gap-2.5 md:justify-end">
                <Social label="Instagram" d="M7 3h10a4 4 0 0 1 4 4v10a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V7a4 4 0 0 1 4-4Zm5 5a4 4 0 1 0 0 8 4 4 0 0 0 0-8Zm5.5-1.5h.01" />
                <Social label="YouTube" d="M22 12s0-3.5-.5-5a2.6 2.6 0 0 0-1.8-1.8C18 4.7 12 4.7 12 4.7s-6 0-7.7.5A2.6 2.6 0 0 0 2.5 7C2 8.5 2 12 2 12s0 3.5.5 5a2.6 2.6 0 0 0 1.8 1.8c1.7.5 7.7.5 7.7.5s6 0 7.7-.5a2.6 2.6 0 0 0 1.8-1.8c.5-1.5.5-5 .5-5ZM10 15V9l5 3-5 3Z" />
                <Social label="Pinterest" d="M12 2a10 10 0 0 0-3.6 19.3c-.1-.8-.2-2 0-2.9l1.3-5.4s-.3-.7-.3-1.6c0-1.5.9-2.7 2-2.7.9 0 1.4.7 1.4 1.6 0 .9-.6 2.4-.9 3.7-.3 1.1.6 2 1.7 2 2 0 3.5-2.1 3.5-5.2 0-2.7-2-4.6-4.7-4.6-3.2 0-5.1 2.4-5.1 4.9 0 1 .4 2 .9 2.6" />
              </div>
            </div>
            <div className="mt-14 flex flex-wrap items-center justify-between gap-3 text-[14px] text-white/50">
              <span>© 2026 Vastra Studio. Stitched in Delhi.</span>
              <span>UPI · Cards · Cash on delivery · Sample site made with Vibly · Photos: Pexels</span>
            </div>
          </div>
        </div>
      </footer>

      {/* Search overlay */}
      {search && (
        <div className="fixed inset-0 z-[90] flex items-start justify-center bg-[#17140f]/40 p-4 pt-28 backdrop-blur-sm" onClick={() => setSearch(false)}>
          <div className="w-full max-w-[560px] rounded-[28px] bg-white p-5 shadow-2xl" onClick={(e) => e.stopPropagation()} style={{ animation: "vs-up .3s" }}>
            <div className="flex items-center gap-3 rounded-full bg-black/5 px-4 py-3"><Search className="size-5 text-black/50" /><input autoFocus placeholder="Search kurtas, sarees, bags…" className="flex-1 bg-transparent text-[17px] outline-none" /><button type="button" onClick={() => setSearch(false)} aria-label="Close search"><X className="size-5" /></button></div>
            <p className="mt-5 px-1 text-[13px] uppercase tracking-[.12em] text-black/45">Popular right now</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {[["Kurta sets", "#shop", C.pista], ["Chikankari", "#new", C.kesar], ["Festive sarees", "#looks", C.gulab], ["Bags", "#shop", C.jamun], ["Footwear", "#shop", C.aam]].map(([l, h, bg]) => (
                <a key={l} href={h} onClick={() => setSearch(false)} className="rounded-full px-4 py-2 text-[15px] font-medium transition hover:-translate-y-0.5" style={{ background: bg }}>{l}</a>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Help dialog */}
      {info && (
        <div className="fixed inset-0 z-[90] grid place-items-center bg-[#17140f]/45 p-4 backdrop-blur-sm" onClick={() => setInfo(null)}>
          <div role="dialog" aria-modal="true" aria-label={INFO[info].t} className="w-full max-w-[460px] rounded-[28px] bg-[#f7f3ec] p-7 shadow-2xl" onClick={(e) => e.stopPropagation()} style={{ animation: "vs-up .3s" }}>
            <div className="mb-5 flex items-center justify-between"><h3 className="text-[28px]" style={DISPLAY}>{INFO[info].t}</h3><button type="button" onClick={() => setInfo(null)} aria-label="Close" className="grid size-10 place-items-center rounded-full bg-black/5 hover:bg-black/10"><X className="size-5" /></button></div>
            <div className="text-[16px] leading-relaxed text-black/70">{INFO[info].body}</div>
          </div>
        </div>
      )}

      {/* Toast */}
      {toast && (
        <div key={toast + bag} className="fixed bottom-20 left-1/2 z-[85] flex -translate-x-1/2 items-center gap-2 whitespace-nowrap rounded-full bg-[#17140f] px-5 py-3 text-[15px] text-white shadow-xl md:bottom-8" style={{ animation: "vs-up .35s" }}>
          <span className="grid size-6 place-items-center rounded-full text-[#17140f]" style={{ background: mood.bg }}><Check className="size-3.5" /></span>{toast}
        </div>
      )}

      <SampleBadge site={site} />
    </div>
  );
}
