"use client";
import dynamic from "next/dynamic";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import {
  Pause, Play, AlertTriangle, ArrowLeft, ArrowRight, Bell, CalendarHeart, ChevronRight, Coins, Compass, FileCheck2, Lightbulb,
  MessageCircle, Megaphone, PlayCircle, Store, Volume2, VolumeX, X,
} from "lucide-react";
import { api, type Me } from "@/lib/client";
import { cx } from "@/components/ui";
import type { Expression } from "./face";
import { nextOccasion, tourFor, TOURS, type TourStep } from "./tours";
import type { RobotProps } from "./robot-sprite";

export type { Expression } from "./face";

/** Mitra, the layered 3D agent built from the agent picture (browser only). */
export const Robot = dynamic<RobotProps>(() => import("./robot-sprite"), {
  ssr: false,
  loading: () => <div className="grid size-full place-items-center"><span className="size-10 animate-pulse rounded-full bg-[#dfe6fb]" /></div>,
});

export type Suggestion = { id: string; text: string; href: string; cta: string; tone: "warn" | "tip" | "info"; icon: typeof Bell; expression: Expression };

type Bubble = { text: string; title?: string; actions?: { label: string; onClick: () => void }[] };
type AgentCtx = {
  expression: Expression;
  talking: boolean;
  say: (text: string, expression?: Expression, opts?: { title?: string; ms?: number; actions?: Bubble["actions"] }) => void;
  react: (expression: Expression, ms?: number) => void;
  startTour: () => void;
  touring: boolean;
  suggestions: Suggestion[];
};

const Ctx = createContext<AgentCtx | null>(null);
export function useAgent() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useAgent outside AgentProvider");
  return v;
}

const store = {
  get: (k: string, d: boolean) => (typeof window === "undefined" ? d : (localStorage.getItem(k) ?? String(d)) === "true"),
  set: (k: string, v: boolean) => localStorage.setItem(k, String(v)),
};

function pickVoice() {
  const voices = speechSynthesis.getVoices();
  return voices.find((v) => /en-IN/i.test(v.lang) && /female|heera|neerja|google/i.test(v.name)) || voices.find((v) => /en-IN/i.test(v.lang)) || voices.find((v) => /^en/i.test(v.lang) && /female|zira|samantha|google uk english female/i.test(v.name)) || voices.find((v) => /^en/i.test(v.lang));
}

const BASE_W = 280, BASE_H = 280; // the robot canvas is rendered once at this size and scaled
const DOCK = 150, CARD_W = 340; // size on pages without a home spot
type Box = { x: number; y: number; w: number; h: number };

/* ================================ Provider ================================ */

