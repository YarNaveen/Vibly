"use client";
import { useEffect, useRef, useState } from "react";
import { Bell, CloudSun, Pause, Play, SkipBack, SkipForward } from "lucide-react";

const IMG = (file: string, w: number, q: number) =>
  "https://images.higgs.ai/?default=1&output=webp&url=" +
  encodeURIComponent("https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/" + file) + "&w=" + w + "&q=" + q;

const INK = "#17181c";
const SOFT = "rgba(23,24,28,.46)";
const EASE = "cubic-bezier(.2,.8,.2,1)";
const MANROPE = "var(--font-manrope), system-ui, sans-serif";
const MONO = "var(--l-mono), ui-monospace, monospace";
const CW = 1600, CH = 893;
const WALL = { x0: 240, x1: 1265, y0: 62, y1: 640 };
const FOOT = 669, SPINE_X = 420, SPINE_STEP = 18.3, SPINE_W = 17.4;

type Album = { title: string; artist: string; year: number; color: string; grade: string; price: number; track: string; file?: string; plain?: number };

const ILL: Album[] = [
  { title: "Cautionary Bloom", artist: "Odessa Vale", year: 2017, color: "#f2d312", grade: "VG+", price: 30, track: "Moth Season", file: "hf_20261130_090400_76b6c330-8f70-4c36-835d-34f2bb31b76c.png" },
  { title: "Salt Arcade", artist: "The Paper Moths", year: 2011, color: "#d8ccb0", grade: "NM", price: 26, track: "Low Tide Hymn", file: "hf_20261130_091108_3bedfa0b-da92-44d1-88ea-c2f3a8693981.png" },
  { title: "Mesa Hours", artist: "Lumen Kato", year: 2019, color: "#2c8c84", grade: "NM", price: 28, track: "Dry Lightning", file: "hf_20261130_090438_64a26b3b-b0ef-47e6-90e6-d972bca28c84.png" },
  { title: "Slow Orbit", artist: "Wren Halloway", year: 2021, color: "#e7c2c3", grade: "M", price: 34, track: "Apogee", file: "hf_20261130_090504_0e399c06-9148-4e0c-bbd5-5535103f5ca0.png" },
  { title: "Third Summer", artist: "Kid Meridian", year: 2016, color: "#ee4f4d", grade: "VG+", price: 24, track: "Blue Jacket", file: "hf_20261130_090544_acb269ad-4031-4c64-8d4b-ab755b86cec1.png" },
  { title: "Profile in Grey", artist: "Imani Rhodes", year: 2014, color: "#18181a", grade: "NM", price: 32, track: "Upturned", file: "hf_20261130_091343_6b4e429d-c76b-47ba-b24a-32e075a56f13.png" },
  { title: "Kaleido", artist: "Sable Arcade", year: 2009, color: "#d65f2a", grade: "VG", price: 19, track: "Diamond Eyes", file: "hf_20261130_090724_281119a3-bfb3-43e1-b1d9-115c6464875b.png" },
  { title: "Night Swim", artist: "Nova Tern", year: 2022, color: "#222a6c", grade: "M", price: 36, track: "Portal", file: "hf_20261130_090751_d9ffd9d8-0b0c-4024-b6a5-b6eb642138a0.png" },
  { title: "Soft Machines", artist: "Halcyon Dept", year: 2018, color: "#d61f5b", grade: "NM", price: 27, track: "Bloomfilter", file: "hf_20261130_090846_980d0c2a-fb8e-4042-b673-c450a322bbbd.png" },
  { title: "Field Recordings", artist: "Marlo Finch", year: 2013, color: "#b6995c", grade: "VG+", price: 22, track: "Bare Tree", file: "hf_20261130_091235_e3b77c94-f495-40b5-b2bb-949a99ba064a.png" },
  { title: "Red Room", artist: "Ottoline", year: 2020, color: "#c5141d", grade: "NM", price: 29, track: "Eyes Closed", file: "hf_20261130_091006_ee5809cd-2a07-4a43-b98a-09c8250bb061.png" },
  { title: "Static Bloom", artist: "Glass Canyon", year: 2015, color: "#0d0d0f", grade: "VG+", price: 25, track: "Carrier Wave", file: "hf_20261130_091037_9f5d0ca4-8c4a-4348-85da-85a2153b2c61.png" },
];

