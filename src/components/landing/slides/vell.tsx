"use client";
/* eslint-disable react-hooks/refs -- refs (image cache, swap token, timers) are only read inside event handlers; the compiler cannot see that through the handler objects passed as props. */
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import {
  Briefcase, Check, ChevronDown, ChevronRight, CloudSun, Dices, Dumbbell, Heart, LayoutGrid, Moon,
  PartyPopper, Pencil, PersonStanding, Plus, Redo2, RotateCcw, Shirt, Shuffle, Undo2, Zap,
} from "lucide-react";

/* VELL — virtual styling studio. Everything is laid out on a 1600×900 stage scaled to fit the slide. */

const IMG = (file: string, w: number, q: number) =>
  "https://images.higgs.ai/?default=1&output=webp&url=" +
  encodeURIComponent("https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/" + file) + "&w=" + w + "&q=" + q;

const BG = IMG("hf_20261112_034551_6394b127-5366-40a8-9c82-3c416f1161f1.png", 2400, 85);

type Piece = [string, string, number];
type Group = "tops" | "bottoms" | "full" | "shoes" | "acc";
type Look = { name: string; cat: string; file: string; p: Record<Group, Piece[]> };
const L = (name: string, cat: string, file: string, tops: Piece[], bottoms: Piece[], full: Piece[], shoes: Piece[], acc: Piece[]): Look =>
  ({ name, cat, file, p: { tops, bottoms, full, shoes, acc } });

const LOOKS: Look[] = [
  L("Denim Maxi", "Everyday", "hf_20261112_034542_a6430ecf-9862-412c-8ef6-5745115bd78c.png",
    [["Ribbed crop tank", "Charcoal", 38]], [["Washed denim maxi skirt", "Light wash", 96]], [], [["Knee-high leather boots", "Black", 210]], [["Leather belt", "Black", 42], ["Gold hoops", "14k", 64]]),
  L("Cloud Set", "Everyday", "hf_20261112_034738_73282737-acc8-41e9-a822-96c663e27b6c.png",
    [["Half-zip sweatshirt", "Oat", 74]], [["Wide sweatpants", "Oat", 68]], [], [["Chunky sneakers", "White", 120]], [["Gold hoops", "14k", 64]]),
  L("Library Knit", "Everyday", "hf_20261112_034742_9a8a92fd-79ae-4163-9ffa-14ae2a68717f.png",
    [["Cable-knit cardigan", "Cream", 112], ["Cotton tee", "White", 24]], [["Pleated wide trousers", "Heather grey", 98]], [], [["Penny loafers", "Brown", 150]], []),
  L("Lilac Run", "Athletic", "hf_20261112_034735_4e352e03-ad2b-44d1-9fcf-4b5b9454dc55.png",
    [["Zip training jacket", "Lilac", 88], ["Sports crop top", "Lilac", 44]], [["High-rise leggings", "Lilac", 72]], [], [["Running sneakers", "White", 140]], []),
  L("Satin Night", "Sleep", "hf_20261112_034738_aeb8ea57-6399-4f3c-b54a-4a57d0bd971e.png",
    [["Satin pyjama shirt", "Powder blue", 66]], [["Satin pyjama trousers", "Powder blue", 58]], [], [["Fluffy slippers", "Ivory", 34]], []),
  L("Night Suit", "Formal", "hf_20261112_034736_aace5c5f-8c14-4b00-83ba-744dbad2e337.png",
    [["Oversized blazer", "Black", 240], ["Silk camisole", "Ivory", 82]], [["Straight suit trousers", "Black", 160]], [], [["Pointed heels", "Black", 190]], []),
  L("Sage Slip", "Party", "hf_20261112_034735_3d9fb69e-b4e0-49f7-a2d4-e592bd616c27.png",
    [], [], [["Satin slip midi dress", "Sage", 180]], [["Strappy sandals", "Silver", 130]], [["Fine chain necklace", "Silver", 56]]),
  L("Bomber Cargo", "Street", "hf_20261112_034740_3e3c5ad7-689b-46a2-8e09-c7d36a569b9c.png",
    [["Leather bomber", "Black", 260], ["Crop tee", "White", 22]], [["Parachute cargo pants", "Khaki", 94]], [], [["Platform sneakers", "Black", 150]], []),
];
const BIG = LOOKS.map((l) => IMG(l.file, 1000, 85));
const SMALL = LOOKS.map((l) => IMG(l.file, 360, 85));

const GROUPS: [Group, string][] = [["tops", "Tops"], ["bottoms", "Bottoms"], ["full", "Full body"], ["shoes", "Shoes"], ["acc", "Accessories"]];
const HOT: Record<Group, [number, number]> = { tops: [60, 24], full: [60, 38], bottoms: [38, 47], shoes: [40, 95], acc: [56, 14] };

const CHIPS: [string, typeof LayoutGrid][] = [["All", LayoutGrid], ["Everyday", Shirt], ["Athletic", Dumbbell], ["Sleep", Moon], ["Formal", Briefcase], ["Party", PartyPopper], ["Street", Zap]];
const TABS = ["DNA", "BODY", "STYLE", "PERSONALITY", "STORY"] as const;
type Tab = (typeof TABS)[number];
const MENU = ["Face", "Hair", "Makeup", "Body", "Outfits", "Accessories", "Tattoos", "Details"];

const IDS = [
  { name: "Han Seo-yeon", age: 23, city: "Seoul", temp: 14 },
  { name: "Kim Ha-eun", age: 22, city: "Busan", temp: 17 },
  { name: "Yoon Ji-woo", age: 25, city: "Seoul", temp: 12 },
  { name: "Park Min-ji", age: 24, city: "Incheon", temp: 13 },
  { name: "Lee Soo-ah", age: 21, city: "Daegu", temp: 15 },
];

const FILTERS = [
  { name: "Daylight", grade: "none", tint: "transparent" },
  { name: "Soft Film", grade: "contrast(.92) saturate(.85) brightness(1.06)", tint: "linear-gradient(180deg, rgba(255,226,214,.35), rgba(180,200,220,.35))" },
  { name: "Cool Studio", grade: "saturate(.9) brightness(1.06) contrast(1.04)", tint: "linear-gradient(180deg, rgba(150,190,255,.55), rgba(200,220,255,.3))" },
  { name: "Blue Hour", grade: "brightness(.82) contrast(1.1) saturate(1.1)", tint: "linear-gradient(180deg, rgba(70,60,170,.75), rgba(150,90,170,.55))" },
  { name: "Mono", grade: "grayscale(1) contrast(1.12) brightness(1.03)", tint: "transparent" },
  { name: "Golden Hour", grade: "saturate(1.1) brightness(1.02)", tint: "linear-gradient(180deg, rgba(255,180,90,.6), rgba(255,140,80,.4))" },
];

