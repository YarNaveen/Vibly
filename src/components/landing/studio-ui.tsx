"use client";
/**
 * Shared look for the home page (below the heroes) and the contact page:
 * Poppins headings, Inter text, an orange accent, a six-column hairline grid,
 * square buttons, the slide-in menu and the dark footer with giant letters.
 */
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import Link from "next/link";
import { ArrowUpRight, X } from "lucide-react";
import { BASE_PATH } from "@/lib/base-path";
import { CONTACT } from "@/lib/contact";
import { useInView, useProgress } from "@/components/work/kit";

export const D = "var(--font-poppins), Poppins, sans-serif"; // headings, labels, buttons
export const B = "var(--font-inter), Inter, sans-serif"; // running text
export const OR = "#ff6608";
export const EASE = "cubic-bezier(.2,.75,.2,1)";
export const vid = (n: string) => `${BASE_PATH}/videos/${n}.mp4`;
export const WA = `https://wa.me/${CONTACT.whatsapp}?text=${encodeURIComponent("Hi Vibly, I'd like videos, posters and a website for my business.")}`;
/** Content column: starts on the first hairline and ends on the last. */
export const COL = "px-5 sm:px-8 lg:px-[calc(100%/6)]";

export const NAV: [string, string][] = [["#about", "About"], ["#services", "Services"], ["#websites", "Websites"], ["#work", "Work"], ["#demo", "Demo work"], ["#how", "How it works"], ["#industries", "Industries"], ["#faq", "FAQ"]];

export function themeVars(dark: boolean) {
  return (dark
    ? { "--s-bg": "#161616", "--s-fg": "#f4f2ee", "--s-mut": "rgba(244,242,238,.58)", "--s-line": "rgba(255,255,255,.14)", "--s-line2": "rgba(255,255,255,.3)", "--s-grid": "rgba(255,255,255,.06)", "--s-card": "#222" }
    : { "--s-bg": "#ffffff", "--s-fg": "#161616", "--s-mut": "rgba(22,22,22,.58)", "--s-line": "rgba(22,22,22,.12)", "--s-line2": "rgba(22,22,22,.3)", "--s-grid": "rgba(22,22,22,.05)", "--s-card": "#f1f0ed" }) as CSSProperties;
}

/** Words that slide up one by one when they come into view. */
export function Rise({ text, className = "", style, delay = 0, stagger = 60 }: { text: string; className?: string; style?: CSSProperties; delay?: number; stagger?: number }) {
  const [ref, on] = useInView<HTMLSpanElement>(0.2);
  return (
    <span ref={ref} className={className} style={style}>
      {text.split(" ").map((w, i) => (
        <span key={i} className="inline-block overflow-hidden pb-[.08em] align-top [margin-bottom:-.08em]">
          <span className="inline-block" style={{ transform: on ? "none" : "translateY(108%)", transition: `transform 1s ${EASE} ${delay + i * stagger}ms` }}>{w}&nbsp;</span>
        </span>
      ))}
    </span>
  );
}

/** Small uppercase label that fades in. */
export function Label({ children, className = "" }: { children: ReactNode; className?: string }) {
  const [ref, on] = useInView<HTMLParagraphElement>(0.5);
  return <p ref={ref} className={`text-[11.5px] uppercase tracking-[.04em] text-[var(--s-mut)] ${className}`} style={{ fontFamily: B, opacity: on ? 1 : 0, transform: on ? "none" : "translateY(8px)", transition: `all .8s ${EASE}` }}>{children}</p>;
}

/** Text whose words turn from faint to full as the block scrolls up the screen. */
export function Fill({ text, className = "", style }: { text: string; className?: string; style?: CSSProperties }) {
  const [ref, p] = useProgress<HTMLParagraphElement>();
  const words = text.split(" ");
  const k = Math.min(1, Math.max(0, (p - 0.15) / 0.35)) * words.length;
  return <p ref={ref} className={className} style={style}>{words.map((w, i) => <span key={i} style={{ opacity: i < k ? 1 : 0.2, transition: "opacity .25s" }}>{w} </span>)}</p>;
}

/**
 * The one section heading used everywhere: a label row (name left, section number right),
 * a giant uppercase title and an optional short intro on the right.
 */