const PLAIN_RAW: [string, string, string][] = [
  ["Harbour Lights", "Tessa Quill", "#3d6b8e"], ["Paper Planets", "Moss & Ivory", "#8a9a5b"], ["Good Static", "Rue Calder", "#e08a2e"],
  ["Lowlands", "The Fennel Club", "#5c4a3d"], ["Undertow", "Mira Sol", "#1f4e5f"], ["Golden Hour Tapes", "Bo Lindqvist", "#d9a441"],
  ["After the Parade", "June Okafor", "#b23a48"], ["Small Engines", "Pilot Year", "#6c757d"], ["Velvet Static", "Anouk Vey", "#6a3d9a"],
  ["Northern Rooms", "Hollis Park", "#3a5a40"], ["Saltwater Hymns", "Dune Choir", "#7fb7be"], ["Plain Language", "Ada Brandt", "#e9e2d0"],
  ["Long Division", "Kestrel Hours", "#c1440e"], ["Second Light", "Yuki Marrow", "#f0a6ca"], ["Night Buses", "Tom Ferrant", "#14213d"],
  ["Green Room", "Sunday Static", "#2a9d8f"], ["Loose Change", "Petra Vale", "#9c6644"], ["Halfway Houses", "The Quiet Sea", "#577590"],
  ["Tangerine Sky", "Lola Beck", "#f3722c"], ["Open Windows", "Arlo Senn", "#a7c957"], ["Minor Planets", "Odd Numbers", "#4a4e69"],
  ["Paper Tigers", "Ines Roux", "#e63946"], ["Slow Dissolve", "Hana Whit", "#cdb4db"], ["Bright Corners", "Field Day", "#ffb703"],
  ["Cold Harbour", "Elias Rook", "#264653"], ["Sugar Glass", "Mono Lake", "#ff8fab"], ["The Long Way", "Cass Arden", "#606c38"],
  ["Quiet Riot Act", "Vera Lune", "#22223b"], ["Tin Roof", "Delta Fold", "#bc6c25"], ["Swimmers", "Oslo Fern", "#48cae4"],
  ["Homecoming", "Nell Travers", "#7f5539"], ["Parallels", "Atlas Minor", "#e5e5e5"],
];
const TRACKS = ["First Light", "Open Road", "Paper Sun", "Glasshouse", "Undertones", "Small Hours", "Long Shadow", "Driftwood"];
const GRADES = ["VG+", "NM", "VG", "M"];
const PLAIN: Album[] = PLAIN_RAW.map(([title, artist, color], i) => ({
  title, artist, color, year: 1998 + i % 26, grade: GRADES[i % 4], price: 14 + ((i * 7) % 23), track: TRACKS[i % TRACKS.length], plain: i,
}));

// 12 illustrated albums spread evenly, each followed by 3 plain ones (every third by 2): 12 + 32 = 44.
const SHELF: Album[] = (() => {
  const out: Album[] = [];
  let p = 0;
  ILL.forEach((a, i) => { out.push(a); const n = i % 3 === 2 ? 2 : 3; for (let k = 0; k < n; k++) out.push(PLAIN[p++]); });
  return out;
})();
const ILL_AT = ILL.map((a) => SHELF.indexOf(a));
const SPINE_H = SHELF.map((_, i) => 101 + ((i * 7 + 3) % 11));
const SPINE_LEAN = SHELF.map((_, i) => ((((i * 13) % 7) - 3) / 3) * 0.85);
const spineX = (i: number) => SPINE_X + i * SPINE_STEP;

