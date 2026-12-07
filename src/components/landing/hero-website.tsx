"use client";
/* eslint-disable react-hooks/refs -- refs are read only inside pointer handlers, which the step helpers wire up */
import Link from "next/link";
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type PointerEvent as RPE, type ReactNode } from "react";
import { ArrowLeft, Bell, Check, ChevronDown, FileText, Home, Image as ImageIcon, Layers, LayoutTemplate, MessageCircle, Minus, MoreVertical, Move, PanelLeft, Pencil, Play, Plus, RotateCcw, RotateCw, Search, Sparkles, Video, X } from "lucide-react";
import { WORK } from "@/content/work";
import { Grass } from "./grass";

/** Length in design units: 1u = 1/144 of the viewport (10px at 1440px wide), see .lp-hero in globals.css. */
export const u = (n: number) => `calc(var(--u) * ${n})`;
const BLUE = "#1B48E8", INK = "#0B0B0F", ORANGE = "#E8853A", VIOLET = "#8B5CF6";
const SERIF = "var(--l-serif)", SANS = "var(--l-sans)";
const AVATARS = "https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261202_130651_c9bdb65d-3c1a-46b7-8fca-9306bb4f480f.png&w=600&q=88";

export function Avatar({ i, size, ring }: { i: number; size: number; ring?: string }) {
  return <span className="inline-block shrink-0 rounded-full" style={{ width: u(size), height: u(size), backgroundImage: `url(${AVATARS})`, backgroundSize: "300% 200%", backgroundPosition: `${(i % 3) * 50}% ${Math.floor(i / 3) * 100}%`, boxShadow: ring ? `0 0 0 ${u(0.2)} ${ring}` : undefined }} />;
}

/** Vibly mark: a white disc with a blue upward leaf. */
export function LeafLogo({ size = 3.2, color = BLUE }: { size?: number; color?: string }) {
  return (
    <span className="grid shrink-0 place-items-center rounded-full bg-white" style={{ width: u(size), height: u(size) }}>
      <svg viewBox="0 0 24 24" style={{ width: "58%", height: "58%" }} fill={color}><path d="M12 2c4.6 3.6 6.6 7.4 6 11.2-.5 3.2-2.7 5.4-5 6.1V22h-2v-2.7c-2.3-.7-4.5-2.9-5-6.1C5.4 9.4 7.4 5.6 12 2Zm0 4.2c-.9 1.7-1.2 4.4-.8 8.6l.8.9.8-.9c.4-4.2.1-6.9-.8-8.6Z" /></svg>
    </span>
  );
}

type StepId = "page" | "booking" | "section";
const HOME_POS: Record<StepId, { x: number; y: number }> = { page: { x: 4, y: 10 }, booking: { x: 31, y: 4 }, section: { x: 33, y: 19 } };