export function Heading({ label, n, title, intro, as = "h2" }: { label: string; n: string; title: string; intro?: ReactNode; as?: "h1" | "h2" }) {
  const H = as;
  return (
    <div className={COL}>
      <div className="flex items-end justify-between border-b border-[var(--s-line)] pb-3"><Label>{label}</Label><Label>({n})</Label></div>
      <div className="mt-6 grid items-end gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,300px)] lg:gap-10">
        <H className="text-[clamp(46px,7.4vw,124px)] font-extrabold uppercase leading-[.9] tracking-[-.045em]" style={{ fontFamily: D }}><Rise text={title} /></H>
        {intro && <div className="text-[14px] leading-relaxed text-[var(--s-mut)] lg:pb-2">{intro}</div>}
      </div>
    </div>
  );
}

/** Square button with an arrow that flies out and back in on hover. */
export function Btn({ children, href, dark = false, ext = false, className = "", onClick }: { children: ReactNode; href?: string; dark?: boolean; ext?: boolean; className?: string; onClick?: () => void }) {
  const cls = `group/btn inline-flex items-center gap-4 rounded-[3px] px-4 py-3 text-[11px] font-semibold uppercase tracking-[.06em] transition-[background,color,transform] duration-300 hover:-translate-y-0.5 ${dark ? "bg-[var(--s-fg)] text-[var(--s-bg)] hover:bg-[#ff6608] hover:text-white" : "bg-white text-[#161616] shadow-[0_0_0_1px_rgba(0,0,0,.1)] hover:bg-[#161616] hover:text-white"} ${className}`;
  const inner = (
    <>
      <span style={{ fontFamily: D }}>{children}</span>
      <span className="relative size-3.5 overflow-hidden">
        <ArrowUpRight className="absolute inset-0 size-3.5 transition-transform duration-500 group-hover/btn:-translate-y-full group-hover/btn:translate-x-full" style={{ transitionTimingFunction: EASE }} />
        <ArrowUpRight className="absolute inset-0 size-3.5 -translate-x-full translate-y-full transition-transform duration-500 group-hover/btn:translate-x-0 group-hover/btn:translate-y-0" style={{ transitionTimingFunction: EASE }} />
      </span>
    </>
  );
  if (!href) return <button type="button" onClick={onClick} className={cls}>{inner}</button>;
  if (href.startsWith("/")) return <Link href={href} className={cls}>{inner}</Link>;
  return <a href={href} target={ext ? "_blank" : undefined} rel={ext ? "noreferrer" : undefined} className={cls}>{inner}</a>;
}

/** Plays only while on screen. */
export function Clip({ src, className = "", style, from = 0 }: { src: string; className?: string; style?: CSSProperties; from?: number }) {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const v = ref.current; if (!v) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) v.play().catch(() => {}); else v.pause(); }, { threshold: 0.05 });
    io.observe(v);
    return () => io.disconnect();
  }, []);
  return <video ref={ref} src={`${src}#t=${from || 0.1}`} muted loop playsInline preload="metadata" className={`size-full object-cover ${className}`} style={style} />;
}

/** The six-column hairline grid behind the content. */
export function Lines({ dark = false }: { dark?: boolean }) {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 z-0 grid grid-cols-2 md:grid-cols-6">
      {Array.from({ length: 6 }).map((_, i) => <span key={i} className={`border-r ${i === 5 ? "border-transparent" : dark ? "border-white/[.07]" : "border-[var(--s-grid)]"} ${i > 1 ? "hidden md:block" : ""} ${i === 1 ? "max-md:border-transparent" : ""}`} />)}
    </div>
  );
}