export function AgentProvider({ me, children }: { me: Me; children: ReactNode }) {
  const pathname = usePathname();
  const [expression, setExpression] = useState<Expression>("neutral");
  const [talking, setTalking] = useState(false);
  const [bubble, setBubble] = useState<Bubble | null>(null);
  const [voice, setVoice] = useState(() => store.get("agent:voice", true));
  const [autoTours, setAutoTours] = useState(() => store.get("agent:tours", true));
  const [menu, setMenu] = useState(false);
  const [home, setHome] = useState<Box | null>(null);
  const [glide, setGlide] = useState(false);
  const [paused, setPaused] = useState(false);
  const pausedRef = useRef(false);
  const token = useRef(0);
  const advance = useRef<ReturnType<typeof setTimeout>>(undefined);
  const goToRef = useRef<(steps: TourStep[], i: number) => void>(() => {});
  const [tour, setTour] = useState<{ steps: TourStep[]; i: number } | null>(null);
  const [rect, setRect] = useState<DOMRect | null>(null);
  const [moving, setMoving] = useState(false);
  const [view, setView] = useState({ w: 1440, h: 800 });
  const [stats, setStats] = useState<{ waiting: number; scheduled: number; campaigns: number; drafts: number } | null>(null);
  const [now] = useState(() => Date.now());
  const exprTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const bubbleTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  /* ----- voice ----- */
  const speak = useCallback((text: string, onEnd?: () => void) => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    speechSynthesis.cancel();
    if (!voice) return setTalking(false);
    const u = new SpeechSynthesisUtterance(text);
    const v = pickVoice();
    if (v) { u.voice = v; u.lang = v.lang; }
    u.rate = 1.03;
    u.pitch = 1.12;
    u.onstart = () => setTalking(true);
    u.onend = () => { setTalking(false); onEnd?.(); };
    u.onerror = () => setTalking(false);
    speechSynthesis.speak(u);
  }, [voice]);
  useEffect(() => () => { if ("speechSynthesis" in window) speechSynthesis.cancel(); }, []);

  const react = useCallback((e: Expression, ms = 3500) => {
    setExpression(e);
    clearTimeout(exprTimer.current);
    if (ms > 0) exprTimer.current = setTimeout(() => setExpression("neutral"), ms);
  }, []);

  const say = useCallback<AgentCtx["say"]>((text, e = "happy", opts = {}) => {
    setBubble({ text, title: opts.title, actions: opts.actions });
    react(e, opts.ms ?? 6000);
    speak(text);
    clearTimeout(bubbleTimer.current);
    if (!opts.actions) bubbleTimer.current = setTimeout(() => setBubble(null), opts.ms ?? Math.max(5000, text.length * 75));
  }, [react, speak]);

  /* ----- viewport ----- */
  useEffect(() => {
    const on = () => setView({ w: window.innerWidth, h: window.innerHeight });
    on();
    window.addEventListener("resize", on);
    return () => window.removeEventListener("resize", on);
  }, []);

  /* ----- react to toasts: success = happy/wow, error = sad ----- */
  useEffect(() => {
    const on = (ev: Event) => {
      const { text, tone } = (ev as CustomEvent<{ text: string; tone: string }>).detail;
      if (tone === "error") react("sad", 5000);
      else if (tone === "info") react("thinking", 3500);
      else react(/saved|ready|rendered|created|generated|published|approved/i.test(text) ? "wow" : "happy", 3500);
    };
    window.addEventListener("app:toast", on);
    return () => window.removeEventListener("app:toast", on);
  }, [react]);

  /* ----- suggestions & reminders ----- */
  useEffect(() => {
    let live = true;
    Promise.all([
      api<{ stats: { scheduled: number } }>("/api/analytics").catch(() => null),
      api<{ campaigns: { status: string }[] }>("/api/campaigns").catch(() => null),
      api<{ assets: { status: string; kind: string }[] }>("/api/assets?kind=poster,video").catch(() => null),
    ]).then(([a, c, s]) => {
      if (!live) return;
      const list = c?.campaigns || [];
      setStats({
        waiting: (s?.assets || []).filter((x) => x.status === "review" || x.status === "draft").length,
        scheduled: a?.stats.scheduled ?? 0,
        campaigns: list.length,
        drafts: list.filter((x) => ["draft", "confirmed"].includes(x.status)).length,
      });
    });
    return () => { live = false; };
  }, [pathname]);

  const suggestions = useMemo<Suggestion[]>(() => {
    const out: Suggestion[] = [];
    const b = me.business, credits = me.user.credits;
    if (credits < 25) out.push({ id: "credits", tone: "warn", icon: Coins, expression: "sad", text: credits <= 0 ? "You are out of credits, so new creations are paused." : `Only ${credits} credits left. Top up so your videos and posters don't stop.`, href: "/billing", cta: "Top up" });
    if (!b.name || !b.industry || !b.location || !b.logo_url) out.push({ id: "profile", tone: "warn", icon: Store, expression: "thinking", text: `Your business profile is missing ${[!b.name && "name", !b.industry && "industry", !b.location && "location", !b.logo_url && "logo"].filter(Boolean).join(", ")}. I use it on every poster and video.`, href: "/brand", cta: "Complete profile" });
    if (stats?.waiting) out.push({ id: "approve", tone: "info", icon: FileCheck2, expression: "happy", text: `${stats.waiting} poster${stats.waiting === 1 ? "" : "s"} and video${stats.waiting === 1 ? "" : "s"} waiting for your approval.`, href: "/library", cta: "Review" });
    if (stats && !stats.campaigns) out.push({ id: "first", tone: "tip", icon: Megaphone, expression: "wow", text: "You have no campaigns yet. Tell me about an offer and I'll plan posters, videos and captions.", href: "/assistant", cta: "Start" });
    if (stats?.drafts) out.push({ id: "drafts", tone: "info", icon: Megaphone, expression: "thinking", text: `${stats.drafts} campaign${stats.drafts === 1 ? " is" : "s are"} still a draft. Confirm the brief so production can start.`, href: "/campaigns", cta: "Open" });
    if (stats && !stats.scheduled) out.push({ id: "schedule", tone: "tip", icon: Bell, expression: "neutral", text: "Nothing is scheduled. Businesses that post 3–4 times a week grow faster.", href: "/calendar", cta: "Plan week" });
    const o = nextOccasion(now);
    if (o && o.days <= 30) out.push({ id: "occasion", tone: "tip", icon: CalendarHeart, expression: "love", text: o.days === 0 ? `Today is ${o.name}! Share a greeting poster with your customers.` : `${o.name} is in ${o.days} day${o.days === 1 ? "" : "s"}. Create a festive offer poster and reel now.`, href: "/create/poster", cta: "Create" });
    if (!(b.platforms || []).length) out.push({ id: "social", tone: "tip", icon: Compass, expression: "neutral", text: "Connect Instagram or Facebook to publish directly from here.", href: "/social", cta: "Connect" });
    return out;
  }, [me, stats, now]);

  /* ----- tours ----- */
  const measure = useCallback((step: TourStep | undefined) => {
    if (!step?.target) return setRect(null);
    const el = document.querySelector(`[data-tour="${step.target}"]`);
    setRect(el ? el.getBoundingClientRect() : null);
  }, []);

  const goTo = useCallback((steps: TourStep[], i: number) => {
    const my = ++token.current;
    clearTimeout(advance.current);
    setGlide(true);
    if (i < 0 || i >= steps.length) {
      setTour(null);
      setRect(null);
      speechSynthesis?.cancel();
      setTalking(false);
      react("happy", 2500);
      setTimeout(() => { if (token.current === my) setGlide(false); }, 1000);
      return;
    }
    const step = steps[i];
    setTour({ steps, i });
    setBubble(null);
    setMoving(true);
    const el = step.target ? document.querySelector(`[data-tour="${step.target}"]`) : null;
    el?.scrollIntoView({ block: "center", behavior: "smooth" });
    setTimeout(() => measure(step), 380);
    // Explain the step, then move on by itself (the user can still press Next / Back / pause).
    const next = (delay: number) => {
      clearTimeout(advance.current);
      advance.current = setTimeout(() => { if (token.current === my && !pausedRef.current) goToRef.current(steps, i + 1); }, delay);
    };
    const text = `${step.title}. ${step.text}`;
    const readMs = Math.max(4200, text.split(/\s+/).length * 360);
    setTimeout(() => {
      if (token.current !== my) return;
      setMoving(false);
      react(step.expression || "neutral", 0);
      speak(text, () => { if (token.current === my) next(900); });
      next(voice ? readMs * 1.3 + 2500 : readMs);
    }, 850);
  }, [measure, react, speak, voice]);
  useEffect(() => { goToRef.current = goTo; }, [goTo]);

  const togglePause = () => {
    const v = !pausedRef.current;
    pausedRef.current = v;
    setPaused(v);
    if (v) { clearTimeout(advance.current); speechSynthesis?.cancel(); setTalking(false); }
    else if (tour) { const t = tour; advance.current = setTimeout(() => goToRef.current(t.steps, t.i + 1), 1200); }
  };

  const startTour = useCallback(() => {
    setMenu(false);
    const t = tourFor(pathname);
    const steps = t.steps.filter((s) => !s.target || document.querySelector(`[data-tour="${s.target}"]`));
    localStorage.setItem(`agent:seen:${pathname}`, "1");
    pausedRef.current = false;
    setPaused(false);
    goTo(steps, 0);
  }, [pathname, goTo]);

  // Keep the spotlight on its element while scrolling / resizing.
  useEffect(() => {
    if (!tour) return;
    const step = tour.steps[tour.i];
    const id = setInterval(() => measure(step), 300);
    return () => clearInterval(id);
  }, [tour, measure]);

  // Keyboard: → next, ← back, Esc closes
  useEffect(() => {
    if (!tour) return;
    const k = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") goTo(tour.steps, tour.i + 1);
      else if (e.key === "ArrowLeft") goTo(tour.steps, tour.i - 1);
      else if (e.key === "Escape") goTo(tour.steps, -1);
    };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [tour, goTo]);

  // First visit to a page with a tour: I come and explain it. Otherwise greet once per session.
  useEffect(() => {
    const t = setTimeout(() => {
      setTour(null);
      setRect(null);
      setMenu(false);
      const seen = localStorage.getItem(`agent:seen:${pathname}`);
      if (autoTours && TOURS[pathname] && !seen) return startTour();
      if (!sessionStorage.getItem("agent:greeted")) {
        sessionStorage.setItem("agent:greeted", "1");
        const h = new Date().getHours();
        const hi = h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening";
        const first = (me.user.name || "").split(" ")[0];
        const n = suggestions.length;
        say(`${hi}${first ? `, ${first}` : ""}! ${n ? `I have ${n} suggestion${n === 1 ? "" : "s"} for you today.` : "Everything looks great today."}`, "happy", {
          title: "Welcome back", ms: 9000,
          actions: n ? [{ label: "Show me", onClick: () => { setBubble(null); setMenu(true); } }, { label: "Later", onClick: () => setBubble(null) }] : undefined,
        });
      }
    }, 1100);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  // The agent's "home": a page can reserve a spot with data-agent-home; otherwise it sits bottom-right.
  useEffect(() => {
    let last = "";
    const find = () => {
      // A page may offer several spots (e.g. a big hero spot and a small one by the title):
      // Mitra sits in the largest one that is shown.
      // Spots scrolled out of view (or hidden inside a scrolled panel) only count when no spot is visible.
      let box: Box | null = null as Box | null, seen = false;
      for (const el of document.querySelectorAll("[data-agent-home]")) {
        const r = el.getBoundingClientRect();
        if (r.width <= 0 || r.height <= 0) continue;
        const vis = shownFraction(el, r) > 0.5;
        if (seen && !vis) continue;
        if ((vis && !seen) || !box || r.width * r.height > box.w * box.h) box = { x: r.left, y: r.top, w: r.width, h: r.height };
        seen ||= vis;
      }
      const key = box ? `${Math.round(box.x)},${Math.round(box.y)},${Math.round(box.w)},${Math.round(box.h)}` : "";
      if (key !== last) { last = key; setHome(box); }
    };
    find();
    const id = setInterval(find, 250);
    window.addEventListener("scroll", find, true);
    window.addEventListener("resize", find);
    return () => { clearInterval(id); window.removeEventListener("scroll", find, true); window.removeEventListener("resize", find); };
  }, [pathname]);

  /* ----- placement ----- */
  const step = tour?.steps[tour.i];
  // Mitra keeps the same size everywhere on a page: the size of its home spot (or the dock size).
  // While touring it never drops below a readable size (small title spots grow a little on tours).
  const homeScale = home ? Math.min(home.h / BASE_H, home.w / BASE_W) : DOCK / BASE_H;
  const scale = tour ? Math.max(homeScale, 0.5) : homeScale;
  const pos = useMemo(() => {
    const { w, h } = view;
    const RW = BASE_W * scale, RH = BASE_H * scale;
    const clamp = (x: number, y: number, side: "left" | "right") => ({ x: Math.max(8, Math.min(w - RW - 8, x)), y: Math.max(8, Math.min(h - RH - 8, y)), side, s: scale });
    if (!tour) {
      if (home) return { x: home.x + (home.w - RW) / 2, y: home.y + (home.h - RH) / 2, side: "left" as const, s: scale };
      return clamp(w - RW - 12, h - RH - 6, "left");
    }
    if (!rect) return clamp(w / 2 - (RW + CARD_W) / 2, h / 2 - RH / 2, "right");
    const midY = rect.top + Math.min(rect.height, h) / 2 - RH / 2;
    const need = RW + CARD_W + 30;
    // Beside the element if there is room for robot + card, otherwise below / above it, otherwise over its corner.
    if (w - rect.right >= need) return clamp(rect.right + 10, midY, "right");
    if (rect.left >= need) return clamp(rect.left - RW - 10, midY, "left");
    const x = Math.min(rect.left + 10, w - need);
    if (h - rect.bottom >= RH * 0.8) return clamp(x, rect.bottom + 6, "right");
    if (rect.top >= RH * 0.8) return clamp(x, rect.top - RH - 6, "right");
    return clamp(rect.right - need, Math.min(rect.bottom, h) - RH, "right");
  }, [tour, rect, view, home, scale]);
  const cardLeft = pos.side === "right";
  const cardUp = pos.y > view.h / 2;
  const boxW = BASE_W * pos.s, boxH = BASE_H * pos.s;
  const onRight = pos.x + boxW / 2 > view.w / 2, onTop = pos.y + boxH / 2 < view.h / 2;

  const value: AgentCtx = { expression, talking, say, react, startTour, touring: !!tour, suggestions };
  const toggleVoice = () => { const v = !voice; setVoice(v); store.set("agent:voice", v); if (!v) { speechSynthesis.cancel(); setTalking(false); } };
  const toggleTours = () => { const v = !autoTours; setAutoTours(v); store.set("agent:tours", v); };

  return (
    <Ctx.Provider value={value}>
      {children}

      {/* Spotlight */}
      {tour && (
        <div className="pointer-events-none fixed inset-0 z-[60]">
          {rect ? (
            <div className="absolute rounded-[22px] ring-[3px] ring-[#5b8def] transition-all duration-500 ease-out"
              style={{ left: rect.left - 8, top: rect.top - 8, width: rect.width + 16, height: rect.height + 16, boxShadow: "0 0 0 9999px rgba(22,28,52,.46), 0 0 40px 6px rgba(91,141,239,.55)" }} />
          ) : <div className="absolute inset-0 bg-[rgba(22,28,52,.46)]" />}
        </div>
      )}
      {tour && <div className="fixed inset-0 z-[60]" onClick={() => goTo(tour.steps, tour.i + 1)} aria-hidden />}

      {/* The agent */}
      <div className={cx("fixed", tour || bubble || menu ? "z-[70]" : "z-[45]", glide && "transition-[left,top,width,height] duration-700 ease-[cubic-bezier(.45,.05,.2,1.1)]")}
        style={{ left: pos.x, top: pos.y, width: boxW, height: boxH }}>
        <button onClick={() => (tour ? undefined : setMenu((m) => !m))} className="relative block size-full" aria-label="Open Mitra, your AI assistant" title="Mitra · your AI assistant">
          <span className="absolute inset-x-[18%] bottom-[2%] h-[5%] rounded-full bg-[#7a6fd0]/25 blur-md" />
          <span className={cx("absolute left-0 top-0 origin-top-left", glide && "transition-transform duration-700 ease-[cubic-bezier(.45,.05,.2,1.1)]")} style={{ width: BASE_W, height: BASE_H, transform: `scale(${pos.s})` }}>
            <Robot expression={expression} talking={talking} wave={!!step?.wave && !moving} moving={moving} follow={!tour} className="size-full" />
          </span>
        </button>

        {/* Tour card */}
        {tour && step && (
          <div className={cx("page-in absolute w-[340px] rounded-[24px] border border-[#e4e7f1] bg-white p-4 text-[#1c2230] shadow-[0_24px_60px_-18px_rgba(30,40,90,.45)]", cardLeft ? "left-full ml-3" : "right-full mr-3", cardUp ? "bottom-0" : "top-0")}>
            <div className="flex items-center justify-between gap-2">
              <span className="flex items-center gap-1.5 rounded-full bg-[#eef3ff] px-2.5 py-0.5 text-[11px] text-[#4c74d9]">{!paused && <span className="size-1.5 animate-pulse rounded-full bg-[#4c74d9]" />}Step {tour.i + 1} of {tour.steps.length}{paused ? " · paused" : ""}</span>
              <span className="flex items-center gap-1">
                <button onClick={togglePause} className="grid size-7 place-items-center rounded-full text-[#7a8195] hover:bg-[#f3f5fb]" title={paused ? "Continue the tour" : "Pause the tour"}>{paused ? <Play className="size-4" /> : <Pause className="size-4" />}</button>
                <button onClick={toggleVoice} className="grid size-7 place-items-center rounded-full text-[#7a8195] hover:bg-[#f3f5fb]" title={voice ? "Mute voice" : "Turn voice on"}>{voice ? <Volume2 className="size-4" /> : <VolumeX className="size-4" />}</button>
                <button onClick={() => goTo(tour.steps, -1)} className="grid size-7 place-items-center rounded-full text-[#7a8195] hover:bg-[#f3f5fb]" title="End tour (Esc)"><X className="size-4" /></button>
              </span>
            </div>
            <p className="mt-2.5 text-[17px] font-medium leading-snug">{step.title}</p>
            <p className="mt-1 text-[13.5px] leading-relaxed text-[#525a70]">{step.text}</p>
            <div className="mt-3 h-1 overflow-hidden rounded-full bg-[#eef1f8]"><div className="h-full rounded-full bg-gradient-to-r from-[#5b8def] to-[#9b7bf3] transition-all duration-500" style={{ width: `${((tour.i + 1) / tour.steps.length) * 100}%` }} /></div>
            <div className="mt-3 flex items-center gap-2">
              <button onClick={() => goTo(tour.steps, -1)} className="text-[12.5px] text-[#7a8195] hover:text-[#1c2230]">Skip tour</button>
              <span className="flex-1" />
              {tour.i > 0 && <button onClick={() => goTo(tour.steps, tour.i - 1)} className="flex items-center gap-1 rounded-xl border border-[#e4e7f1] px-3 py-1.5 text-[13px] hover:bg-[#f6f7fb]"><ArrowLeft className="size-3.5" />Back</button>}
              <button onClick={() => goTo(tour.steps, tour.i + 1)} className="btn-blue flex items-center gap-1 rounded-xl px-3.5 py-1.5 text-[13px]">{tour.i === tour.steps.length - 1 ? "Finish" : "Next"}<ArrowRight className="size-3.5" /></button>
            </div>
          </div>
        )}

        {/* Speech bubble */}
        {!tour && bubble && (
          <div className={cx("page-in absolute w-[300px] rounded-[22px] border border-[#e4e7f1] bg-white p-4 text-[#1c2230] shadow-[0_24px_60px_-18px_rgba(30,40,90,.45)]", onRight ? "right-full mr-1" : "left-full ml-1", onTop ? "top-[18%]" : "bottom-[30%]")}>
            <button onClick={() => setBubble(null)} className="absolute right-2.5 top-2.5 grid size-6 place-items-center rounded-full text-[#7a8195] hover:bg-[#f3f5fb]" aria-label="Close"><X className="size-3.5" /></button>
            {bubble.title && <p className="pr-6 text-[12px] text-[#4c74d9]">{bubble.title}</p>}
            <p className="pr-5 text-[14px] leading-relaxed">{bubble.text}</p>
            {bubble.actions && <div className="mt-3 flex gap-2">{bubble.actions.map((a, i) => <button key={a.label} onClick={a.onClick} className={cx("rounded-xl px-3.5 py-1.5 text-[13px]", i === 0 ? "btn-blue" : "border border-[#e4e7f1] hover:bg-[#f6f7fb]")}>{a.label}</button>)}</div>}
          </div>
        )}

        {/* Menu: suggestions, reminders, settings */}
        {!tour && menu && (
          <div className={cx("page-in absolute w-[360px] overflow-hidden rounded-[26px] border border-[#e4e7f1] bg-white text-[#1c2230] shadow-[0_30px_70px_-20px_rgba(30,40,90,.5)]", onTop ? "top-full mt-2" : "bottom-full mb-2", onRight ? "right-0" : "left-0")}>
            <div className="bg-gradient-to-br from-[#5b8def] to-[#9b7bf3] px-5 pb-4 pt-4 text-white">
              <div className="flex items-start justify-between">
                <div><p className="text-[17px]">Hi{me.user.name ? `, ${me.user.name.split(" ")[0]}` : ""}! I&apos;m Mitra</p><p className="text-[12.5px] text-white/80">Your AI marketing assistant</p></div>
                <button onClick={() => setMenu(false)} className="grid size-7 place-items-center rounded-full bg-white/20 hover:bg-white/30" aria-label="Close"><X className="size-4" /></button>
              </div>
              <div className="mt-3 grid grid-cols-2 gap-2">
                <button onClick={startTour} className="flex items-center justify-center gap-1.5 rounded-xl bg-white py-2 text-[13px] text-[#3d63c9]"><PlayCircle className="size-4" />Tour this page</button>
                <Link href="/assistant" onClick={() => setMenu(false)} className="flex items-center justify-center gap-1.5 rounded-xl bg-white/20 py-2 text-[13px] hover:bg-white/30"><MessageCircle className="size-4" />Chat with me</Link>
              </div>
            </div>
            <div className="max-h-[300px] overflow-y-auto p-3 scrollbar-thin">
              <p className="px-1 pb-1.5 text-[11.5px] text-[#7a8195]">Suggestions & reminders</p>
              {suggestions.length === 0 && <p className="flex items-center gap-2 rounded-2xl bg-[#f3f8f4] p-3 text-[13px] text-emerald-800"><Lightbulb className="size-4" />All caught up. Great work!</p>}
              {suggestions.map((s) => (
                <Link key={s.id} href={s.href} onClick={() => { setMenu(false); react(s.expression); }} onMouseEnter={() => react(s.expression, 1500)}
                  className="group mb-1.5 flex items-start gap-3 rounded-2xl border border-[#eef0f6] p-3 transition hover:border-[#cfdaf8] hover:bg-[#f7f9ff]">
                  <span className={cx("grid size-9 shrink-0 place-items-center rounded-xl", s.tone === "warn" ? "bg-[#fff1f2] text-[#e0445e]" : s.tone === "info" ? "bg-[#eef3ff] text-[#4c74d9]" : "bg-[#f4efff] text-[#7c5ce0]")}>{s.tone === "warn" ? <AlertTriangle className="size-4" /> : <s.icon className="size-4" />}</span>
                  <span className="min-w-0 flex-1 text-[13px] leading-snug">{s.text}<span className="mt-1 flex items-center gap-0.5 text-[12px] text-[#4c74d9]">{s.cta}<ChevronRight className="size-3.5 transition group-hover:translate-x-0.5" /></span></span>
                </Link>
              ))}
            </div>
            <div className="flex items-center gap-2 border-t border-[#eef0f6] px-4 py-2.5 text-[12.5px]">
              <button onClick={toggleVoice} className="flex items-center gap-1.5 rounded-lg px-2 py-1 hover:bg-[#f3f5fb]">{voice ? <Volume2 className="size-3.5" /> : <VolumeX className="size-3.5" />}Voice {voice ? "on" : "off"}</button>
              <button onClick={toggleTours} className="flex items-center gap-1.5 rounded-lg px-2 py-1 hover:bg-[#f3f5fb]"><PlayCircle className="size-3.5" />Auto tours {autoTours ? "on" : "off"}</button>
            </div>
          </div>
        )}
      </div>
    </Ctx.Provider>
  );
}

/* ================================ Page hero ================================ */

/**
 * Light banner at the top of each tool page: title, the 3 steps of the tool, actions,
 * and the 3D assistant offering a tip and a guided tour.
 */
export function AgentHero({ tour, title, subtitle, steps, tips, children, className }: {
  tour: string; title: string; subtitle: string; steps?: string[]; tips?: string[]; children?: ReactNode; className?: string;
}) {
  const { startTour } = useAgent();
  const [tip, setTip] = useState(0);
  useEffect(() => {
    if (!tips?.length) return;
    const t = setInterval(() => setTip((i) => (i + 1) % tips.length), 7000);
    return () => clearInterval(t);
  }, [tips]);
  return (
    <div data-tour={tour} className={cx("relative mb-5 overflow-hidden rounded-[30px] border border-white bg-gradient-to-br from-[#eaf1ff] via-white to-[#f3edff] shadow-[0_18px_50px_-30px_rgba(56,72,130,.5)] dark:border-white/10 dark:from-[#1d2540] dark:via-[#1a1f33] dark:to-[#251f3d]", className)}>
      <span className="pointer-events-none absolute -right-10 -top-16 size-64 rounded-full bg-[#b9ccff]/40 blur-3xl" />
      <span className="pointer-events-none absolute bottom-[-60px] left-1/3 size-56 rounded-full bg-[#e5d5ff]/50 blur-3xl" />
      <div className="relative flex items-stretch gap-4 px-6 py-5">
        <div className="min-w-0 flex-1">
          <h1 className="font-light-display text-[34px] leading-tight">{title}</h1>
          <p className="mt-0.5 text-[14px] text-muted">{subtitle}</p>
          {steps && (
            <div className="mt-3.5 flex flex-wrap items-center gap-2">
              {steps.map((s, i) => (
                <span key={s} className="flex items-center gap-2">
                  <span className="flex items-center gap-2 rounded-full border border-white bg-white/85 py-1 pl-1 pr-3 text-[12.5px] shadow-sm dark:border-white/10 dark:bg-white/5">
                    <span className="grid size-6 place-items-center rounded-full bg-gradient-to-br from-[#5b8def] to-[#8e6fee] text-[11px] text-white">{i + 1}</span>{s}
                  </span>
                  {i < steps.length - 1 && <ArrowRight className="size-3.5 text-[#9aa3bd]" />}
                </span>
              ))}
            </div>
          )}
          {children && <div className="mt-4 flex flex-wrap items-center gap-2">{children}</div>}
        </div>
        <div className="hidden w-[470px] shrink-0 items-center gap-1 md:flex">
          {tips?.length ? (
            <div className="relative flex-1 rounded-[20px] rounded-br-md border border-white bg-white/90 p-3 text-[12.5px] leading-snug shadow-sm dark:border-white/10 dark:bg-white/5">
              <p className="mb-1 flex items-center gap-1 text-[11px] text-[#4c74d9]"><Lightbulb className="size-3.5" />Mitra&apos;s tip</p>
              <p key={tip} className="page-in">{tips[tip]}</p>
              <button onClick={startTour} className="mt-2 flex items-center gap-1 text-[12px] font-medium text-[#4c74d9] hover:underline"><PlayCircle className="size-3.5" />Show me how it works</button>
            </div>
          ) : <span className="flex-1" />}
          {/* Mitra lives here on this page (the one agent travels from and back to this spot). */}
          <div data-agent-home className="-my-4 h-[200px] w-[200px] shrink-0" />
        </div>
      </div>
    </div>
  );
}

/** The spot by a page title where Mitra lives on pages without a hero banner. */
/** Share of an element's box that is actually on screen (inside the window and its scrolling parents). */
function shownFraction(el: Element, r: DOMRect) {
  let l = Math.max(r.left, 0), t = Math.max(r.top, 0), rt = Math.min(r.right, window.innerWidth), b = Math.min(r.bottom, window.innerHeight);
  for (let p = el.parentElement; p && p !== document.body; p = p.parentElement) {
    const o = getComputedStyle(p).overflowY;
    if (o === "visible") continue;
    const q = p.getBoundingClientRect();
    l = Math.max(l, q.left); t = Math.max(t, q.top); rt = Math.min(rt, q.right); b = Math.min(b, q.bottom);
  }
  return Math.max(0, rt - l) * Math.max(0, b - t) / (r.width * r.height);
}

export function AgentSpot({ size = 72, className }: { size?: number; className?: string }) {
  return <div data-agent-home aria-hidden className={cx("shrink-0", className)} style={{ width: size, height: size }} />;
}