type TuneCfg = { swatches?: string[]; sliders?: [string, number][]; presets?: string[]; multi?: string[] };
const TUNE: Record<string, TuneCfg> = {
  Face: { sliders: [["Smile", 35], ["Jawline", 50], ["Freckles", 10]], presets: ["Soft", "Defined", "Natural", "Sculpted"] },
  Hair: { swatches: ["#14110f", "#3b2a20", "#6b4a35", "#a07c5a", "#d9c3a1"], sliders: [["Volume", 60], ["Shine", 70]], presets: ["High bun", "Low bun", "Long straight", "Bob", "Ponytail"] },
  Makeup: { swatches: ["#e8b4a8", "#d98c8c", "#b5525e", "#8e3c4a"], sliders: [["Blush", 30], ["Lip tint", 45], ["Glow", 55]], presets: ["No-makeup", "Glass skin", "Soft glam", "Editorial"] },
  Accessories: { multi: ["Gold hoops", "Silver chain", "Shoulder bag", "Sunglasses", "Watch", "Hair clip"] },
  Tattoos: { sliders: [["Opacity", 40]], presets: ["None", "Fine line", "Floral", "Script", "Minimal dots"] },
  Details: { sliders: [["Skin texture", 70], ["Fabric detail", 80], ["Lighting softness", 60]], presets: ["Studio", "Natural", "Cinematic"] },
};
type TuneState = { swatch: number; vals: Record<string, number>; preset: string; multi: string[] };
const initTune = (): Record<string, TuneState> =>
  Object.fromEntries(Object.entries(TUNE).map(([k, c]) => [k, {
    swatch: 0, vals: Object.fromEntries((c.sliders ?? []).map(([n, v]) => [n, v])), preset: c.presets?.[0] ?? "", multi: k === "Accessories" ? ["Gold hoops"] : [],
  }]));

const TRAITS = ["Curious", "Bold", "Calm", "Witty", "Romantic", "Driven", "Playful", "Gentle", "Creative", "Loyal"];
const AXES = ["Openness", "Energy", "Warmth", "Focus", "Humour"];
const POSTURES = ["Relaxed", "Confident", "Editorial"];
const FRAMES = ["Full", "Mid", "Portrait"] as const;
const FRAME_T: Record<(typeof FRAMES)[number], string> = { Full: "none", Mid: "translateY(345px) scale(1.5)", Portrait: "translateY(940px) scale(2.4)" };

type S = { look: number; grade: number; real: number; height: number; build: number };
const DEF: S = { look: 0, grade: 0, real: 75, height: 168, build: 50 };

const rnd = (n: number) => (Math.random() * n) | 0;
const stamp = () => Date.now();
const realK = (v: number) => Math.max(0, (80 - v) / 80);
const face = (look: number, size: number): CSSProperties => {
  const s = size / 360;
  return { backgroundImage: `url("${BIG[look]}")`, backgroundSize: `${1360 * s}px ${2048 * s}px`, backgroundPosition: `${-500 * s}px ${-46 * s}px`, backgroundRepeat: "no-repeat" };
};

const CSS = `
.vell{--glass:rgba(38,36,40,.30);--glass-2:rgba(255,255,255,.10);--line:rgba(255,255,255,.30);--ink:#fff;--ink-2:rgba(255,255,255,.72);--ink-3:rgba(255,255,255,.5);--glow:0 0 0 1px rgba(255,255,255,.85),0 0 18px rgba(255,255,255,.35);--bx:0px;--by:0px;--mx:0px;font-family:var(--l-figtree),system-ui,sans-serif;color:var(--ink);user-select:none;-webkit-user-select:none}
.vell .glass{position:absolute;background:var(--glass);border:1px solid var(--line);border-radius:22px;backdrop-filter:blur(22px) saturate(140%);-webkit-backdrop-filter:blur(22px) saturate(140%);box-shadow:inset 0 1px 0 rgba(255,255,255,.35),0 18px 40px -18px rgba(0,0,0,.35)}
.vell .pill-on{box-shadow:var(--glow);background:rgba(255,255,255,.14)}
.vell button{cursor:pointer;color:inherit;font:inherit}
.vell .hd{font-size:17px;letter-spacing:.08em;text-transform:uppercase;font-weight:500}
.vell .note{font-size:12px;color:var(--ink-3)}
.vell input[type=range]{-webkit-appearance:none;appearance:none;width:100%;height:4px;border-radius:4px;background:linear-gradient(90deg,#fff var(--p),rgba(255,255,255,.22) var(--p));outline:none;cursor:pointer}
.vell input[type=range]::-webkit-slider-thumb{-webkit-appearance:none;width:22px;height:22px;border-radius:50%;background:#fff;box-shadow:0 0 14px rgba(255,255,255,.7)}
.vell input[type=range]::-moz-range-thumb{width:22px;height:22px;border:0;border-radius:50%;background:#fff;box-shadow:0 0 14px rgba(255,255,255,.7)}
@keyframes v-reveal{from{clip-path:inset(0 0 100% 0)}to{clip-path:inset(0)}}
@keyframes v-scan{0%{top:0;opacity:1}92%{opacity:1}100%{top:100%;opacity:0}}
@keyframes v-breath{0%,100%{transform:scaleY(1)}50%{transform:scaleY(1.006)}}
@keyframes v-ping{0%{transform:scale(1);opacity:.7}80%,100%{transform:scale(2.2);opacity:0}}
@keyframes v-in{from{opacity:0;transform:translateY(14px) scale(.96)}to{opacity:1;transform:none}}
@keyframes v-toast{0%{opacity:0;transform:translate(-50%,-14px) scale(.9)}60%{opacity:1;transform:translate(-50%,3px) scale(1.02)}100%{opacity:1;transform:translate(-50%,0) scale(1)}}
@keyframes v-shine{from{transform:translateX(-120%) skewX(-20deg)}to{transform:translateX(320%) skewX(-20deg)}}
@keyframes v-fly{to{left:var(--tl);top:var(--tt);width:72px;height:104px;opacity:.9;border-radius:10px}}
@keyframes v-pop{0%{transform:scale(.6);opacity:0}70%{transform:scale(1.08);opacity:1}100%{transform:scale(1)}}
@keyframes v-spin{to{transform:rotate(360deg)}}
@keyframes v-caret{50%{opacity:0}}
@media (prefers-reduced-motion:reduce){.vell *{animation-duration:1ms!important;transition-duration:1ms!important}}
`;

function Slider({ label, value, min = 0, max = 100, onChange, onStart, suffix = "" }: { label: string; value: number; min?: number; max?: number; onChange: (v: number) => void; onStart?: () => void; suffix?: string }) {
  const p = ((value - min) / (max - min)) * 100;
  return (
    <label className="block">
      <span className="flex justify-between text-[13px]" style={{ color: "var(--ink-2)" }}><span>{label}</span><span className="tabular-nums" style={{ color: "#fff" }}>{value}{suffix}</span></span>
      <input type="range" min={min} max={max} value={value} aria-label={label} onPointerDown={onStart} onKeyDown={onStart}
        onChange={(e) => onChange(+e.target.value)} className="mt-2.5" style={{ ["--p" as string]: `${p}%` } as CSSProperties} />
    </label>
  );
}