/** Top-right menu button, a Dark/Light switch and the slide-in menu. `after` = id of the element the button waits for. */
export function Menu({ dark, setDark, after, home = true }: { dark: boolean; setDark: (d: boolean) => void; after?: string; home?: boolean }) {
  const [open, setOpen] = useState(false);
  const [show, setShow] = useState(!after);
  useEffect(() => {
    if (!after) return;
    const on = () => { const el = document.getElementById(after); setShow(!!el && el.getBoundingClientRect().top < 70); };
    on(); window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, [after]);
  useEffect(() => {
    if (!open) return;
    const k = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [open]);
  const href = (h: string) => (home ? h : `${BASE_PATH}/${h}`);
  return (
    <>
      <div className={`fixed right-6 top-6 z-[70] flex items-center gap-3 text-white mix-blend-difference transition-all duration-500 sm:right-8 sm:top-7 ${show || open ? "opacity-100" : "pointer-events-none -translate-y-3 opacity-0"}`}>
        <button type="button" onClick={() => setDark(!dark)} className="hidden text-[11px] font-semibold uppercase tracking-[.06em] transition hover:opacity-70 sm:block" style={{ fontFamily: D }}>{dark ? "Light" : "Dark"}</button>
        <button type="button" onClick={() => setOpen(true)} aria-label="Open menu" className="group grid h-10 w-12 place-items-center">
          <span className="relative block h-[7px] w-10"><span className="absolute inset-x-0 top-0 h-px bg-current transition-all duration-500 group-hover:left-2" /><span className="absolute inset-x-0 bottom-0 h-px bg-current transition-all duration-500 group-hover:right-2" /></span>
        </button>
      </div>
      <div className={`fixed inset-0 z-[80] bg-black/40 transition-opacity duration-500 ${open ? "opacity-100" : "pointer-events-none opacity-0"}`} onClick={() => setOpen(false)} />
      <aside className="fixed inset-y-0 right-0 z-[85] flex w-full max-w-[560px] flex-col bg-white px-6 pb-8 pt-6 text-[#161616] sm:px-10" style={{ transform: open ? "none" : "translateX(100%)", transition: `transform .8s ${EASE}` }} aria-hidden={!open}>
        <div className="flex items-center justify-between">
          <span className="text-[11px] uppercase text-black/50" style={{ fontFamily: B }}>Menu</span>
          <button type="button" onClick={() => setOpen(false)} className="inline-flex items-center gap-2 rounded-full border border-black/80 px-4 py-1.5 text-[11px] font-semibold uppercase transition hover:bg-black hover:text-white" style={{ fontFamily: D }} tabIndex={open ? 0 : -1}>Close <X className="size-3.5" /></button>
        </div>
        <nav className="mt-8 flex-1 overflow-y-auto">
          {[...NAV, ["/contact", "Contact"] as [string, string]].map(([h, l], i) => {
            const cls = "group flex items-center gap-6 border-b border-black/10 py-2.5";
            const st: CSSProperties = { opacity: open ? 1 : 0, transform: open ? "none" : "translateX(40px)", transition: `all .7s ${EASE} ${open ? 150 + i * 60 : 0}ms` };
            const body = (
              <>
                <span className="w-6 text-[11px] text-black/45 transition-colors group-hover:text-[#ff6608]">{String(i + 1).padStart(2, "0")}</span>
                <span className="text-[clamp(28px,min(5vw,6.4vh),54px)] font-bold uppercase leading-none tracking-[-.035em] transition-transform duration-500 group-hover:translate-x-3" style={{ fontFamily: D }}>{l}</span>
              </>
            );
            return h.startsWith("/")
              ? <Link key={h} href={h} onClick={() => setOpen(false)} tabIndex={open ? 0 : -1} className={cls} style={st}>{body}</Link>
              : <a key={h} href={href(h)} onClick={() => setOpen(false)} tabIndex={open ? 0 : -1} className={cls} style={st}>{body}</a>;
          })}
        </nav>
        <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
          <button type="button" onClick={() => setDark(!dark)} className="text-[11px] font-semibold uppercase underline-offset-4 hover:underline" style={{ fontFamily: D }} tabIndex={open ? 0 : -1}>{dark ? "Light mode" : "Dark mode"}</button>
          <Link href="/contact" onClick={() => setOpen(false)} className="inline-flex items-center gap-3 rounded-[3px] bg-[#161616] px-4 py-3 text-[11px] font-semibold uppercase tracking-[.06em] text-white transition hover:bg-[#ff6608]" style={{ fontFamily: D }} tabIndex={open ? 0 : -1}>Start a project <ArrowUpRight className="size-3.5" /></Link>
        </div>
      </aside>
    </>
  );
}

/** Dark footer: a closing line, four columns, a bottom bar and giant VIBLY letters. */
export function Footer({ home = true }: { home?: boolean }) {
  const [ref, on] = useInView<HTMLDivElement>(0.15);
  const href = (h: string) => (home ? h : `${BASE_PATH}/${h}`);
  return (
    <footer className="relative overflow-hidden bg-[#161616] text-white" style={{ "--s-mut": "rgba(255,255,255,.5)", "--s-line": "rgba(255,255,255,.16)", "--s-fg": "#fff", "--s-bg": "#161616" } as CSSProperties}>
      <Lines dark />
      <div className={`${COL} relative pt-24 md:pt-32`}>
        <div className="flex items-end justify-between border-b border-[var(--s-line)] pb-3"><Label>Contact</Label><Label>(Let&apos;s talk)</Label></div>
        <Fill text="Have a business worth showing? Tell us about it. We'll make the videos, posters and website to prove it." className="mt-8 max-w-[980px] text-[clamp(30px,4.2vw,64px)] font-light leading-[1.08] tracking-[-.035em]" style={{ fontFamily: D }} />
        <div className="mt-20 grid grid-cols-2 gap-10 md:grid-cols-4 md:gap-0">
          <div><p className="text-[11px] uppercase text-white/45">Index</p><ul className="mt-4 space-y-1.5 text-[11px] font-semibold uppercase" style={{ fontFamily: D }}>{NAV.map(([h, l], i) => <li key={h}><a href={href(h)} className="inline-block transition hover:translate-x-1 hover:text-[#ff6608]">{String(i + 1).padStart(2, "0")} {l}</a></li>)}</ul></div>
          <div><p className="text-[11px] uppercase text-white/45">Vibly</p><ul className="mt-4 space-y-1.5 text-[11px] font-semibold uppercase" style={{ fontFamily: D }}><li>AI studio for local business</li><li>Made in India</li><li>Replies within a day</li></ul></div>
          <div><p className="text-[11px] uppercase text-white/45">Talk to us</p><ul className="mt-4 space-y-1.5 text-[11px] font-semibold uppercase" style={{ fontFamily: D }}><li><a href={WA} target="_blank" rel="noreferrer" className="inline-block transition hover:translate-x-1 hover:text-[#ff6608]">WhatsApp</a></li><li><a href={`tel:${CONTACT.tel}`} className="inline-block transition hover:translate-x-1 hover:text-[#ff6608]">{CONTACT.phone}</a></li><li><Link href="/contact" className="inline-block transition hover:translate-x-1 hover:text-[#ff6608]">Contact form</Link></li></ul></div>
          <div className="col-span-2 md:col-span-1">
            <p className="text-[11px] uppercase text-white/45">Email</p>
            <a href={`mailto:${CONTACT.email}`} className="mt-3 block whitespace-nowrap text-[clamp(18px,1.3vw,24px)] font-semibold leading-tight tracking-[-.02em] transition hover:opacity-80" style={{ fontFamily: D, color: OR }}>{CONTACT.email}</a>
            <div className="mt-6"><Btn href="/contact">Start a project</Btn></div>
          </div>
        </div>
      </div>
      <div className="relative mt-20 border-t border-white/25">
        <div className={`${COL} flex flex-wrap justify-between gap-4 py-5 text-[11px] uppercase text-white/55`} style={{ fontFamily: D }}>
          <span>© 2026 Vibly</span><span>Chat · Create · Publish</span><a href="#top" onClick={(e) => { e.preventDefault(); window.scrollTo({ top: 0, behavior: "smooth" }); }} className="transition hover:text-white">Back to top ↑</a>
        </div>
      </div>
      <div ref={ref} className="relative overflow-hidden px-3">
        <p className="select-none text-center text-[clamp(110px,30vw,520px)] font-extrabold uppercase leading-[.78] tracking-[-.06em]" style={{ fontFamily: D }}>
          {"VIBLY".split("").map((c, i) => <span key={i} className="inline-block transition-colors duration-300 hover:text-[#ff6608]" style={{ transform: on ? "none" : "translateY(70%)", transition: `transform 1.4s ${EASE} ${i * 90}ms, color .3s` }}>{c}</span>)}
        </p>
      </div>
    </footer>
  );
}