function rgb(hex: string) { const n = parseInt(hex.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
const lum = (hex: string) => { const [r, g, b] = rgb(hex); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
function mix(hex: string, to: string, t: number) {
  const a = rgb(hex), b = rgb(to);
  return "rgb(" + a.map((v, i) => Math.round(v + (b[i] - v) * t)).join(",") + ")";
}
const textOn = (hex: string) => (lum(hex) > 150 ? INK : "#f6f3ec");

/* ---------------- Sleeves ---------------- */

function Motif({ kind, shade }: { kind: number; shade: string }) {
  return (
    <svg viewBox="0 0 100 100" className="absolute inset-0 size-full" aria-hidden>
      {kind === 0 && [8, 16, 24, 32, 40].map((r) => <circle key={r} cx="50" cy="54" r={r} fill="none" stroke={shade} strokeWidth="2.2" />)}
      {kind === 1 && Array.from({ length: 12 }, (_, i) => <line key={i} x1={-40 + i * 14} y1="100" x2={i * 14 + 20} y2="0" stroke={shade} strokeWidth="4" />)}
      {kind === 2 && (<><circle cx="50" cy="60" r="22" fill={shade} /><rect x="0" y="62" width="100" height="38" fill={shade} opacity=".55" /><line x1="0" y1="62" x2="100" y2="62" stroke={shade} strokeWidth="1.2" /></>)}
      {kind === 3 && Array.from({ length: 36 }, (_, i) => <circle key={i} cx={22 + (i % 6) * 11} cy={26 + Math.floor(i / 6) * 10} r="2.4" fill={shade} />)}
      {kind === 4 && Array.from({ length: 17 }, (_, i) => { const h = 8 + ((i * 37) % 29) + Math.sin(i * 0.8) * 6; return <rect key={i} x={12 + i * 4.6} y={54 - h / 2} width="2.6" height={h} rx="1.2" fill={shade} />; })}
    </svg>
  );
}

function Art({ a, size }: { a: Album; size: number }) {
  if (a.file) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={IMG(a.file, 800, 85)} alt="" draggable={false} className="block size-full object-cover" />;
  }
  const dark = lum(a.color) < 128;
  const shade = mix(a.color, dark ? "#ffffff" : "#000000", (a.plain ?? 0) % 2 ? 0.22 : 0.32);
  const fg = textOn(a.color);
  return (
    <div className="relative size-full overflow-hidden" style={{ background: a.color, color: fg }}>
      <Motif kind={(a.plain ?? 0) % 5} shade={shade} />
      <span className="absolute uppercase" style={{ left: size * 0.06, top: size * 0.05, fontFamily: MANROPE, fontWeight: 800, fontSize: size * 0.05, letterSpacing: ".04em" }}>{a.artist}</span>
      <span className="absolute" style={{ right: size * 0.06, top: size * 0.05, fontFamily: MONO, fontSize: size * 0.045 }}>{a.year}</span>
      <span className="absolute" style={{ left: size * 0.06, bottom: size * 0.05, right: size * 0.06, fontFamily: MANROPE, fontWeight: 800, fontSize: size * 0.085, lineHeight: 0.95, letterSpacing: "-.02em" }}>{a.title}</span>
    </div>
  );
}

/* ---------------- Synth ---------------- */

function startSynth(ctx: AudioContext, pos: number) {
  const t0 = ctx.currentTime;
  const out = ctx.createGain();
  out.gain.setValueAtTime(0, t0);
  out.gain.linearRampToValueAtTime(0.8, t0 + 1.2);
  out.connect(ctx.destination);
  const srcs: AudioScheduledSourceNode[] = [];

  // Crackle: sparse clicks in filtered noise.
  const len = ctx.sampleRate * 3;
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) { d[i] = (Math.random() * 2 - 1) * 0.015; if (Math.random() < 0.0004) d[i] = (Math.random() * 2 - 1) * 0.9; }
  const noise = ctx.createBufferSource(); noise.buffer = buf; noise.loop = true;
  const bp = ctx.createBiquadFilter(); bp.type = "bandpass"; bp.frequency.value = 2400; bp.Q.value = 0.7;
  const ng = ctx.createGain(); ng.gain.value = 0.3;
  noise.connect(bp).connect(ng).connect(out); noise.start(t0); srcs.push(noise);

  // Quiet 3-note triangle pad.
  const root = 130.81 * Math.pow(2, ((pos * 5) % 12) / 12);
  const minor = pos % 2 === 1;
  const lp = ctx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 900; lp.connect(out);
  [0, minor ? 3 : 4, 7].forEach((s, i) => {
    const o = ctx.createOscillator(); o.type = "triangle"; o.frequency.value = root * Math.pow(2, s / 12); o.detune.value = (i - 1) * 4;
    const g = ctx.createGain(); g.gain.value = 0.035; o.connect(g).connect(lp); o.start(t0); srcs.push(o);
  });

  // Plucked sine arpeggio on a 6-note scale; order and tempo come from the shelf position.
  const base = minor ? [0, 2, 3, 7, 8, 10] : [0, 2, 4, 7, 9, 11];
  let order = base.map((_, i) => base[(i + pos) % 6]);
  if (pos % 3 === 0) order = order.slice().reverse();
  const bpm = 78 + ((pos * 13) % 42);
  const step = 60 / bpm / 2;
  let next = t0 + 0.4, k = 0;
  const pluck = (f: number, t: number) => {
    const o = ctx.createOscillator(); o.type = "sine"; o.frequency.value = f;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.085, t + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.9);
    o.connect(g).connect(out); o.start(t); o.stop(t + 1);
  };
  const tick = () => {
    while (next < ctx.currentTime + 0.25) {
      const semi = order[k % 6] + (Math.floor(k / 6) % 2 ? 12 : 0);
      pluck(root * 2 * Math.pow(2, semi / 12), next);
      next += step; k++;
    }
  };
  tick();
  const id = window.setInterval(tick, 60);

  return () => {
    window.clearInterval(id);
    const n = ctx.currentTime;
    out.gain.cancelScheduledValues(n);
    out.gain.setValueAtTime(out.gain.value, n);
    out.gain.linearRampToValueAtTime(0, n + 0.25);
    srcs.forEach((s) => { try { s.stop(n + 0.3); } catch { /* already stopped */ } });
    window.setTimeout(() => out.disconnect(), 400);
  };
}

/* ---------------- Slide ---------------- */

const KEYFRAMES = `
@keyframes rw-spin { to { transform: rotate(360deg); } }
@keyframes rw-eq { 0%,100% { transform: scaleY(.25); } 50% { transform: scaleY(1); } }
`;