type StepProps = { title: string; text: string; style: CSSProperties; ref: (el: HTMLDivElement | null) => void; onPointerDown: (e: RPE<HTMLDivElement>) => void; onPointerMove: (e: RPE<HTMLDivElement>) => void; onPointerUp: () => void; onPointerCancel: () => void };
function StepCard({ title, text, style, ref, ...h }: StepProps) {
  return (
    <div ref={ref} {...h} className="absolute select-none overflow-hidden bg-white" style={{ ...style, width: u(19), borderRadius: u(0.9) }}>
      <div className="flex items-center justify-between" style={{ background: "#EEE8FD", color: "#6A3FD8", padding: `${u(0.7)} ${u(1.1)}`, fontSize: u(1.15), fontWeight: 500 }}>{title}<MoreVertical style={{ width: u(1.3), height: u(1.3) }} /></div>
      <div style={{ padding: `${u(1)} ${u(1.1)}`, fontSize: u(1.25), color: INK }}>{text}</div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Dashboard                                                           */
/* ------------------------------------------------------------------ */
function Dashboard() {
  const ruler = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLDivElement>(null);
  const els = useRef<Record<StepId, HTMLDivElement | null>>({ page: null, booking: null, section: null });
  const [uPx, setUPx] = useState(10);
  const [pos, setPos] = useState(HOME_POS);
  const [zoom, setZoom] = useState(0.8);
  const [held, setHeld] = useState<StepId | null>(null);
  const [dragged, setDragged] = useState(false);
  const [saved, setSaved] = useState<"saved" | "saving">("saved");
  const [published, setPublished] = useState(false);
  const [sizes, setSizes] = useState<Record<StepId, { w: number; h: number }>>({ page: { w: 0, h: 0 }, booking: { w: 0, h: 0 }, section: { w: 0, h: 0 } });
  const drag = useRef<{ id: StepId; px: number; py: number; x: number; y: number } | null>(null);
  const saveTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useLayoutEffect(() => {
    const measure = () => {
      if (ruler.current) setUPx(ruler.current.offsetWidth / 100);
      const m = (id: StepId) => ({ w: els.current[id]?.offsetWidth ?? 0, h: els.current[id]?.offsetHeight ?? 0 });
      setSizes({ page: m("page"), booking: m("booking"), section: m("section") });
    };
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, []);

  const down = (id: StepId) => (e: RPE<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { id, px: e.clientX, py: e.clientY, x: pos[id].x, y: pos[id].y };
    setHeld(id);
    setDragged(true);
  };
  const move = (e: RPE<HTMLDivElement>) => {
    const d = drag.current, cv = canvasRef.current, el = d && els.current[d.id];
    if (!d || !cv || !el) return;
    const k = uPx * zoom;
    const maxX = cv.offsetWidth / k - el.offsetWidth / uPx, maxY = cv.offsetHeight / k - el.offsetHeight / uPx;
    const x = Math.min(Math.max(0, d.x + (e.clientX - d.px) / k), Math.max(0, maxX));
    const y = Math.min(Math.max(0, d.y + (e.clientY - d.py) / k), Math.max(0, maxY));
    setPos((p) => ({ ...p, [d.id]: { x, y } }));
  };
  const up = () => {
    if (!drag.current) return;
    drag.current = null;
    setHeld(null);
    setSaved("saving");
    clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => setSaved("saved"), 900);
  };

  // Connector from the page card's right edge to the left edge of another step, as an S-curve.
  const path = (to: StepId) => {
    const a = sizes.page, b = sizes[to];
    if (!a.w || !b.w) return "";
    const x1 = pos.page.x * uPx + a.w, y1 = pos.page.y * uPx + a.h / 2;
    const x2 = pos[to].x * uPx, y2 = pos[to].y * uPx + b.h / 2;
    const c = Math.max(30, Math.abs(x2 - x1) * 0.5);
    return `M${x1},${y1} C${x1 + c},${y1} ${x2 - c},${y2} ${x2},${y2}`;
  };

  const stepStyle = (id: StepId): CSSProperties => ({
    left: u(pos[id].x), top: u(pos[id].y), touchAction: "none",
    boxShadow: held === id ? `0 0 0 ${u(0.25)} ${BLUE}, 0 ${u(1.6)} ${u(3.2)} rgba(16,32,90,.28)` : `0 ${u(0.4)} ${u(1.2)} rgba(16,32,90,.10)`,
    cursor: held === id ? "grabbing" : "grab", zIndex: held === id ? 5 : 2, transition: "box-shadow .2s",
  });
  const handlers = (id: StepId) => ({ ref: (el: HTMLDivElement | null) => { els.current[id] = el; }, onPointerDown: down(id), onPointerMove: move, onPointerUp: up, onPointerCancel: up, style: stepStyle(id) });

  const ic = { width: u(1.5), height: u(1.5) };
  return (
    <div className="relative flex select-none overflow-hidden bg-white text-left" style={{ width: "100%", height: "100%", fontFamily: SANS, color: INK, borderRadius: u(1.2) }}>
      <div ref={ruler} aria-hidden className="pointer-events-none absolute opacity-0" style={{ width: u(100), height: 1 }} />
      {/* Sidebar */}
      <aside className="flex shrink-0 flex-col border-r border-black/[.07]" style={{ width: u(17.5), background: "#FAFAFB", padding: u(1.4), gap: u(1.2), fontSize: u(1.25) }}>
        <div className="flex items-center justify-between"><span className="flex items-center font-semibold" style={{ gap: u(0.7), fontSize: u(1.45) }}><LeafLogo size={2.2} />Vibly</span><PanelLeft style={ic} className="text-black/40" /></div>
        <div className="flex items-center justify-between rounded-full border border-black/10 bg-white text-black/40" style={{ padding: `${u(0.7)} ${u(1.1)}` }}><span className="flex items-center" style={{ gap: u(0.6) }}><Search style={ic} />Search…</span><span>⌘ F</span></div>
        <p className="font-medium uppercase tracking-[.08em] text-black/40" style={{ fontSize: u(1), marginTop: u(0.6) }}>Overview</p>
        {[[Home, "Home"], [LayoutTemplate, "Website"], [ImageIcon, "Posters"], [Video, "Videos"]].map(([I, l], k) => {
          const Icon = I as typeof Home;
          return <span key={l as string} className="flex items-center rounded-[6px]" style={{ gap: u(0.8), padding: `${u(0.7)} ${u(0.8)}`, background: k === 1 ? "#ECECEF" : undefined, fontWeight: k === 1 ? 500 : 400, color: k === 1 ? INK : "rgba(0,0,0,.6)" }}><Icon style={ic} />{l as string}</span>;
        })}
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top bar */}
        <div className="flex shrink-0 items-center justify-between border-b border-black/[.06] bg-white" style={{ height: u(4.9), padding: `0 ${u(1.6)}`, fontSize: u(1.25) }}>
          <span className="truncate text-black/45">Projects / Saffron Table / <b className="font-medium text-black">Website</b></span>
          <span className="flex items-center" style={{ gap: u(0.8) }}>
            {[MessageCircle, Bell].map((I, k) => <span key={k} className="grid place-items-center rounded-full border border-black/10" style={{ width: u(3), height: u(3) }}><I style={{ width: u(1.4), height: u(1.4) }} /></span>)}
            <span className="flex items-center rounded-full text-white" style={{ background: VIOLET, padding: `${u(0.75)} ${u(1.3)}`, gap: u(0.5), fontWeight: 500 }}>Ask Mitra <Sparkles style={{ width: u(1.2), height: u(1.2) }} /></span>
            <Avatar i={4} size={3} />
          </span>
        </div>

        {/* Work area */}
        <div className="relative flex-1 overflow-hidden" style={{ background: "#EFEFF1", backgroundImage: "radial-gradient(rgba(0,0,0,.16) 1px, transparent 1px)", backgroundSize: `${u(1.9)} ${u(1.9)}` }}>
          {/* Canvas with draggable steps */}
          <div ref={canvasRef} className="absolute max-[900px]:!right-0" style={{ top: u(6.6), left: 0, right: u(20), bottom: 0 }}>
            <div className="absolute left-0 top-0 origin-top-left transition-transform duration-300" style={{ width: `${100 / zoom}%`, height: `${100 / zoom}%`, transform: `scale(${zoom})` }}>
              <svg className="pointer-events-none absolute inset-0 size-full overflow-visible">
                {(["booking", "section"] as StepId[]).map((t) => <path key={t} d={path(t)} fill="none" stroke={ORANGE} strokeWidth={Math.max(1.5, uPx * 0.2)} strokeDasharray={`${uPx * 0.7} ${uPx * 0.5}`} style={{ animation: "lp-march 1s linear infinite" }} />)}
              </svg>
              <StepCard {...handlers("page")} title="Page" text="Home page created" />
              <div ref={(el) => { els.current.booking = el; }} onPointerDown={down("booking")} onPointerMove={move} onPointerUp={up} onPointerCancel={up} className="absolute flex select-none items-center rounded-full bg-white" style={{ ...stepStyle("booking"), padding: `${u(0.6)} ${u(1.4)} ${u(0.6)} ${u(0.6)}`, gap: u(0.8), fontSize: u(1.25), fontWeight: 500 }}>
                <span className="grid place-items-center rounded-full text-white" style={{ width: u(2.4), height: u(2.4), background: "#EF4444" }}><Plus style={{ width: u(1.3), height: u(1.3) }} /></span>Add booking button
              </div>
              <StepCard {...handlers("section")} title="Section" text="Hero with full-bleed photo" />
            </div>
          </div>

          {/* Title bar */}
          <div className="absolute flex items-center justify-between rounded-[10px] bg-white shadow-[0_1px_2px_rgba(0,0,0,.06)]" style={{ top: u(1.2), left: u(1.2), right: u(1.2), height: u(4.4), padding: `0 ${u(1.2)}`, fontSize: u(1.25) }}>
            <span className="flex items-center font-medium" style={{ gap: u(0.8) }}><ArrowLeft style={ic} />Saffron Table website<span className="rounded-[4px] bg-black/[.06] font-medium text-black/50" style={{ fontSize: u(0.95), padding: `${u(0.2)} ${u(0.6)}` }}>{published ? "LIVE" : "DRAFT"}</span></span>
            <span className="flex items-center" style={{ gap: u(0.9) }}>
              <span className="flex items-center max-[560px]:hidden" style={{ gap: u(0.4), color: saved === "saved" ? "#16A34A" : "rgba(0,0,0,.45)" }}><RotateCw style={{ width: u(1.2), height: u(1.2) }} className={saved === "saving" ? "animate-spin" : ""} />{saved === "saved" ? "Saved just now" : "Saving…"}</span>
              <span className="flex max-[900px]:hidden">{[0, 2, 5].map((k, j) => <span key={k} style={{ marginLeft: j ? u(-0.8) : 0 }}><Avatar i={k} size={2.6} ring="#fff" /></span>)}</span>
              <span className="h-[60%] w-px bg-black/10 max-[900px]:hidden" style={{ height: u(2.2) }} />
              <span className="rounded-full border border-black/15 max-[900px]:hidden" style={{ padding: `${u(0.6)} ${u(1.2)}` }}>Save Draft</span>
              <button onClick={() => setPublished((p) => !p)} className="flex items-center rounded-full font-medium text-white transition" style={{ padding: `${u(0.6)} ${u(1.3)}`, background: published ? "#16A34A" : INK, gap: u(0.4) }}>{published ? <>Published <Check style={{ width: u(1.2), height: u(1.2) }} /></> : "Publish"}</button>
              <MoreVertical style={ic} />
            </span>
          </div>

          {/* Hint */}
          <span className="pointer-events-none absolute left-1/2 flex -translate-x-1/2 items-center rounded-full bg-black/75 text-white transition-opacity duration-700" style={{ top: u(7.2), padding: `${u(0.5)} ${u(1.2)}`, gap: u(0.5), fontSize: u(1.1), opacity: dragged ? 0 : 1 }}><Move style={{ width: u(1.2), height: u(1.2) }} />Drag the sections</span>

          {/* Undo + zoom */}
          <div className="absolute flex items-center rounded-full bg-white shadow-sm" style={{ left: u(1.2), bottom: u(1.2), padding: `${u(0.6)} ${u(1)}`, gap: u(1) }}>
            <button aria-label="Reset" onClick={() => { setPos(HOME_POS); setZoom(0.8); }}><RotateCcw style={ic} /></button><RotateCw style={ic} className="text-black/25" />
          </div>
          <div className="absolute flex items-center rounded-full bg-white shadow-sm max-[900px]:!right-[calc(var(--u)*1.2)]" style={{ right: u(21.2), bottom: u(1.2), padding: `${u(0.6)} ${u(1)}`, gap: u(1), fontSize: u(1.2) }}>
            <button aria-label="Zoom out" onClick={() => setZoom((z) => Math.max(0.6, Math.round((z - 0.1) * 10) / 10))}><Minus style={ic} /></button>
            <span className="tabular-nums" style={{ width: u(3.4), textAlign: "center" }}>{Math.round(zoom * 100)}%</span>
            <button aria-label="Zoom in" onClick={() => setZoom((z) => Math.min(1.1, Math.round((z + 0.1) * 10) / 10))}><Plus style={ic} /></button>
          </div>

          {/* Right panel */}
          <div className="absolute flex flex-col rounded-[10px] bg-white shadow-[0_1px_2px_rgba(0,0,0,.06)] max-[900px]:hidden" style={{ right: u(1.2), top: u(6.6), width: u(18), padding: u(1.3), gap: u(1), fontSize: u(1.2) }}>
            <div className="flex items-center justify-between"><span className="flex items-center font-medium" style={{ gap: u(0.7), fontSize: u(1.35) }}><span className="grid place-items-center rounded-full text-white" style={{ width: u(2.4), height: u(2.4), background: ORANGE }}><Layers style={{ width: u(1.2), height: u(1.2) }} /></span>Hero</span><X style={ic} className="text-black/40" /></div>
            <span className="text-black/45" style={{ fontSize: u(1.05) }}>Headline</span>
            <span className="flex items-center justify-between rounded-[6px] border border-black/10" style={{ padding: `${u(0.7)} ${u(0.9)}` }}>Slow food, bold flavours<Pencil style={{ width: u(1.1), height: u(1.1) }} className="text-black/40" /></span>
            <span className="text-black/45" style={{ fontSize: u(1.05) }}>Next section</span>
            <span className="flex items-center justify-between rounded-[6px] border border-black/10" style={{ padding: `${u(0.7)} ${u(0.9)}` }}>Menu · 7 dishes<ChevronDown style={{ width: u(1.2), height: u(1.2) }} className="text-black/40" /></span>
            <span className="flex items-center rounded-[6px] bg-black/[.04] text-black/55" style={{ padding: `${u(0.7)} ${u(0.9)}`, gap: u(0.6) }}><FileText style={{ width: u(1.2), height: u(1.2) }} />3 photos · 1 video</span>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Hero                                                                */
/* ------------------------------------------------------------------ */
const GLYPHS: ReactNode[] = [
  <circle key="a" cx="12" cy="12" r="8" />, <rect key="b" x="5" y="5" width="14" height="14" rx="2" />, <path key="c" d="M12 3 21 20H3Z" />,
  <path key="d" d="M4 12a8 8 0 0 1 16 0Z" />, <path key="e" d="M12 2 15 9l7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1Z" />, <path key="f" d="M3 12h18M12 3v18" stroke="white" strokeWidth="4" />, <circle key="g" cx="12" cy="12" r="8" fill="none" stroke="white" strokeWidth="4" />,
];

function rise(delay: number) {
  return { className: "lp-rise", style: { animationDelay: `${delay}s` } as CSSProperties };
}

export function HeroWebsite() {
  const tilt = useRef<HTMLDivElement>(null);
  const grassWrap = useRef<HTMLDivElement>(null);

  // Dashboard tilt and grass parallax follow the cursor, eased every frame.
  useEffect(() => {
    let tx = 0, ty = 0, cx = 0, cy = 0, raf = 0;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const onMove = (e: PointerEvent) => { tx = (e.clientX / window.innerWidth - 0.5) * 2; ty = (e.clientY / window.innerHeight - 0.5) * 2; };
    const loop = () => {
      raf = requestAnimationFrame(loop);
      cx += (tx - cx) * 0.08; cy += (ty - cy) * 0.08;
      if (tilt.current) tilt.current.style.transform = `translateY(calc(var(--u) * ${(cy * 0.8).toFixed(3)})) rotateX(${(-cy * 4).toFixed(3)}deg) rotateY(${(cx * 4.5).toFixed(3)}deg)`;
      if (grassWrap.current) grassWrap.current.style.transform = `translate(calc(var(--u) * ${(-cx * 1.2).toFixed(3)}), calc(var(--u) * ${(-cy * 0.5).toFixed(3)}))`;
    };
    if (!reduce) { window.addEventListener("pointermove", onMove, { passive: true }); raf = requestAnimationFrame(loop); }
    return () => { cancelAnimationFrame(raf); window.removeEventListener("pointermove", onMove); };
  }, []);

  const links: [string, string][] = [["#hero-website", "Websites"], ["#hero-video", "Videos"], ["#hero-poster", "Posters"], ["#work", "Our work"], ["#pricing", "Pricing"]];
  const line = (n: number) => rise(0.1 + n * 0.07);
  const scrollTo = useCallback((h: string) => (e: React.MouseEvent) => { const el = document.querySelector(h); if (el) { e.preventDefault(); el.scrollIntoView({ behavior: "smooth" }); } }, []);

  return (
    <section id="hero-website" className="lp-hero relative overflow-hidden text-white" style={{ height: u(96.8), background: `linear-gradient(180deg, ${BLUE} 0%, ${BLUE} 80%, #2A5BF0 100%)`, fontFamily: SANS }}>
      {/* Nav */}
      <nav className="relative z-30 flex items-center justify-between" style={{ height: u(6.6), padding: `0 ${u(1.4)}` }}>
        <div className="flex items-center">
          <Link href="/" className="flex items-center" style={{ gap: u(0.9), fontSize: u(1.9), fontWeight: 500 }}><LeafLogo />Vibly</Link>
          <div className="flex uppercase max-[900px]:hidden" style={{ marginLeft: u(8.6), gap: u(2.7), fontSize: u(1.12), letterSpacing: ".04em" }}>
            {links.map(([h, l]) => <a key={h} href={h} onClick={scrollTo(h)} className="opacity-90 transition hover:opacity-100">{l}</a>)}
          </div>
        </div>
        <div className="flex items-center" style={{ gap: u(0.8), fontSize: u(1.3), fontWeight: 500 }}>
          <Link href="/login" className="grid place-items-center rounded-full border border-white/30 max-[560px]:hidden" style={{ height: u(4.2), padding: `0 ${u(2)}` }}>Login</Link>
          <Link href="/signup" className="grid place-items-center rounded-full bg-white" style={{ height: u(4.2), padding: `0 ${u(2)}`, color: INK }}>Get Started</Link>
        </div>
      </nav>

      {/* Copy */}
      <div className="relative z-20 flex flex-col items-center text-center" style={{ marginTop: u(5) }}>
        <span {...line(0)}><span className="inline-flex items-center rounded-full border border-white/30" style={{ height: u(3.1), padding: `0 ${u(1.4)} 0 ${u(0.4)}`, gap: u(0.8), fontSize: u(1.08), letterSpacing: ".06em" }}>
          <span className="grid place-items-center rounded-full bg-white" style={{ width: u(2.3), height: u(2.3), color: BLUE }}><Layers style={{ width: u(1.2), height: u(1.2) }} /></span>AI WEBSITES · LIVE IN ONE CLICK</span></span>
        <h1 {...line(1)} style={{ ...line(1).style, fontFamily: SERIF, fontWeight: 300, letterSpacing: "-.05em", fontSize: u(6.5), lineHeight: 0.99, marginTop: u(2) }} className="lp-rise max-[560px]:!text-[calc(var(--u)*4.6)]">Websites that<br />win you customers</h1>
        <p {...line(2)} style={{ ...line(2).style, fontSize: u(1.42), marginTop: u(1.8), maxWidth: u(56), color: "rgba(255,255,255,.86)" }} className="lp-rise">Tell Vibly about your business and get a fast, beautiful website, written and designed for you. Change anything in plain words.</p>
        <div {...line(3)} className="lp-rise flex items-center max-[560px]:flex-col" style={{ ...line(3).style, marginTop: u(2.6), gap: u(2.2), fontSize: u(1.35) }}>
          <a href="#work" onClick={scrollTo("#work")} className="grid place-items-center rounded-full font-medium transition hover:-translate-y-0.5" style={{ height: u(4), padding: `0 ${u(2.2)}`, background: INK }}>See sample websites</a>
          <a href="#hero-video" onClick={scrollTo("#hero-video")} className="flex items-center font-medium" style={{ gap: u(0.6) }}><Play style={{ width: u(1.3), height: u(1.3) }} />Take a product tour</a>
        </div>
      </div>

      {/* Dashboard, behind the hills */}
      <div className="lp-dash absolute left-1/2 z-10 max-[900px]:!w-[calc(var(--u)*74)] max-[560px]:!w-[calc(var(--u)*60)] max-[560px]:!left-[calc(var(--u)*32)]" style={{ top: u(49.2), width: u(98), height: u(46), perspective: u(160) }}>
        <div ref={tilt} className="size-full will-change-transform" style={{ boxShadow: `0 ${u(3)} ${u(8)} rgba(10,30,120,.45)`, borderRadius: u(1.2) }}><Dashboard /></div>
      </div>

      {/* Grass hills */}
      <div ref={grassWrap} className="pointer-events-none absolute z-20" style={{ left: u(-1.5), right: u(-1.5), bottom: u(-10.5) }}>
        <Grass className="block w-full" style={{ aspectRatio: "21 / 9" }} />
      </div>

      {/* Logos of sample businesses */}
      <div className="absolute inset-x-0 z-30 overflow-hidden" style={{ bottom: u(4.4), maskImage: "linear-gradient(90deg, transparent, #000 18%, #000 82%, transparent)", WebkitMaskImage: "linear-gradient(90deg, transparent, #000 18%, #000 82%, transparent)" }}>
        <div className="flex w-max" style={{ animation: "marquee-x 36s linear infinite" }}>
          {[0, 1].map((k) => (
            <div key={k} className="flex shrink-0" aria-hidden={k === 1}>
              {WORK.map((w, i) => (
                <Link key={w.slug} href={`/work/${w.slug}`} className="flex items-center whitespace-nowrap opacity-95 transition hover:opacity-100" style={{ marginRight: u(7.6), gap: u(0.7), fontSize: u(2.2), fontWeight: 600, letterSpacing: "-.03em" }}>
                  <svg viewBox="0 0 24 24" fill="white" style={{ width: u(2.2), height: u(2.2) }}>{GLYPHS[i % GLYPHS.length]}</svg>{w.name.split(" ")[0].replace(/[,&]$/, "").toLowerCase()}
                </Link>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