function Chip({ on, children, onClick }: { on: boolean; children: ReactNode; onClick: () => void }) {
  return (
    <button onClick={onClick} className={`rounded-full px-3.5 py-1.5 text-[13px] transition ${on ? "pill-on" : ""}`} style={{ border: on ? undefined : "1px solid var(--line)", background: on ? undefined : "var(--glass-2)" }}>{children}</button>
  );
}

/* Bio that types itself 2 characters every 22 ms. Remounted (keyed) to start over. */
function Story({ text, active }: { text: string; active: boolean }) {
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!active) return;
    const id = setInterval(() => setN((v) => (v >= text.length ? v : v + 2)), 22);
    return () => clearInterval(id);
  }, [active, text]);
  return (
    <p className="mt-5 text-[15.5px] leading-[1.6]" style={{ color: "var(--ink-2)" }}>
      {text.slice(0, n)}<span className="ml-0.5 inline-block h-[1.05em] w-[2px] translate-y-[3px] bg-white" style={{ animation: "v-caret 1s steps(1) infinite" }} />
    </p>
  );
}

/* DNA helix drawn into an SVG; the loop only runs while the view is visible and the slide active. */
function Helix({ run }: { run: boolean }) {
  const svg = useRef<SVGSVGElement>(null);
  useEffect(() => {
    const el = svg.current;
    if (!el) return;
    const rungs = Array.from(el.querySelectorAll<SVGGElement>("g[data-r]"));
    let t = 0, raf = 0;
    const draw = () => {
      rungs.forEach((g, i) => {
        const s = Math.sin(i * 0.42 + t);
        const y1 = 60 + s * 38, y2 = 60 - s * 38;
        const [ln, a, b] = Array.from(g.children) as SVGElement[];
        ln.setAttribute("y1", String(y1)); ln.setAttribute("y2", String(y2));
        a.setAttribute("cy", String(y1)); b.setAttribute("cy", String(y2));
        const front = Math.cos(i * 0.42 + t);
        a.setAttribute("r", String(3 + front)); b.setAttribute("r", String(3 - front));
        a.setAttribute("opacity", String(0.55 + front * 0.45)); b.setAttribute("opacity", String(0.55 - front * 0.45));
      });
    };
    draw();
    if (!run || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const loop = () => { t += 0.03; draw(); raf = requestAnimationFrame(loop); };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [run]);
  return (
    <svg ref={svg} width={300} height={120} viewBox="0 0 300 120" className="mx-auto mt-4 block">
      {Array.from({ length: 26 }, (_, i) => (
        <g key={i} data-r>
          <line x1={13 + i * 11} x2={13 + i * 11} y1={60} y2={60} stroke="rgba(255,255,255,.35)" strokeWidth={1} />
          <circle cx={13 + i * 11} cy={60} r={3} fill="#fff" />
          <circle cx={13 + i * 11} cy={60} r={3} fill="#d6e2ff" />
        </g>
      ))}
    </svg>
  );
}

export function VellSlide({ active }: { active: boolean }) {
  const root = useRef<HTMLDivElement>(null);
  const imgs = useRef<HTMLImageElement[]>([]);
  const token = useRef(0);
  const figSeq = useRef(0);
  const timers = useRef<number[]>([]);
  const toastT = useRef(0);

  const [scale, setScale] = useState(1);
  const [hist, setHist] = useState<{ past: S[]; cur: S; fut: S[] }>({ past: [], cur: DEF, fut: [] });
  const cur = hist.cur;
  const [figs, setFigs] = useState<{ id: number; look: number; anim: boolean }[]>([{ id: 0, look: 0, anim: false }]);
  const [scanKey, setScanKey] = useState(0);
  const [tab, setTab] = useState<Tab>("STYLE");
  const [menu, setMenu] = useState("Outfits");
  const [frame, setFrame] = useState<(typeof FRAMES)[number]>("Full");
  const [posture, setPosture] = useState("Relaxed");
  const [ident, setIdent] = useState(0);
  const [name, setName] = useState(IDS[0].name);
  const [scramble, setScramble] = useState<string | null>(null);
  const [shuffleTurn, setShuffleTurn] = useState(0);
  const [cat, setCat] = useState("All");
  const [layoutCat, setLayoutCat] = useState("All");
  const [favs, setFavs] = useState<number[]>([]);
  const [openGroup, setOpenGroup] = useState<Group | null>("tops");
  const [cart, setCart] = useState<string[]>([]);
  const [tune, setTune] = useState(initTune);
  const [traits, setTraits] = useState(["Curious", "Creative", "Gentle"]);
  const [openness, setOpenness] = useState(72);
  const [energy, setEnergy] = useState(58);
  const [storyKey, setStoryKey] = useState(0);
  const [filterOpen, setFilterOpen] = useState(false);
  const [lib, setLib] = useState<number[]>([]);
  const [drawer, setDrawer] = useState(false);
  const [flyer, setFlyer] = useState<{ look: number; key: number; slot: number } | null>(null);
  const [shine, setShine] = useState(0);
  const [roulette, setRoulette] = useState<number | null>(null);
  const [diceSpin, setDiceSpin] = useState(0);
  const [toast, setToast] = useState<{ msg: string; id: number } | null>(null);

  // Preload all stage cut-outs; fit the 1600×900 stage into the slide.
  useEffect(() => {
    imgs.current = BIG.map((src) => { const im = new Image(); im.crossOrigin = "anonymous"; im.src = src; return im; });
    const el = root.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setScale(Math.min(e.contentRect.width / 1600, (e.contentRect.height - 120) / 900)));
    ro.observe(el);
    const ts = timers.current, tok = token, tt = toastT;
    return () => { ro.disconnect(); ts.forEach(clearTimeout); clearTimeout(tt.current); tok.current++; };
  }, []);

  const later = (fn: () => void, ms: number) => { timers.current.push(window.setTimeout(fn, ms)); };
  const say = (msg: string) => {
    clearTimeout(toastT.current);
    setToast({ msg, id: stamp() });
    toastT.current = window.setTimeout(() => setToast(null), 1800);
  };

  const showLook = async (i: number) => {
    const my = ++token.current;
    const im = imgs.current[i];
    if (im) { try { await im.decode(); } catch { /* show anyway */ } }
    if (my !== token.current) return;
    const id = ++figSeq.current;
    setFigs((f) => [...f, { id, look: i, anim: true }]);
    setScanKey(id);
  };
  const rescan = () => setScanKey((k) => k + 1000);

  const commit = (next: S) => {
    setHist((h) => ({ past: [...h.past, h.cur].slice(-60), cur: next, fut: [] }));
    if (next.look !== cur.look) void showLook(next.look);
  };
  // Live updates while dragging a slider: checkpoint on pointer down, then edit in place.
  const checkpoint = () => setHist((h) => ({ past: [...h.past, h.cur].slice(-60), cur: h.cur, fut: [] }));
  const live = (patch: Partial<S>) => setHist((h) => ({ ...h, cur: { ...h.cur, ...patch } }));
  const undo = () => {
    if (!hist.past.length) return;
    const prev = hist.past[hist.past.length - 1];
    setHist({ past: hist.past.slice(0, -1), cur: prev, fut: [cur, ...hist.fut] });
    if (prev.look !== cur.look) void showLook(prev.look);
  };
  const redo = () => {
    if (!hist.fut.length) return;
    const nx = hist.fut[0];
    setHist({ past: [...hist.past, cur], cur: nx, fut: hist.fut.slice(1) });
    if (nx.look !== cur.look) void showLook(nx.look);
  };
  const pickLook = (i: number) => { if (i === cur.look) rescan(); else commit({ ...cur, look: i }); };

  const toggleFav = (i: number) => setFavs((f) => (f.includes(i) ? f.filter((x) => x !== i) : [...f, i]));

  const chooseCat = (c: string) => {
    setCat(c);
    later(() => setLayoutCat(c), 300);
  };

  const shuffle = () => {
    const nextI = (ident + 1) % IDS.length;
    setShuffleTurn((t) => t + 1);
    const target = IDS[nextI].name;
    const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz-";
    for (let f = 0; f < 14; f++) {
      later(() => setScramble(Array.from(target, (ch, j) => (ch === " " || j < (f / 14) * target.length ? ch : chars[rnd(chars.length)])).join("")), f * 32);
    }
    later(() => { setScramble(null); setIdent(nextI); setName(target); }, 14 * 32);
  };
  const reseed = () => { shuffle(); rescan(); };

  const randomize = () => {
    setDiceSpin((d) => d + 1);
    setTab("STYLE"); setMenu("Outfits"); setCat("All"); setLayoutCat("All");
    const pick = rnd(LOOKS.length);
    let t = 0;
    for (let s = 0; s < 12; s++) {
      t += 50 + 8 * s;
      const idx = s === 11 ? pick : rnd(LOOKS.length);
      later(() => setRoulette(idx), t);
    }
    later(() => {
      setRoulette(null);
      commit({ ...cur, look: pick, grade: rnd(4), real: 55 + rnd(45) });
      say(`Randomized · ${LOOKS[pick].name}`);
    }, t + 120);
  };

  const save = () => {
    setShine((s) => s + 1);
    setDrawer(true);
    setFlyer({ look: cur.look, key: stamp(), slot: lib.length });
  };

  const reset = () => {
    commit({ ...DEF });
    setFrame("Full");
    say("Reset to default");
  };

  const cyclePose = () => setFrame((f) => FRAMES[(FRAMES.indexOf(f) + 1) % FRAMES.length]);

  const onKey = (e: React.KeyboardEvent) => {
    e.stopPropagation();
    const t = e.target as HTMLElement;
    if (t.isContentEditable) return;
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "z") {
      e.preventDefault();
      if (e.shiftKey) redo(); else undo();
    }
  };

  const onMove = (e: React.PointerEvent) => {
    const el = root.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width) * 2 - 1, y = ((e.clientY - r.top) / r.height) * 2 - 1;
    el.style.setProperty("--bx", `${-x * 22}px`);
    el.style.setProperty("--by", `${-y * 12}px`);
    el.style.setProperty("--mx", `${x * 10}px`);
  };

  const view = tab === "DNA" ? "dna" : tab === "BODY" ? "body" : tab === "PERSONALITY" ? "personality" : tab === "STORY" ? "story"
    : menu === "Outfits" ? "outfits" : menu === "Body" ? "body" : "tune";
  const look = LOOKS[cur.look];
  const k = realK(cur.real);
  const realModel = `saturate(${1 + k * 0.9}) contrast(${1 + k * 0.25}) blur(${k * 1.4}px) brightness(${1 + k * 0.05})`;
  const realBg = `blur(${k * 5}px) saturate(${1 + k * 0.5})`;
  const filt = FILTERS[cur.grade];
  const id = IDS[ident];
  const seed = `VL-0${400 + ident * 37}-KR`;
  const styleTab = tab === "STYLE";

  const axisVals = AXES.map((_, a) => {
    if (a === 0) return openness;
    if (a === 1) return energy;
    const h = traits.reduce((s, tr) => s + (TRAITS.indexOf(tr) + 1) * (a + 3) * 17, 0);
    return 30 + (h % 65);
  });
  const radarPt = (a: number, v: number) => {
    const ang = (-90 + a * 72) * (Math.PI / 180), r = (78 * v) / 100;
    return [125 + Math.cos(ang) * r, 112 + Math.sin(ang) * r];
  };
  const bio = `${name} is ${cur.height} cm of ${traits[0]?.toLowerCase() ?? "curious"} energy from ${id.city}. Mornings start with a long walk along the river in her ${look.name} look; friends call her ${traits[1]?.toLowerCase() ?? "creative"} and a little ${traits[2]?.toLowerCase() ?? "gentle"}. She collects film cameras, keeps a sketchbook of strangers' outfits, and is saving for a studio of her own.`;

  const viewStyle = (v: string): CSSProperties => ({
    position: "absolute", inset: 0, padding: "22px 24px", overflowY: "auto", transition: "opacity .45s ease, transform .45s cubic-bezier(.2,.8,.2,1)",
    opacity: view === v ? 1 : 0, transform: view === v ? "none" : "translateX(30px)", pointerEvents: view === v ? "auto" : "none",
  });
  const visibleCards = LOOKS.map((l, i) => ({ l, i })).filter(({ l }) => layoutCat === "All" || l.cat === layoutCat || cat === "All" || l.cat === cat);

  const tabW = (720 - 12) / TABS.length;

  return (
    <div ref={root} className="vell absolute inset-0 overflow-hidden outline-none" style={{ background: "#cfd2d4" }} onKeyDown={onKey} onPointerMove={onMove}
      onWheel={(e) => e.stopPropagation()}>
      <style>{CSS}</style>

      {/* Scene */}
      <div className="absolute" style={{ inset: "-3%", filter: filt.grade === "none" ? undefined : filt.grade, transition: "filter .9s" }}>
        <div className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: `url("${BG}")`, transform: "translate3d(var(--bx),var(--by),0) scale(1.04)", transition: "transform .6s cubic-bezier(.2,.8,.2,1), filter .6s", filter: realBg }} />
        <div className="absolute inset-0" style={{ background: filt.tint, mixBlendMode: "soft-light", transition: "background .9s" }} />
      </div>
      <div className="pointer-events-none absolute inset-0" style={{ background: "radial-gradient(120% 90% at 50% 45%, transparent 55%, rgba(20,18,22,.38)), linear-gradient(180deg, rgba(20,18,22,.28), transparent 18%, transparent 78%, rgba(20,18,22,.35))" }} />

      {/* Stage */}
      <div className="absolute left-1/2 top-[calc(50%-2px)]" style={{ width: 1600, height: 900, marginLeft: -800, marginTop: -450, transform: `scale(${scale})` }}>
        {/* Model */}
        <div className="absolute" style={{ left: 800, marginLeft: -220, top: 72, width: 440, height: 663, transformOrigin: "50% 100%", transform: FRAME_T[frame], transition: "transform 1s cubic-bezier(.65,0,.2,1)" }}>
          <div className="absolute left-1/2 -translate-x-1/2 rounded-[50%]" style={{ bottom: -6, width: 300, height: 34, background: "radial-gradient(closest-side, rgba(30,28,26,.55), transparent)", filter: "blur(4px)" }} />
          <div className="absolute inset-0" style={{ transform: `translate3d(var(--mx),0,0) scaleX(${1 + ((cur.build - 50) / 50) * 0.07}) scaleY(${1 + ((cur.height - 168) / 168) * 0.9})`, transformOrigin: "50% 100%", transition: "transform .7s cubic-bezier(.2,.8,.2,1)" }}>
            <div className="absolute inset-0" style={{ transformOrigin: "50% 100%", animation: "v-breath 5.5s ease-in-out infinite", animationPlayState: active ? "running" : "paused" }}>
              {figs.map((f) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img key={f.id} src={BIG[f.look]} alt={f.id === figs[figs.length - 1].id ? `Model wearing ${LOOKS[f.look].name}` : ""} draggable={false}
                  className="absolute inset-0 size-full object-contain object-bottom"
                  style={{ filter: realModel, transition: "filter .6s", animation: f.anim ? "v-reveal 1.05s cubic-bezier(.7,0,.25,1) both" : undefined }}
                  onAnimationEnd={() => setFigs((all) => all.filter((x) => x.id >= f.id))} />
              ))}
            </div>
          </div>
          {scanKey > 0 && (
            <div key={scanKey} className="pointer-events-none absolute" style={{ left: "-10%", right: "-10%", height: 2, top: 0, opacity: 0, background: "linear-gradient(90deg, transparent, #fff 20%, #fff 80%, transparent)", boxShadow: "0 0 22px 6px rgba(255,255,255,.55), 0 0 60px 18px rgba(214,226,255,.35)", animation: "v-scan 1.05s cubic-bezier(.7,0,.25,1) forwards" }} />
          )}
          {/* Hotspots */}
          {frame === "Full" && GROUPS.filter(([g]) => look.p[g].length).map(([g]) => {
            const [x, y] = HOT[g];
            const p = look.p[g][0];
            return (
              <button key={g} aria-label={`${p[0]}, ${p[1]}, $${p[2]}`} onClick={() => { setTab("STYLE"); setMenu("Outfits"); setOpenGroup(g); }}
                className="group absolute grid size-[26px] -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border border-white transition-transform hover:scale-[1.18]"
                style={{ left: `${x}%`, top: `${y}%`, background: "rgba(255,255,255,.25)" }}>
                <span className="absolute inset-0 rounded-full border border-white" style={{ animation: "v-ping 2.4s ease-out infinite" }} />
                <span className="size-[6px] rounded-full bg-white" />
                <span className="pointer-events-none absolute left-[34px] top-1/2 -translate-y-1/2 whitespace-nowrap rounded-full px-3 py-1.5 text-[12px] opacity-0 transition group-hover:opacity-100" style={{ background: "rgba(20,18,22,.6)", backdropFilter: "blur(12px)", border: "1px solid var(--line)" }}>
                  {p[0]} · {p[1]} · ${p[2]}
                </span>
              </button>
            );
          })}
        </div>

        {/* Tabs */}
        <div className="glass" style={{ left: 410, top: 22, width: 720, height: 54, borderRadius: 30, padding: 6 }} role="tablist">
          <div className="pill-on absolute rounded-full" style={{ top: 6, bottom: 6, left: 6, width: tabW, transform: `translateX(${TABS.indexOf(tab) * tabW}px)`, transition: "transform .55s cubic-bezier(.7,0,.2,1)" }} />
          <div className="relative flex h-full">
            {TABS.map((t) => (
              <button key={t} role="tab" aria-selected={tab === t} onClick={() => setTab(t)} className="flex-1 text-[13px] font-medium tracking-[.14em]" style={{ color: tab === t ? "#fff" : "var(--ink-2)" }}>{t}</button>
            ))}
          </div>
        </div>

        {/* Profile */}
        <div className="glass flex items-center gap-4" style={{ left: 24, top: 96, width: 476, height: 124, padding: 13 }}>
          <div className="shrink-0 rounded-[18px]" style={{ width: 98, height: 98, ...face(cur.look, 98), backgroundColor: "rgba(255,255,255,.15)" }} />
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              {scramble !== null ? (
                <span className="truncate text-[28px] font-light leading-tight">{scramble}</span>
              ) : (
                <span key={name} contentEditable suppressContentEditableWarning spellCheck={false} className="truncate rounded-md text-[28px] font-light leading-tight outline-none focus:bg-white/10"
                  onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); e.currentTarget.blur(); } }}
                  onBlur={(e) => { const v = (e.currentTarget.textContent ?? "").trim(); if (v && v !== name) { setName(v); say("Name updated"); } else e.currentTarget.textContent = name; }}>
                  {name}
                </span>
              )}
              <button aria-label="Edit name" className="opacity-70 hover:opacity-100" onClick={(e) => { const s = e.currentTarget.previousElementSibling as HTMLElement | null; s?.focus(); }}><Pencil className="size-4" /></button>
              <button aria-label="Shuffle identity" className="ml-auto opacity-80 hover:opacity-100" onClick={shuffle} style={{ transform: `rotate(${shuffleTurn * 180}deg)`, transition: "transform .5s cubic-bezier(.7,0,.2,1)" }}><Shuffle className="size-[18px]" /></button>
            </div>
            <div className="mt-1.5 flex items-center gap-2 text-[14px]" style={{ color: "var(--ink-2)" }}>
              <span>{id.age}</span><span className="opacity-50">|</span><span>{id.city}, KR</span><span className="opacity-50">|</span>
              <span className="group relative inline-flex items-center gap-1"><CloudSun className="size-4" /> {id.temp}°C
                <span className="pointer-events-none absolute left-1/2 top-full mt-2 -translate-x-1/2 whitespace-nowrap rounded-full px-3 py-1 text-[11.5px] opacity-0 transition group-hover:opacity-100" style={{ background: "rgba(20,18,22,.6)", border: "1px solid var(--line)" }}>Overcast · soft daylight</span>
              </span>
            </div>
            <div className="mt-1 font-mono text-[11px] tracking-wider" style={{ color: "var(--ink-3)", fontFamily: "var(--l-mono), monospace" }}>{seed}</div>
          </div>
        </div>

        {/* Style menu */}
        <div className="glass" style={{ left: 24, top: 236, width: 172, height: 470, padding: 10, transform: styleTab ? "none" : "translateX(-240px)", opacity: styleTab ? 1 : 0, transition: "transform .55s cubic-bezier(.7,0,.2,1), opacity .4s", pointerEvents: styleTab ? "auto" : "none" }}>
          <div className="pill-on absolute rounded-[14px]" style={{ left: 10, right: 10, top: 10, height: 54, transform: `translateY(${MENU.indexOf(menu) * 56.25}px)`, transition: "transform .45s cubic-bezier(.7,0,.2,1)" }} />
          {MENU.map((m) => (
            <button key={m} onClick={() => setMenu(m)} className="relative block w-full px-4 text-left text-[15px]" style={{ height: 56.25, color: menu === m ? "#fff" : "var(--ink-2)" }}>{m}</button>
          ))}
        </div>
        <button className="glass flex items-center justify-center gap-2.5 text-[14px] font-medium tracking-[.12em]" onClick={randomize}
          style={{ left: 24, top: 722, width: 220, height: 52, borderRadius: 26, transform: styleTab ? "none" : "translateX(-260px)", opacity: styleTab ? 1 : 0, transition: "transform .55s cubic-bezier(.7,0,.2,1), opacity .4s", pointerEvents: styleTab ? "auto" : "none" }}>
          <Dices className="size-5" style={{ transform: `rotate(${diceSpin * 360}deg)`, transition: "transform .8s cubic-bezier(.7,0,.2,1)" }} /> RANDOMIZE
        </button>

        {/* Right panel */}
        <div className="glass overflow-hidden" style={{ left: 1112, top: 96, width: 464, height: 680 }}>
          {/* Outfits */}
          <div style={viewStyle("outfits")}>
            <div className="flex items-baseline justify-between"><div className="hd">Outfits</div><div className="note">{LOOKS.length} looks</div></div>
            <div className="mt-4 flex justify-between">
              {CHIPS.map(([c, Icon]) => (
                <button key={c} onClick={() => chooseCat(c)} className="flex w-[54px] flex-col items-center gap-1.5 text-[11px]" style={{ color: cat === c ? "#fff" : "var(--ink-3)" }}>
                  <span className={`grid size-12 place-items-center rounded-[14px] transition ${cat === c ? "pill-on" : ""}`} style={{ border: cat === c ? undefined : "1px solid var(--line)", background: cat === c ? undefined : "var(--glass-2)" }}><Icon className="size-[18px]" /></span>{c}
                </button>
              ))}
            </div>
            <div className="mt-4 grid grid-cols-4 gap-[10px]">
              {visibleCards.map(({ l, i }, n) => {
                const on = cat === "All" || l.cat === cat;
                const lit = roulette !== null ? roulette === i : cur.look === i;
                return (
                  <button key={`${i}-${cat}`} onClick={() => pickLook(i)} onDoubleClick={() => toggleFav(i)} aria-label={`${l.name} look`}
                    className="group relative overflow-hidden rounded-[14px] transition duration-300 hover:-translate-y-[3px]"
                    style={{ height: 142, background: "rgba(255,255,255,.14)", boxShadow: lit ? "var(--glow)" : "inset 0 0 0 1px rgba(255,255,255,.18)", opacity: on ? 1 : 0, transform: on ? undefined : "scale(.85)", animation: on ? `v-in .45s ${n * 45}ms cubic-bezier(.2,.8,.2,1) both` : undefined }}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={SMALL[i]} alt="" draggable={false} className="absolute inset-0 size-full object-cover object-top transition duration-500 group-hover:scale-[1.06]" />
                    <span className="absolute inset-x-1.5 bottom-1.5 truncate rounded-full px-2 py-0.5 text-center text-[10.5px] opacity-0 transition group-hover:opacity-100" style={{ background: "rgba(20,18,22,.55)" }}>{l.name}</span>
                    {favs.includes(i) && <span className="absolute right-1.5 top-1.5 grid size-5 place-items-center rounded-full" style={{ background: "rgba(20,18,22,.55)" }}><Heart className="size-3 fill-white" /></span>}
                  </button>
                );
              })}
            </div>
            <div className="mt-5" style={{ borderTop: "1px solid rgba(255,255,255,.18)" }}>
              {GROUPS.map(([g, label]) => {
                const items = look.p[g];
                const open = openGroup === g;
                return (
                  <div key={g} style={{ borderBottom: "1px solid rgba(255,255,255,.18)" }}>
                    <button onClick={() => setOpenGroup(open ? null : g)} className="flex w-full items-center justify-between py-3 text-[13px] tracking-[.14em]">
                      <span>{label.toUpperCase()} <span style={{ color: "var(--ink-3)" }}>· {items.length}</span></span>
                      <ChevronDown className="size-4 transition-transform" style={{ transform: open ? "rotate(180deg)" : "none" }} />
                    </button>
                    <div className="grid transition-[grid-template-rows] duration-[400ms]" style={{ gridTemplateRows: open ? "1fr" : "0fr" }}>
                      <div className="overflow-hidden">
                        {items.length === 0 && <div className="pb-3 text-[13px]" style={{ color: "var(--ink-3)" }}>Nothing in this look</div>}
                        {items.map(([pn, col, price], j) => {
                          const key = `${cur.look}-${g}-${j}`;
                          const inCart = cart.includes(key);
                          return (
                            <div key={key} className="flex items-center gap-3 pb-3 text-[13.5px]">
                              <span className="min-w-0 flex-1 truncate">{pn} <span style={{ color: "var(--ink-3)" }}>· {col}</span></span>
                              <span className="tabular-nums">${price}</span>
                              <button aria-label={inCart ? `Remove ${pn} from cart` : `Add ${pn} to cart`}
                                onClick={() => { setCart((c) => (inCart ? c.filter((x) => x !== key) : [...c, key])); if (!inCart) say("Added to cart"); }}
                                className={`grid size-7 place-items-center rounded-full transition ${inCart ? "pill-on" : ""}`} style={{ border: inCart ? undefined : "1px solid var(--line)" }}>
                                {inCart ? <Check className="size-3.5" /> : <Plus className="size-3.5" />}
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Tune */}
          <div style={viewStyle("tune")}>
            {TUNE[menu] && (() => {
              const cfg = TUNE[menu], st = tune[menu];
              const upd = (patch: Partial<TuneState>) => setTune((t) => ({ ...t, [menu]: { ...t[menu], ...patch } }));
              return (
                <>
                  <div className="flex items-baseline justify-between"><div className="hd">{menu}</div><div className="note">Fine-tune the details</div></div>
                  {cfg.swatches && (
                    <div className="mt-6"><div className="text-[13px]" style={{ color: "var(--ink-2)" }}>Colour</div>
                      <div className="mt-3 flex gap-3">
                        {cfg.swatches.map((c, j) => (
                          <button key={c} aria-label={`Colour ${c}`} onClick={() => { upd({ swatch: j }); rescan(); }} className="size-9 rounded-full transition"
                            style={{ background: c, boxShadow: st.swatch === j ? "var(--glow)" : "inset 0 0 0 1px rgba(255,255,255,.4)" }} />
                        ))}
                      </div>
                    </div>
                  )}
                  {cfg.presets && (
                    <div className="mt-6"><div className="text-[13px]" style={{ color: "var(--ink-2)" }}>Presets</div>
                      <div className="mt-3 flex flex-wrap gap-2">
                        {cfg.presets.map((p) => <Chip key={p} on={st.preset === p} onClick={() => { upd({ preset: p }); rescan(); say(`${menu}: ${p}`); }}>{p}</Chip>)}
                      </div>
                    </div>
                  )}
                  {cfg.multi && (
                    <div className="mt-6"><div className="text-[13px]" style={{ color: "var(--ink-2)" }}>Pick any</div>
                      <div className="mt-3 flex flex-wrap gap-2">
                        {cfg.multi.map((p) => <Chip key={p} on={st.multi.includes(p)} onClick={() => { upd({ multi: st.multi.includes(p) ? st.multi.filter((x) => x !== p) : [...st.multi, p] }); rescan(); }}>{p}</Chip>)}
                      </div>
                    </div>
                  )}
                  <div className="mt-7 space-y-6">
                    {(cfg.sliders ?? []).map(([n]) => (
                      <Slider key={n} label={n} value={st.vals[n]} onChange={(v) => upd({ vals: { ...st.vals, [n]: v } })} onStart={rescan} />
                    ))}
                  </div>
                </>
              );
            })()}
          </div>

          {/* DNA */}
          <div style={viewStyle("dna")}>
            <div className="flex items-baseline justify-between"><div className="hd">DNA</div><div className="note">Identity seed</div></div>
            <Helix run={active && view === "dna"} />
            <div className="mt-5">
              {[["Seed", seed], ["Heritage", "Korean"], ["Age", String(id.age)], ["Eye colour", "Dark brown"], ["Hair", "Black · high bun"]].map(([a, b]) => (
                <div key={a} className="flex justify-between py-3 text-[14px]" style={{ borderBottom: "1px solid rgba(255,255,255,.18)" }}><span style={{ color: "var(--ink-2)" }}>{a}</span><span>{b}</span></div>
              ))}
            </div>
            <button onClick={reseed} className="mt-6 w-full rounded-full py-3 text-[13px] font-medium tracking-[.14em]" style={{ border: "1px solid rgba(255,255,255,.7)", boxShadow: "0 0 18px rgba(255,255,255,.25)" }}>RE-SEED IDENTITY</button>
          </div>

          {/* Body */}
          <div style={viewStyle("body")}>
            <div className="flex items-baseline justify-between"><div className="hd">Body</div><div className="note">Proportions & pose</div></div>
            <div className="mt-7 space-y-7">
              <Slider label="Height" min={150} max={185} value={cur.height} suffix=" cm" onStart={checkpoint} onChange={(v) => live({ height: v })} />
              <Slider label="Build" value={cur.build} onStart={checkpoint} onChange={(v) => live({ build: v })} />
            </div>
            <div className="mt-8 text-[13px]" style={{ color: "var(--ink-2)" }}>Posture</div>
            <div className="mt-3 flex flex-wrap gap-2">{POSTURES.map((p) => <Chip key={p} on={posture === p} onClick={() => { setPosture(p); rescan(); }}>{p}</Chip>)}</div>
            <div className="mt-7 text-[13px]" style={{ color: "var(--ink-2)" }}>Framing</div>
            <div className="mt-3 flex flex-wrap gap-2">{FRAMES.map((f) => <Chip key={f} on={frame === f} onClick={() => setFrame(f)}>{f}</Chip>)}</div>
          </div>

          {/* Personality */}
          <div style={viewStyle("personality")}>
            <div className="flex items-baseline justify-between"><div className="hd">Personality</div><div className="note">Pick up to 3</div></div>
            <div className="mt-4 flex flex-wrap gap-2">
              {TRAITS.map((t) => {
                const on = traits.includes(t);
                return <Chip key={t} on={on} onClick={() => setTraits((tr) => (on ? tr.filter((x) => x !== t) : tr.length >= 3 ? [...tr.slice(1), t] : [...tr, t]))}>{t}</Chip>;
              })}
            </div>
            <svg width={250} height={210} viewBox="0 0 250 210" className="mx-auto mt-3 block overflow-visible">
              {[0.25, 0.5, 0.75, 1].map((g) => (
                <polygon key={g} points={AXES.map((_, a) => radarPt(a, g * 100).join(",")).join(" ")} fill="none" stroke="rgba(255,255,255,.22)" />
              ))}
              {AXES.map((ax, a) => {
                const [x, y] = radarPt(a, 100), [lx, ly] = radarPt(a, 122);
                return <g key={ax}><line x1={125} y1={112} x2={x} y2={y} stroke="rgba(255,255,255,.18)" /><text x={lx} y={ly + 4} fill="rgba(255,255,255,.7)" fontSize={10.5} textAnchor="middle">{ax}</text></g>;
              })}
              <polygon points={axisVals.map((v, a) => radarPt(a, v).join(",")).join(" ")} fill="rgba(255,255,255,.22)" stroke="#fff" strokeWidth={1.5} style={{ transition: "all .5s" }} />
            </svg>
            <div className="mt-2 space-y-5">
              <Slider label="Openness" value={openness} onChange={setOpenness} />
              <Slider label="Energy" value={energy} onChange={setEnergy} />
            </div>
          </div>

          {/* Story */}
          <div style={viewStyle("story")}>
            <div className="flex items-baseline justify-between"><div className="hd">Story</div><div className="note">Written from her profile</div></div>
            {view === "story" && <Story key={`${storyKey}-${bio}`} text={bio} active={active} />}
            <button onClick={() => setStoryKey((s) => s + 1)} className="mt-6 rounded-full px-5 py-2.5 text-[13px] font-medium tracking-[.12em]" style={{ border: "1px solid rgba(255,255,255,.7)" }}>REWRITE STORY</button>
          </div>
        </div>

        {/* Library drawer */}
        <div className="glass" style={{ left: 504, top: 560, width: 592, height: 170, padding: "16px 18px", opacity: drawer ? 1 : 0, transform: drawer ? "none" : "translateY(20px)", transition: "opacity .4s, transform .5s cubic-bezier(.2,.8,.2,1)", pointerEvents: drawer ? "auto" : "none" }}>
          <div className="flex items-center justify-between text-[13px] tracking-[.14em]"><span>LIBRARY · {lib.length}</span><button onClick={() => setDrawer(false)} className="text-[12px]" style={{ color: "var(--ink-3)" }}>CLOSE</button></div>
          <div className="mt-3 flex gap-[10px] overflow-x-auto">
            {lib.map((l, j) => (
              <button key={j} onClick={() => pickLook(l)} aria-label={`Saved ${LOOKS[l].name}`} className="relative shrink-0 overflow-hidden rounded-[10px]" style={{ width: 72, height: 104, background: "rgba(255,255,255,.14)", animation: "v-pop .45s cubic-bezier(.34,1.56,.64,1) both" }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={SMALL[l]} alt="" className="size-full object-cover object-top" />
              </button>
            ))}
            {Array.from({ length: Math.max(0, 6 - lib.length) }, (_, j) => <span key={`e${j}`} className="shrink-0 rounded-[10px]" style={{ width: 72, height: 104, border: "1px dashed rgba(255,255,255,.3)" }} />)}
          </div>
        </div>
        {flyer && (
          // eslint-disable-next-line @next/next/no-img-element
          <img key={flyer.key} src={SMALL[flyer.look]} alt="" className="pointer-events-none absolute z-30 object-cover object-top"
            style={{ left: 580, top: 72, width: 440, height: 663, ["--tl" as string]: `${504 + 18 + Math.min(flyer.slot, 5) * 82}px`, ["--tt" as string]: `${560 + 46}px`, animation: "v-fly .8s cubic-bezier(.7,0,.25,1) forwards" } as CSSProperties}
            onAnimationEnd={() => { setLib((l) => [...l, flyer.look]); setFlyer(null); say("Saved to library"); }} />
        )}

        {/* Control bar */}
        <div className="glass flex items-center justify-between" style={{ left: 504, top: 742, width: 592, height: 54, borderRadius: 28, padding: "0 10px" }}>
          {[
            { icon: <Undo2 className="size-4" />, label: "Undo", on: undo, dis: !hist.past.length },
            { icon: <Redo2 className="size-4" />, label: "Redo", on: redo, dis: !hist.fut.length },
            { icon: <PersonStanding className="size-4" />, label: `Pose · ${frame}`, on: cyclePose, dis: false },
            { icon: <RotateCcw className="size-4" />, label: "Reset", on: reset, dis: false },
          ].map((b) => (
            <button key={b.label.split(" ")[0]} onClick={b.on} disabled={b.dis} className="flex h-10 flex-1 items-center justify-center gap-2 rounded-full text-[13.5px] transition hover:bg-white/10 disabled:cursor-default disabled:opacity-35 disabled:hover:bg-transparent">{b.icon}{b.label}</button>
          ))}
        </div>

        {/* Realism */}
        <div className="glass" style={{ left: 24, top: 796, width: 452, height: 88, padding: "16px 22px" }}>
          <Slider label="REALISM" value={cur.real} onStart={checkpoint} onChange={(v) => live({ real: v })} suffix="%" />
        </div>

        {/* Filter */}
        <div className="glass flex items-center gap-3" style={{ left: 494, top: 796, width: 640, height: 88, padding: "0 14px" }}>
          <div className="relative">
            <button onClick={() => setFilterOpen((o) => !o)} aria-expanded={filterOpen} className="flex h-11 w-[150px] items-center justify-between rounded-full px-4 text-[13.5px]" style={{ border: "1px solid var(--line)", background: "var(--glass-2)" }}>
              {filt.name}<ChevronDown className="size-4 transition-transform" style={{ transform: filterOpen ? "rotate(180deg)" : "none" }} />
            </button>
            <div className="absolute bottom-[54px] left-0 w-[190px] overflow-hidden rounded-[16px] py-1.5" style={{ background: "rgba(30,28,32,.72)", backdropFilter: "blur(22px)", border: "1px solid var(--line)", opacity: filterOpen ? 1 : 0, transform: filterOpen ? "none" : "translateY(8px)", transition: "opacity .25s, transform .3s cubic-bezier(.2,.8,.2,1)", pointerEvents: filterOpen ? "auto" : "none" }}>
              {FILTERS.map((f, j) => (
                <button key={f.name} onClick={() => { commit({ ...cur, grade: j }); setFilterOpen(false); }} className="flex w-full items-center justify-between px-4 py-2 text-left text-[13.5px] hover:bg-white/10">
                  {f.name}{cur.grade === j && <Check className="size-3.5" />}
                </button>
              ))}
            </div>
          </div>
          <div className="flex flex-1 justify-between">
            {FILTERS.slice(0, 5).map((f, j) => (
              <button key={f.name} onClick={() => commit({ ...cur, grade: j })} aria-label={`Filter ${f.name}`} className="relative size-16 overflow-hidden rounded-[14px] transition"
                style={{ boxShadow: cur.grade === j ? "var(--glow)" : "inset 0 0 0 1px rgba(255,255,255,.25)" }}>
                <span className="absolute inset-0" style={{ ...face(cur.look, 64), filter: f.grade === "none" ? undefined : f.grade }} />
                <span className="absolute inset-0" style={{ background: f.tint, mixBlendMode: "soft-light" }} />
              </button>
            ))}
          </div>
          <button aria-label="Next filter" onClick={() => commit({ ...cur, grade: (cur.grade + 1) % FILTERS.length })} className="grid size-11 place-items-center rounded-full" style={{ border: "1px solid var(--line)" }}><ChevronRight className="size-5" /></button>
        </div>

        {/* Save */}
        <div className="glass grid place-items-center" style={{ left: 1302, top: 796, width: 274, height: 88 }}>
          <button onClick={save} className="relative h-12 w-[232px] overflow-hidden rounded-full text-[13.5px] font-medium tracking-[.16em]" style={{ border: "1px solid rgba(255,255,255,.9)", boxShadow: "0 0 18px rgba(255,255,255,.35), inset 0 0 12px rgba(255,255,255,.15)" }}>
            {shine > 0 && <span key={shine} className="pointer-events-none absolute inset-y-0 left-0 w-1/3" style={{ background: "linear-gradient(90deg, transparent, rgba(255,255,255,.65), transparent)", animation: "v-shine .7s ease-out forwards" }} />}
            SAVE TO LIBRARY
          </button>
        </div>

        {/* Toast */}
        {toast && (
          <div key={toast.id} className="glass whitespace-nowrap text-[14px]" style={{ left: 800, top: 96, borderRadius: 999, padding: "10px 20px", animation: "v-toast .55s cubic-bezier(.34,1.56,.64,1) both", zIndex: 40 }} role="status">{toast.msg}</div>
        )}
      </div>
    </div>
  );
}