export function RecordsSlide({ active }: { active: boolean }) {
  const root = useRef<HTMLDivElement>(null);
  const strip = useRef<HTMLDivElement>(null);
  const timers = useRef<Set<number>>(new Set());
  const ctxRef = useRef<AudioContext | null>(null);
  const stopRef = useRef<(() => void) | null>(null);
  const drag = useRef<{ x: number; last: number; moved: boolean; i: number | null; id: number } | null>(null);

  const [size, setSize] = useState({ w: CW, h: CH });
  const [now, setNow] = useState(() => new Date());
  const [rm] = useState(() => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const [focus, setFocus] = useState(5);
  const [hover, setHover] = useState<number | null>(null);
  const [pulled, setPulled] = useState<number | null>(null);
  const [sleeveOpen, setSleeveOpen] = useState(false);
  const [vinylOut, setVinylOut] = useState(false);
  const [textVis, setTextVis] = useState(false);
  const [playing, setPlaying] = useState(false);

  // Size + clock.
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setSize({ w: e.contentRect.width, h: e.contentRect.height }));
    ro.observe(el);
    const id = window.setInterval(() => setNow(new Date()), 15000);
    return () => { ro.disconnect(); window.clearInterval(id); };
  }, []);

  // Sideways wheel on the cover row: one step per gesture.
  useEffect(() => {
    const el = strip.current;
    if (!el) return;
    let lastAt = 0;
    const onWheel = (e: WheelEvent) => {
      // Only sideways swipes move the covers; vertical wheel keeps scrolling the page.
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
      e.preventDefault();
      const d = e.deltaX;
      const t = performance.now();
      if (Math.abs(d) < 2 || t - lastAt < 380) { if (Math.abs(d) >= 2) lastAt = t; return; }
      lastAt = t;
      setFocus((f) => Math.max(0, Math.min(ILL.length - 1, f + (d > 0 ? 1 : -1))));
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, []);

  // Stop audio when the slide leaves; full cleanup on unmount.
  useEffect(() => {
    if (!active) { stopRef.current?.(); stopRef.current = null; }
  }, [active]);
  useEffect(() => {
    const ts = timers.current;
    return () => {
      ts.forEach((t) => window.clearTimeout(t)); ts.clear();
      stopRef.current?.(); stopRef.current = null;
      ctxRef.current?.close().catch(() => {}); ctxRef.current = null;
    };
  }, []);

  const later = (fn: () => void, ms: number) => {
    const id = window.setTimeout(() => { timers.current.delete(id); fn(); }, ms);
    timers.current.add(id);
  };
  const clearTimers = () => { timers.current.forEach((t) => window.clearTimeout(t)); timers.current.clear(); };

  const stopAudio = () => { stopRef.current?.(); stopRef.current = null; setPlaying(false); };
  const togglePlay = () => {
    if (pulled === null) return;
    if (playing) { stopAudio(); return; }
    const Ctor = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return;
    if (!ctxRef.current) ctxRef.current = new Ctor();
    const ctx = ctxRef.current;
    ctx.resume().catch(() => {});
    stopRef.current = startSynth(ctx, pulled);
    setPlaying(true);
  };

  const pull = (i: number) => {
    if (pulled === i && sleeveOpen) return;
    stopAudio();
    if (pulled !== null && sleeveOpen && vinylOut) { setPulled(i); return; } // swap directly
    clearTimers();
    setPulled(i); setSleeveOpen(false); setVinylOut(false); setTextVis(false);
    if (rm) { setSleeveOpen(true); setVinylOut(true); setTextVis(true); return; }
    later(() => setSleeveOpen(true), 40);
    later(() => { setVinylOut(true); setTextVis(true); }, 420);
  };
  const putBack = () => {
    if (pulled === null) return;
    stopAudio(); clearTimers();
    setVinylOut(false); setTextVis(false);
    if (rm) { setSleeveOpen(false); setPulled(null); return; }
    later(() => setSleeveOpen(false), 220);
    later(() => setPulled(null), 220 + 540);
  };

  // Layout in canvas px.
  const s = Math.max(size.w / CW, size.h / CH);
  const visL = CW / 2 - size.w / (2 * s), visR = CW / 2 + size.w / (2 * s);
  const uiL = Math.max(WALL.x0, visL + 8), uiR = Math.min(WALL.x1, visR - 8);
  const uiW = uiR - uiL;
  const narrow = uiW < 700;
  const mid = (uiL + uiR) / 2;
  // The slider's logo tab hangs 54px into the top centre; keep the toggle below it.
  const visT = CH / 2 - size.h / (2 * s);
  const toggleTop = Math.max(WALL.y0 + 26, visT + 64 / s);
  const visible = SHELF.map((_, i) => i).filter((i) => spineX(i) >= visL + 8 && spineX(i) + SPINE_W <= visR - 8);

  const stepShelf = (d: number) => {
    if (pulled === null || !visible.length) return;
    const at = visible.indexOf(pulled);
    const n = visible[((at < 0 ? 0 : at + d) + visible.length) % visible.length];
    pull(n);
  };

  const onKey = (e: React.KeyboardEvent) => {
    const k = e.key;
    if (k !== "ArrowLeft" && k !== "ArrowRight" && k !== " " && k !== "Escape") return;
    e.stopPropagation();
    if (k === "Escape") { putBack(); return; }
    if (k === " ") { if (pulled !== null) { e.preventDefault(); togglePlay(); } return; }
    e.preventDefault();
    const d = k === "ArrowLeft" ? -1 : 1;
    if (pulled !== null) stepShelf(d);
    else setFocus((f) => Math.max(0, Math.min(ILL.length - 1, f + d)));
  };

  // Cover row drag (129 canvas px per step); a press without movement is a click.
  const onStripDown = (e: React.PointerEvent) => {
    const t = (e.target as HTMLElement).closest("[data-cover]");
    drag.current = { x: e.clientX, last: e.clientX, moved: false, i: t ? Number(t.getAttribute("data-cover")) : null, id: e.pointerId };
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  };
  const onStripMove = (e: React.PointerEvent) => {
    const g = drag.current;
    if (!g || g.id !== e.pointerId) return;
    if (Math.abs(e.clientX - g.x) > 5) g.moved = true;
    const dx = (e.clientX - g.last) / s;
    if (Math.abs(dx) >= 129) {
      const d = dx > 0 ? -1 : 1;
      g.last += (dx > 0 ? 129 : -129) * s;
      setFocus((f) => Math.max(0, Math.min(ILL.length - 1, f + d)));
    }
  };
  const onStripUp = (e: React.PointerEvent) => {
    const g = drag.current;
    drag.current = null;
    if (!g || g.moved || g.i === null) return;
    e.stopPropagation();
    if (g.i === focus) pull(ILL_AT[g.i]);
    else setFocus(g.i);
  };

  const out = pulled !== null;
  const album = pulled !== null ? SHELF[pulled] : null;
  const dur = (sec: number) => (rm ? "0s" : sec + "s");

  // Sleeve geometry: open square vs squeezed over its spine.
  const SL = mid - 30 - 130, ST = WALL.y0 + 143;
  const sh = pulled !== null ? SPINE_H[pulled] : 105;
  const closedDX = pulled !== null ? spineX(pulled) - SL : 0;
  const closedDY = FOOT - sh - 34 - ST;
  const sleeveT = sleeveOpen ? 0.82 : 0.52;
  const discL = SL + 12 + (vinylOut ? 128 : 0);
  const pivotX = SL + 12 + 128 + 236 + 22, pivotY = ST + 14;

  const timeStr = now.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
  const dateStr = now.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" });

  return (
    <div ref={root} tabIndex={0} onKeyDown={onKey} className="relative size-full overflow-hidden outline-none"
      style={{ background: "#e9e9ec", userSelect: "none", WebkitUserSelect: "none", fontFamily: MANROPE, color: INK }}>
      <style>{KEYFRAMES}</style>
      <div className="absolute left-1/2 top-1/2" style={{ width: CW, height: CH, transform: `translate(-50%,-50%) scale(${s})`, backgroundImage: `url("${IMG("hf_20261130_090202_4d0fafbd-23da-4c57-9c79-70ab572912b6.png", 2400, 88)}")`, backgroundSize: "100% 100%" }}>

        {/* Header */}
        <div className="absolute flex items-center justify-between" style={{ left: uiL + 28, width: uiW - 56, top: WALL.y0 + 22 }}>
          <div className="flex items-center gap-2.5">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={IMG("hf_20261130_091142_4df1dac5-3f19-4814-8d95-b9e4deee83cf.png", 160, 88)} alt="" className="rounded-full object-cover" style={{ width: 34, height: 34 }} />
            <div>
              <div style={{ fontSize: 16, fontWeight: 500, lineHeight: 1.1 }}>Michael</div>
              <div style={{ fontSize: 10, color: SOFT }}>⇥ Logout</div>
            </div>
          </div>
          <div className="flex items-center" style={{ gap: 34 }}>
            {!narrow && (
              <div className="flex items-center gap-2">
                <CloudSun strokeWidth={1.4} style={{ width: 26, height: 26 }} />
                <div><div style={{ fontSize: 15, fontWeight: 500, lineHeight: 1.1 }}>18°C</div><div style={{ fontSize: 10, color: SOFT }}>Little bit cloudy</div></div>
              </div>
            )}
            <div className="text-right">
              <div style={{ fontSize: 15, fontWeight: 600, lineHeight: 1.1, fontVariantNumeric: "tabular-nums" }}>{timeStr}</div>
              <div style={{ fontSize: 10, color: SOFT }}>{dateStr}</div>
            </div>
            {!narrow && (<div className="flex items-center" style={{ gap: 18 }}><span style={{ width: 1, height: 26, background: "rgba(23,24,28,.2)" }} /><Bell strokeWidth={1.5} style={{ width: 18, height: 18 }} /></div>)}
          </div>
        </div>

        {/* Wall | Shelf toggle */}
        <div className="absolute flex rounded-full" style={{ left: mid, top: toggleTop + (narrow ? 44 : 0), transform: "translateX(-50%)", padding: 3, border: "1px solid rgba(23,24,28,.18)", fontFamily: MONO, fontSize: 9, letterSpacing: ".14em", textTransform: "uppercase" }}>
          {(["Wall", "Shelf"] as const).map((l) => {
            const on = (l === "Shelf") === out;
            return (
              <button key={l} onClick={() => (l === "Wall" ? putBack() : pull(ILL_AT[focus]))} className="rounded-full"
                style={{ padding: "5px 12px", background: on ? INK : "transparent", color: on ? "#fff" : INK, transition: `background .3s ${EASE}, color .3s ${EASE}` }}>{l}</button>
            );
          })}
        </div>

        {/* Cover row */}
        <div ref={strip} onPointerDown={onStripDown} onPointerMove={onStripMove} onPointerUp={onStripUp} onPointerCancel={() => { drag.current = null; }}
          className="absolute overflow-hidden" style={{ left: uiL, width: uiW, top: WALL.y0 + 158, height: 250, cursor: "grab", touchAction: "pan-y", opacity: out ? 0 : 1, transform: `translateY(${out ? 18 : 0}px)`, pointerEvents: out ? "none" : "auto", transition: `opacity ${dur(0.5)} ${EASE}, transform ${dur(0.5)} ${EASE}` }}>
          {ILL.map((a, i) => {
            const rel = i - focus;
            const x = uiW / 2 - 60 + rel * 129 + Math.sign(rel) * 22;
            const on = rel === 0;
            return (
              <div key={a.title} data-cover={i} role="button" aria-label={on ? `Pull ${a.title} by ${a.artist}` : `Show ${a.title}`} className="absolute overflow-hidden"
                style={{ left: x, top: 50, width: 120, height: 120, borderRadius: 4, transform: `scale(${on ? 1.3 : 1})`, zIndex: on ? 2 : 1, boxShadow: "0 14px 26px -14px rgba(76,40,140,.55)", transition: `left ${dur(0.7)} ${EASE}, transform ${dur(0.6)} ${EASE}` }}>
                <Art a={a} size={120} />
              </div>
            );
          })}
          <div className="absolute text-center" style={{ left: 0, right: 0, top: 50 + 120 + 30, fontSize: 10, lineHeight: 1.45 }}>
            <div style={{ fontWeight: 600 }}>{ILL[focus].artist}</div>
            <div>{ILL[focus].title}</div>
            <div style={{ color: SOFT }}>{ILL[focus].year}</div>
          </div>
        </div>

        {/* Hint */}
        <div className="absolute text-center" style={{ left: mid, top: FOOT - 130, transform: "translateX(-50%)", fontFamily: MONO, fontSize: 9, color: SOFT, letterSpacing: ".08em", opacity: out ? 0 : 1, transition: `opacity ${dur(0.4)} ${EASE}`, whiteSpace: "nowrap" }}>Pull a record from the shelf</div>

        {/* Contact shadow under the shelf */}
        {visible.length > 0 && (
          <div className="absolute" style={{ left: spineX(visible[0]) - 4, width: spineX(visible[visible.length - 1]) - spineX(visible[0]) + SPINE_W + 8, top: FOOT - 3, height: 6, background: "rgba(20,18,16,.45)", filter: "blur(3px)", borderRadius: 4 }} />
        )}

        {/* Spines */}
        {visible.map((i) => {
          const a = SHELF[i];
          const h = SPINE_H[i];
          const up = pulled === i ? 34 : hover === i ? 12 : 0;
          const fg = textOn(a.color);
          return (
            <button key={i} aria-label={`${a.title} by ${a.artist}`} onClick={() => pull(i)}
              onPointerEnter={() => setHover(i)} onPointerLeave={() => setHover((v) => (v === i ? null : v))} onFocus={() => setHover(i)} onBlur={() => setHover((v) => (v === i ? null : v))}
              className="absolute overflow-hidden p-0 outline-none"
              style={{ left: spineX(i), top: FOOT - h, width: SPINE_W, height: h, background: a.color, color: fg, borderRadius: "2px 2px 0 0", transformOrigin: "50% 100%", transform: `translateY(${-up}px) rotate(${SPINE_LEAN[i]}deg)`, filter: pulled === i ? "brightness(.55)" : "none", boxShadow: "inset 1.4px 0 0 rgba(255,255,255,.35), inset -3px 0 4px -1px rgba(0,0,0,.32)", transition: `transform ${dur(0.35)} ${EASE}, filter ${dur(0.35)} ${EASE}`, cursor: "pointer" }}>
              <span className="absolute flex items-center" style={{ left: 0, right: 0, bottom: 14, top: 5, writingMode: "vertical-rl", transform: "rotate(180deg)", justifyContent: "flex-start", gap: 4, overflow: "hidden", whiteSpace: "nowrap" }}>
                <span style={{ fontFamily: MANROPE, fontWeight: 800, fontSize: 6.6, textTransform: "uppercase", letterSpacing: ".04em" }}>{a.title}</span>
                <span style={{ fontFamily: MONO, fontSize: 5.2, opacity: 0.75 }}>{a.artist}</span>
              </span>
              <span className="absolute left-1/2 rounded-full" style={{ bottom: 4, width: 7, height: 7, marginLeft: -3.5, border: `1px solid ${fg}`, opacity: 0.7 }}>
                <span className="absolute left-1/2 top-1/2 rounded-full" style={{ width: 1.6, height: 1.6, margin: -0.8, background: fg }} />
              </span>
            </button>
          );
        })}

        {/* Spine tooltip */}
        {hover !== null && visible.includes(hover) && pulled !== hover && (
          <div className="pointer-events-none absolute z-20 rounded-md" style={{ left: spineX(hover) + SPINE_W / 2, top: FOOT - SPINE_H[hover] - 12 - 10, transform: "translate(-50%,-100%)", background: INK, color: "#fff", padding: "6px 9px", fontSize: 10, whiteSpace: "nowrap", lineHeight: 1.35 }}>
            <div style={{ fontWeight: 600 }}>{SHELF[hover].title}</div>
            <div style={{ opacity: 0.6 }}>{SHELF[hover].artist}</div>
          </div>
        )}

        {/* Pulled record */}
        {album && pulled !== null && (
          <>
            {/* Vinyl (behind the sleeve) */}
            <div role="button" aria-label={playing ? "Pause record" : "Play record"} onClick={togglePlay} className="absolute rounded-full"
              style={{ left: discL, top: ST + 12, width: 236, height: 236, zIndex: 5, cursor: "pointer", opacity: sleeveOpen ? 1 : 0, boxShadow: "0 18px 30px -16px rgba(0,0,0,.6)", transition: `left ${dur(vinylOut ? 0.8 : 0.45)} ${EASE}, opacity ${dur(0.2)} linear` }}>
              <div className="absolute inset-0 rounded-full" style={{ background: "repeating-radial-gradient(circle at 50% 50%, #0d0d0f 0 1.2px, #1b1b1f 1.2px 2.1px)", animation: rm ? undefined : "rw-spin 1.8s linear infinite", animationPlayState: playing ? "running" : "paused" }}>
                <div className="absolute left-1/2 top-1/2 rounded-full" style={{ width: 82, height: 82, margin: -41, background: mix(album.color, "#000000", 0.18), boxShadow: "inset 0 0 0 1px rgba(255,255,255,.18)" }}>
                  <div className="absolute left-1/2 top-[22%] -translate-x-1/2 text-center" style={{ fontFamily: MANROPE, fontWeight: 800, fontSize: 6.5, color: textOn(album.color), textTransform: "uppercase", width: 60 }}>{album.title}</div>
                  <div className="absolute left-1/2 top-1/2 rounded-full" style={{ width: 7, height: 7, margin: -3.5, background: "#e9e9ec" }} />
                </div>
              </div>
              <div className="pointer-events-none absolute inset-0 rounded-full" style={{ background: "conic-gradient(from 20deg, transparent 0 8%, rgba(255,255,255,.12) 12%, transparent 18% 50%, rgba(255,255,255,.09) 62%, transparent 68%)", animation: rm ? undefined : "rw-spin 9s linear infinite" }} />
            </div>

            {/* Tonearm */}
            <div className="pointer-events-none absolute" style={{ left: pivotX, top: pivotY, zIndex: 7, opacity: vinylOut ? 1 : 0, transition: `opacity ${dur(0.4)} ${EASE}` }}>
              <div className="absolute rounded-full" style={{ left: -11, top: -11, width: 22, height: 22, background: INK, boxShadow: "0 0 0 4px rgba(23,24,28,.15)" }} />
              <div className="absolute" style={{ left: -1.5, top: 0, width: 3, height: 112, background: INK, borderRadius: 2, transformOrigin: "50% 0", transform: `rotate(${playing ? 27 : -8}deg)`, transition: `transform ${dur(0.9)} ${EASE}` }}>
                <div className="absolute" style={{ left: -5, top: 104, width: 12, height: 20, background: INK, borderRadius: 2, transform: "rotate(22deg)", transformOrigin: "50% 0" }} />
              </div>
            </div>

            {/* Sleeve: outer = x/width, inner = y/height, so the unfold widens later than it grows */}
            <div role="button" aria-label="Put the record back" onClick={putBack} className="absolute"
              style={{ left: SL, top: ST, width: 260, height: 260, zIndex: 6, cursor: "pointer", transformOrigin: "0 0", transform: sleeveOpen ? "none" : `translateX(${closedDX}px) scaleX(${SPINE_W / 260})`, filter: sleeveOpen ? "brightness(1)" : "brightness(.7)", transition: `transform ${dur(sleeveT)} cubic-bezier(.55,0,.25,1), filter ${dur(sleeveT)} ${EASE}` }}>
              <div className="size-full overflow-hidden" style={{ transformOrigin: "0 0", transform: sleeveOpen ? "none" : `translateY(${closedDY}px) scaleY(${sh / 260})`, boxShadow: "0 30px 50px -20px rgba(0,0,0,.55), 0 10px 18px -10px rgba(0,0,0,.4)", borderRadius: 3, transition: `transform ${dur(sleeveT)} cubic-bezier(.3,.7,.2,1)` }}>
                <Art a={album} size={260} />
              </div>
            </div>

            {/* Title block */}
            <div className="pointer-events-none absolute" style={{ left: uiL + 28, top: 548, maxWidth: narrow ? uiW * 0.58 : 520, transform: `translateY(calc(-100% + ${textVis ? 0 : 14}px))`, opacity: textVis ? 1 : 0, transition: `opacity ${dur(0.5)} ${EASE}, transform ${dur(0.6)} ${EASE}`, zIndex: 8 }}>
              <div style={{ fontFamily: MONO, fontSize: 9, textTransform: "uppercase", letterSpacing: ".12em" }}>{album.artist}</div>
              <div style={{ fontWeight: 800, fontSize: narrow ? 27 : 44, textTransform: "uppercase", lineHeight: 0.92, letterSpacing: "-.04em", margin: "6px 0 8px" }}>{album.title}</div>
              <div style={{ fontFamily: MONO, fontSize: 9, color: SOFT, letterSpacing: ".08em" }}>{album.grade} · LP · €{album.price} · {album.year}</div>
            </div>

            {/* Player card */}
            <div className="absolute flex items-center gap-2.5" style={{ left: uiR - 28 - (narrow ? 112 : 236), top: 548, width: narrow ? 112 : 236, transform: `translateY(calc(-100% + ${textVis ? 0 : 14}px))`, opacity: textVis ? 1 : 0, pointerEvents: textVis ? "auto" : "none", transition: `opacity ${dur(0.5)} ${EASE}, transform ${dur(0.6)} ${EASE}`, background: "rgba(255,255,255,.55)", backdropFilter: "blur(10px)", WebkitBackdropFilter: "blur(10px)", border: "1px solid rgba(23,24,28,.1)", borderRadius: 9, padding: 8, zIndex: 8 }}>
              {!narrow && (
                <>
                  <div className="shrink-0 overflow-hidden" style={{ width: 40, height: 40, borderRadius: 4 }}><Art a={album} size={40} /></div>
                  <div className="min-w-0 flex-1" style={{ fontSize: 10, lineHeight: 1.35 }}>
                    <div className="truncate" style={{ fontWeight: 600 }}>{album.title} · {album.artist}</div>
                    <div className="flex items-center gap-1.5">
                      <span className="flex items-end gap-[1.5px]" style={{ height: 9 }}>
                        {[0, 1, 2, 3].map((b) => (
                          <span key={b} style={{ width: 2, height: 9, background: INK, transformOrigin: "50% 100%", transform: playing ? undefined : "scaleY(.3)", animation: playing && !rm ? `rw-eq ${0.6 + b * 0.13}s ease-in-out ${b * -0.2}s infinite` : undefined }} />
                        ))}
                      </span>
                      <span className="truncate" style={{ color: SOFT }}>{album.track}</span>
                    </div>
                  </div>
                </>
              )}
              <div className="flex shrink-0 items-center gap-1">
                <button aria-label="Previous record" onClick={() => stepShelf(-1)} className="grid place-items-center" style={{ width: 22, height: 22 }}><SkipBack style={{ width: 12, height: 12 }} fill={INK} /></button>
                <button aria-label={playing ? "Pause" : "Play"} onClick={togglePlay} className="grid place-items-center rounded-full" style={{ width: 26, height: 26, background: INK, color: "#fff" }}>
                  {playing ? <Pause style={{ width: 11, height: 11 }} fill="#fff" /> : <Play style={{ width: 11, height: 11, marginLeft: 1 }} fill="#fff" />}
                </button>
                <button aria-label="Next record" onClick={() => stepShelf(1)} className="grid place-items-center" style={{ width: 22, height: 22 }}><SkipForward style={{ width: 12, height: 12 }} fill={INK} /></button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
