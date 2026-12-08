"use client";
/* eslint-disable @next/next/no-img-element */
/*
 * Oak & Ember: a quiet, warm furniture-studio template. Inter Tight throughout, espresso / taupe / sand
 * palette on near-white, a film hero, giant category words with inline photos, a stacked "new item"
 * story, project case studies, an accordion of services and a photo-strip footer.
 */
import { useRef, useState, type FormEvent, type ReactNode } from "react";
import { Inter_Tight } from "next/font/google";
import { ArrowDown, ArrowUp, Armchair, Grid3x3, Paintbrush, PencilRuler, Ruler, Sofa, Star } from "lucide-react";
import { px, type WorkSite } from "@/content/work";
import { BASE_PATH } from "@/lib/base-path";
import { CountUp, Marquee, P, Reveal, SampleBadge, useInView, useScrollY } from "../kit";

const it = Inter_Tight({ subsets: ["latin"], weight: ["300", "400", "500", "600"] });

const INK = "#392615";
const BODY = "#585048";
const TAUPE = "#736557";
const SAND = "#d0b69f";
const ACC = "#956e4b";
const BAR = "#4a3828";
const BG = "#f6f6f6";

/* Extra Pexels photos (checked for subject): workshop, makers, wood and rooms. */
const X = {
  sofa: "1866149", // tan leather sofa in a sunlit studio
  bedroom: "1329711", // bed with a wooden canopy frame
  jointer: "5974013", // hands feeding a board through a jointer
  crew: "5974021", // carpenter at the bench
  shavings: "5974022", // shavings and a tape on the workbench
  drill: "5974034", // drilling a dowel hole
  ravi: "5974045", // carpenter portrait in the workshop
  meera: "4491436", // designer portrait
  sketch: "4491472", // hand sketching a cabinet
  sketch2: "4491470", // the same sketch, closer
  rings: "172289", // end grain of a teak log
  grain: "129733", // light wood grain
};
const xp = (id: string, w = 1200) => px(id, w);

const EASE = "cubic-bezier(.2,.75,.2,1)";

/* ------------------------------------------------------------------ small pieces */

function Tag({ n, label, light = false }: { n: string; label: string; light?: boolean }) {
  return (
    <div className="flex items-center justify-between text-[15px] md:text-[16px]">
      <span style={{ color: light ? "rgba(255,255,255,.8)" : ACC }}>{n}</span>
      <span style={{ color: light ? "rgba(255,255,255,.9)" : BODY }}>{label}</span>
    </div>
  );
}

function LongArrow({ dir = "right", className = "" }: { dir?: "right" | "left"; className?: string }) {
  return (
    <svg viewBox="0 0 78 14" fill="none" className={className} style={{ transform: dir === "left" ? "scaleX(-1)" : undefined }} aria-hidden>
      <path d="M0 7h76M70 1l6 6-6 6" stroke="currentColor" strokeWidth="1.4" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

function Dots({ color = "currentColor" }: { color?: string }) {
  return <span className="grid grid-cols-2 gap-[4px]">{[0, 1, 2, 3].map((k) => <i key={k} className="block size-[4px] rounded-[1px]" style={{ background: color }} />)}</span>;
}

function Pill({ href, children, light = true, className = "" }: { href: string; children: ReactNode; light?: boolean; className?: string }) {
  return (
    <a href={href} className={`oe-pill group inline-flex items-center gap-7 rounded-full border py-[9px] pl-5 pr-4 text-[16px] tracking-[-0.03em] transition-colors duration-500 ${light ? "border-white/80 text-white hover:bg-white hover:text-[#392615]" : "border-[#392615]/70 text-[#392615] hover:bg-[#392615] hover:text-white"} ${className}`}>
      {children}
      <LongArrow className="w-[22px] transition-transform duration-500 group-hover:translate-x-1" />
    </a>
  );
}

function Stars({ n = 5 }: { n?: number }) {
  return <span className="flex gap-[3px]">{[0, 1, 2, 3, 4].map((k) => <Star key={k} className="size-[14px]" strokeWidth={0} fill={k < n ? TAUPE : "#d9d9d9"} />)}</span>;
}

function Avatar({ name }: { name: string }) {
  const ini = name.split(" ").map((w) => w[0]).slice(0, 2).join("");
  return <span className="grid size-[30px] shrink-0 place-items-center rounded-full text-[11px] font-medium text-white" style={{ background: `linear-gradient(135deg, ${ACC}, ${INK})` }}>{ini}</span>;
}

/* ------------------------------------------------------------------ data */

const CATS: { w: string; img?: string; kind?: "rect" | "pill" | "wide" | "circle"; before?: boolean }[] = [
  { w: "Sofas", img: xp(X.sofa, 500), kind: "rect" },
  { w: "Side tables", img: "p2", kind: "pill", before: true },
  { w: "Chairs" },
  { w: "Dining tables", img: "p11", kind: "wide" },
  { w: "Sideboards" },
  { w: "Cane & rattan", img: "p13", kind: "circle", before: true },
];

type Piece = { n: string; tag: string; price: string; img: string; big?: boolean };

/* ------------------------------------------------------------------ sections */

function Category({ c, i, src }: { c: (typeof CATS)[number]; i: number; src?: string }) {
  const [ref, on] = useInView<HTMLDivElement>(0.3);
  const size = { rect: "w-[1.05em] rounded-[0.12em]", pill: "w-[1.55em] rounded-full", wide: "w-[1.82em] rounded-[0.12em]", circle: "w-[0.78em] rounded-full" }[c.kind ?? "rect"];
  const img = src ? (
    <span className={`relative inline-block h-[0.78em] shrink-0 overflow-hidden align-middle ${size}`} style={{ transform: on ? "none" : "scale(.6)", opacity: on ? 1 : 0, transition: `transform 1.1s ${i * 90 + 200}ms ${EASE}, opacity .8s ${i * 90 + 200}ms` }}>
      <img src={src} alt="" className="size-full object-cover transition-transform duration-700 group-hover:scale-110" />
    </span>
  ) : null;
  return (
    <div ref={ref} className="group flex cursor-default items-center justify-center gap-[0.2em] leading-[1] transition-colors duration-500 hover:text-[#392615]"
      style={{ opacity: on ? 1 : 0, transform: on ? "none" : "translateY(30px)", transition: `opacity .9s ${i * 90}ms ${EASE}, transform .9s ${i * 90}ms ${EASE}, color .5s` }}>
      {c.before && img}
      <span className="pb-[0.06em]">{c.w}</span>
      {!c.before && img}
    </div>
  );
}

function PiecesSlider({ pieces }: { pieces: Piece[] }) {
  const viewport = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const [idx, setIdx] = useState(0);
  const [shift, setShift] = useState(0);
  const [atEnd, setAtEnd] = useState(false);
  const go = (d: number) => {
    const t = track.current, v = viewport.current;
    if (!t || !v) return;
    const max = Math.max(0, t.scrollWidth - v.clientWidth);
    const kids = Array.from(t.children) as HTMLElement[];
    let next = Math.min(kids.length - 1, Math.max(0, idx + d));
    let s = Math.min(max, kids[next].offsetLeft);
    if (d > 0 && shift >= max) { next = idx; s = shift; }
    setIdx(next);
    setShift(s);
    setAtEnd(s >= max - 1);
  };
  return (
    <>
      <div ref={viewport} className="overflow-hidden">
        <div ref={track} className="flex items-start gap-4 md:gap-[26px]" style={{ transform: `translateX(${-shift}px)`, transition: `transform 1s ${EASE}` }}>
          {pieces.map((p, i) => (
            <Reveal key={p.n} y={20} delay={(i % 3) * 120} className={`group shrink-0 ${p.big ? "w-[78vw] sm:w-[48vw] md:w-[calc((100%-52px)*0.4)]" : "w-[66vw] sm:w-[40vw] md:w-[calc((100%-52px)*0.3)]"}`}>
              <a href="#contact" className="block">
                <div className={`relative overflow-hidden rounded-[6px] bg-[#e9e5df] ${p.big ? "h-[460px] md:h-[min(695px,48vw)]" : "h-[340px] md:h-[min(468px,32.5vw)]"}`}>
                  <img src={p.img} alt={p.n} loading="lazy" className="size-full object-cover transition-transform duration-[1200ms] group-hover:scale-[1.05]" style={{ transitionTimingFunction: EASE }} />
                  <span className="absolute right-4 top-4 rounded-[3px] bg-white px-[5px] py-[2px] text-[11px] font-medium uppercase tracking-[-0.02em]" style={{ color: TAUPE }}>{p.tag}</span>
                  <span className="absolute inset-x-4 bottom-4 flex translate-y-3 items-center justify-between rounded-full bg-white/90 px-4 py-2 text-[14px] opacity-0 backdrop-blur transition-all duration-500 group-hover:translate-y-0 group-hover:opacity-100" style={{ color: INK }}>
                    Ask about this piece <LongArrow className="w-[22px]" />
                  </span>
                </div>
                <div className="mt-[14px] flex items-baseline justify-between gap-4 text-[17px] tracking-[-0.03em] md:text-[18px]">
                  <span style={{ color: INK }}>{p.n}</span>
                  <span className="text-[15px]" style={{ color: TAUPE }}>{p.price}</span>
                </div>
              </a>
            </Reveal>
          ))}
        </div>
      </div>
      <div className="mt-10 flex items-center justify-between gap-6">
        <p className="max-w-[60%] text-[17px] tracking-[-0.03em] md:text-[18px]" style={{ color: BODY }}>We furnish whole homes, or make you a single chair</p>
        <div className="flex items-center gap-4" style={{ color: ACC }}>
          <button type="button" aria-label="Previous pieces" onClick={() => go(-1)} disabled={shift === 0} className="p-1 transition-opacity duration-300 enabled:hover:-translate-x-1 disabled:opacity-25"><LongArrow dir="left" className="w-[46px] md:w-[76px]" /></button>
          <button type="button" aria-label="Next pieces" onClick={() => go(1)} disabled={atEnd} className="p-1 transition duration-300 enabled:hover:translate-x-1 disabled:opacity-25"><LongArrow className="w-[46px] md:w-[76px]" /></button>
        </div>
      </div>
    </>
  );
}

function Spec({ k, v }: { k: string; v: ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-6 border-b border-black/15 py-[22px] text-[16px] tracking-[-0.03em] md:text-[18px]">
      <span className="font-medium" style={{ color: INK }}>{k}</span>
      <span className="text-right" style={{ color: BODY }}>{v}</span>
    </div>
  );
}

const SWATCHES = [["Natural ash", "#d8bfa4"], ["Smoked oak", TAUPE], ["Dark walnut", INK]] as const;

function Featured({ site }: { site: WorkSite }) {
  const [sw, setSw] = useState(0);
  const stack = [P(site, 15, 1400), P(site, 2, 1400), P(site, 0, 1400)];
  return (
    <section id="featured" className="scroll-mt-20 pb-20 md:pb-28">
      {/* banner */}
      <div className="relative h-[300px] overflow-hidden md:h-[360px]">
        <img src={P(site, 3, 2000)} alt="" className="absolute inset-0 size-full object-cover object-[50%_72%]" />
        <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(57,38,21,.5),rgba(57,38,21,.05))]" />
        <div className="relative flex h-full flex-col justify-end px-5 pb-8 text-white md:px-[50px] md:pb-[34px]">
          <Reveal y={20}><p className="text-[18px] font-medium tracking-[-0.04em]">Featured</p></Reveal>
          <Reveal y={20} delay={120}><h2 className="text-[clamp(64px,8.4vw,122px)] font-normal leading-[.95] tracking-[-0.07em]">New piece</h2></Reveal>
        </div>
      </div>

      <div className="grid gap-10 px-5 md:grid-cols-[1fr_1fr] md:gap-[26px] md:px-[50px]">
        {/* details */}
        <div className="pt-12 md:pt-14">
          <div className="md:sticky md:top-[110px]">
            <Reveal y={20}><h3 className="text-[clamp(36px,3.2vw,46px)] leading-[1.05] tracking-[-0.05em]" style={{ color: INK }}>Meet the Kora lounge chair</h3></Reveal>
            <Reveal y={20} delay={100}>
              <p className="mt-8 text-[16px]" style={{ color: ACC }}>About:</p>
              <p className="mt-3 max-w-[640px] text-[17px] leading-[1.45] tracking-[-0.02em] md:text-[18px]" style={{ color: BODY }}>
                A low, deep lounge chair with a seat and back pressed from layers of ash veneer, so it flexes slightly when you lean back. Light enough to move from the balcony to the reading corner, and oiled by hand in our Koramangala workshop.
              </p>
            </Reveal>
            <Reveal y={20} delay={160} className="mt-6">
              <Spec k="Dimensions:" v="H 78 cm × W 62 cm × D 70 cm" />
              <Spec k="Weight:" v="7.5 kg" />
              <Spec k="Use:" v="Living rooms, studies and covered balconies" />
              <Spec k="Material:" v="Bent ash ply, solid ash legs" />
              <Spec k="Finish:" v={SWATCHES[sw][0]} />
              <div className="flex items-center justify-between gap-6 border-b border-black/15 py-[18px] text-[16px] tracking-[-0.03em] md:text-[18px]">
                <span className="font-medium" style={{ color: INK }}>Colour:</span>
                <span className="flex gap-2">
                  {SWATCHES.map(([n, c], i) => (
                    <button key={n} type="button" aria-label={n} onClick={() => setSw(i)} className="size-[26px] rounded-full transition-transform duration-300 hover:scale-110"
                      style={{ background: c, boxShadow: i === sw ? `0 0 0 2px ${BG}, 0 0 0 3px ${INK}` : "none" }} />
                  ))}
                </span>
              </div>
              <div className="mt-8 flex flex-wrap items-center gap-5">
                <span className="text-[30px] tracking-[-0.05em]" style={{ color: INK }}>₹14,900</span>
                <Pill href="#contact" light={false}>Order this chair</Pill>
              </div>
            </Reveal>
            <Reveal y={20} delay={100} className="mt-10 hidden md:block">
              <div className="relative overflow-hidden rounded-[6px]">
                <img src={xp(X.sketch, 1200)} alt="A designer sketching the Kora chair" loading="lazy" className="h-[300px] w-full object-cover object-[50%_70%] grayscale-[35%]" />
                <span className="absolute bottom-3 left-3 rounded-full bg-white/90 px-3 py-1 text-[13px]" style={{ color: INK }}>From the sketchbook, March 2026</span>
              </div>
            </Reveal>
          </div>
        </div>

        {/* stacked photos */}
        <div className="md:-mt-[160px]">
          {stack.map((src, i) => (
            <div key={src} className="sticky mb-6 overflow-hidden rounded-[8px] bg-[#c9c6c3] shadow-[0_-20px_40px_-30px_rgba(0,0,0,.35)] md:mb-[90px]" style={{ top: 100 + i * 14 }}>
              <img src={src} alt="The Kora lounge chair" loading="lazy" className="h-[440px] w-full object-cover md:h-[min(780px,56vw)]" />
            </div>
          ))}
        </div>
      </div>
      <div className="mt-6 px-5 md:mt-10 md:px-[50px]"><Tag n="04" label="Featured" /></div>
    </section>
  );
}

type Project = { pos?: string; title: string; task: string; made: string[]; big: string; small: string; who: string; place: string; said: string; stars: number };

function ProjectRow({ p, last }: { p: Project; last: boolean }) {
  return (
    <div className={`grid gap-8 py-12 md:grid-cols-2 md:gap-[26px] md:py-[52px] ${last ? "" : "border-b border-black/15"}`}>
      <div>
        <Reveal y={20}>
          <p className="text-[16px]" style={{ color: TAUPE }}>Project</p>
          <h3 className="mt-2 max-w-[620px] text-[clamp(32px,3vw,44px)] leading-[1.05] tracking-[-0.05em]" style={{ color: INK }}>{p.title}</h3>
          <p className="mt-8 text-[16px]" style={{ color: ACC }}>Brief:</p>
          <p className="mt-2 max-w-[430px] text-[17px] leading-[1.45] tracking-[-0.02em] md:text-[18px]" style={{ color: BODY }}>{p.task}</p>
        </Reveal>
        <div className="mt-9 grid gap-6 sm:grid-cols-[310px_1fr]">
          <Reveal y={20} delay={100} className="group overflow-hidden rounded-[10px]">
            <img src={p.small} alt="" loading="lazy" style={{ objectPosition: p.pos }} className="h-[300px] w-full object-cover transition-transform duration-[1200ms] group-hover:scale-105 sm:h-[420px]" />
          </Reveal>
          <Reveal y={20} delay={180}>
            <p className="text-[16px]" style={{ color: ACC }}>What we made:</p>
            {p.made.map((t) => <p key={t} className="mt-3 text-[17px] leading-[1.45] tracking-[-0.02em] md:text-[18px]" style={{ color: BODY }}>{t}</p>)}
          </Reveal>
        </div>
      </div>
      <Reveal y={20} delay={120} className="group relative min-h-[420px] overflow-hidden rounded-[10px] md:min-h-0">
        <img src={p.big} alt="" loading="lazy" className="absolute inset-0 size-full object-cover transition-transform duration-[1400ms] group-hover:scale-[1.04]" />
        <div className="absolute bottom-4 right-4 w-[min(258px,calc(100%-32px))] rounded-[8px] bg-white p-5 shadow-[0_20px_40px_-20px_rgba(0,0,0,.4)] md:bottom-[18px] md:right-[18px]">
          <div className="flex items-center gap-2.5"><Avatar name={p.who} /><span className="text-[16px] font-medium tracking-[-0.04em]" style={{ color: INK }}>{p.who}</span></div>
          <p className="mt-3 text-[15px] leading-[1.4]" style={{ color: BODY }}>{p.said}</p>
          <p className="mt-1 text-[13px]" style={{ color: TAUPE }}>{p.place}</p>
          <div className="mt-3"><Stars n={p.stars} /></div>
        </div>
      </Reveal>
    </div>
  );
}

const SERVICES: { t: string; d: string; I: typeof Armchair }[] = [
  { t: "Made-to-order furniture", d: "Sofas, beds, tables and chairs built for your room, not a warehouse. Most pieces are ready in four to six weeks.", I: Armchair },
  { t: "Custom sizes and finishes", d: "Send us the measurements of that awkward alcove. We draw the piece to the centimetre and send a finish sample before we cut.", I: Ruler },
  { t: "Polishing and restoration", d: "Old teak and rosewood stripped, repaired and re-oiled. We bring family pieces back without losing their history.", I: Paintbrush },
  { t: "Cane re-weaving", d: "Sagging cane seats and backs re-woven by hand by our weavers from Channapatna, in the original pattern.", I: Grid3x3 },
  { t: "Full-home furnishing", d: "One team for the whole flat or villa: layout, furniture, soft furnishings and installation, on one fixed quote.", I: Sofa },
  { t: "Design consultations", d: "An hour with our designer at the showroom or on a video call. ₹1,500, adjusted against your first order.", I: PencilRuler },
];

function Services() {
  const [open, setOpen] = useState<number | null>(null);
  return (
    <div className="border-t border-black/15">
      {SERVICES.map((s, i) => {
        const on = open === i;
        return (
          <Reveal key={s.t} y={20} delay={i * 70}>
            <button type="button" onClick={() => setOpen(on ? null : i)} aria-expanded={on}
              className="group grid w-full grid-cols-[44px_1fr_24px] items-center gap-4 border-b border-black/15 py-[26px] text-left md:grid-cols-[256px_1fr_24px] md:gap-0">
              <s.I className="size-[34px] md:size-[38px]" strokeWidth={1.1} style={{ color: INK }} />
              <span className="text-[22px] tracking-[-0.05em] transition-transform duration-500 group-hover:translate-x-2 md:text-[28px]" style={{ color: INK }}>{s.t}</span>
              <ArrowDown className="size-5 transition-transform duration-500" strokeWidth={1.3} style={{ color: BODY, transform: on ? "rotate(180deg)" : "none" }} />
              <span className="col-span-3 grid transition-[grid-template-rows] duration-500 md:col-start-2 md:col-end-3" style={{ gridTemplateRows: on ? "1fr" : "0fr" }}>
                <span className="overflow-hidden">
                  <span className="block max-w-[640px] pt-3 text-[17px] leading-[1.5] tracking-[-0.02em]" style={{ color: BODY }}>{s.d}</span>
                </span>
              </span>
            </button>
          </Reveal>
        );
      })}
    </div>
  );
}

const STEPS = [
  { t: "You get in touch", d: "Tell us about your room, send a photo, or point at a piece you liked. Our showroom team replies on WhatsApp the same day." },
  { t: "We draw it", d: "Our designer sketches the piece, picks the wood with you and fixes every size before a single board is cut." },
  { t: "The making begins", d: "Your piece is cut, joined and oiled by hand in our workshop off Hosur Road. We send progress photos along the way." },
  { t: "Delivery and care", d: "Free delivery and assembly across Bengaluru, a care kit of oil and cloth, and a five-year warranty on every joint." },
];

const REVIEWS = [
  { who: "Ananya Rao", said: "The sofa is even better in person. The delivery team assembled it, took every bit of packaging away and even moved our old one out.", n: 5 },
  { who: "Karthik Subramanian", said: "We sent a rough sketch of our dining nook and got a table and bench that fit it to the centimetre. Six months on, not a single wobble.", n: 5 },
  { who: "Farah Sheikh", said: "They re-wove my grandmother's cane chairs and matched the pattern perfectly. Honest pricing and they kept me posted all the way.", n: 5 },
  { who: "Vikram Hegde", said: "Furnished our whole Whitefield villa in eight weeks. Warm, solid pieces, and one person to call for everything. Highly recommended.", n: 4 },
];

function Contact({ site }: { site: WorkSite }) {
  const [sent, setSent] = useState(false);
  const submit = (e: FormEvent) => { e.preventDefault(); setSent(true); };
  const field = "mt-2 w-full rounded-[8px] bg-[#f4f4f4] px-3 py-[10px] text-[16px] outline-none transition-shadow placeholder:text-[#a8a29c] focus:shadow-[0_0_0_1.5px_#956e4b]";
  return (
    <section id="contact" className="relative scroll-mt-16 overflow-hidden px-5 py-16 md:px-[50px] md:py-[70px]">
      <img src={P(site, 10, 2200)} alt="" loading="lazy" className="absolute inset-0 size-full object-cover" />
      <div className="absolute inset-0 bg-[#392615]/25" />
      <Reveal y={30} className="relative mx-auto max-w-[506px] rounded-[12px] bg-white px-6 py-10 md:px-[60px] md:py-[54px]">
        {sent ? (
          <div className="py-16 text-center">
            <p className="text-[40px] tracking-[-0.06em]" style={{ color: TAUPE }}>Thank you</p>
            <p className="mt-4 text-[17px] leading-relaxed" style={{ color: BODY }}>We&apos;ll call or WhatsApp you within one working day. Prefer to talk now? Ring {site.contact.phone}.</p>
            <button type="button" onClick={() => setSent(false)} className="mt-8 text-[15px] underline underline-offset-4" style={{ color: ACC }}>Send another message</button>
          </div>
        ) : (
          <form onSubmit={submit}>
            <h2 className="text-center text-[clamp(36px,3.2vw,44px)] tracking-[-0.06em]" style={{ color: TAUPE }}>Get in touch</h2>
            <label className="mt-6 block text-[16px]" style={{ color: BODY }}>Name<input required className={field} placeholder="Priya Nair" /></label>
            <label className="mt-5 block text-[16px]" style={{ color: BODY }}>Phone or email<input required className={field} placeholder="+91 98450 00000" /></label>
            <label className="mt-5 block text-[16px]" style={{ color: BODY }}>Message<textarea rows={4} className={`${field} resize-none`} placeholder="Tell us about your room or the piece you have in mind" /></label>
            <button type="submit" className="mt-5 w-full rounded-full py-[10px] text-[16px] font-medium text-white transition-colors duration-500 hover:bg-[#392615]" style={{ background: TAUPE }}>Send message</button>
            <p className="mt-5 text-center text-[11px] font-medium uppercase tracking-[-0.02em]" style={{ color: BODY }}>We reply within one working day · {site.contact.hours}</p>
          </form>
        )}
      </Reveal>
      <div className="relative mt-12 md:mt-[70px]"><Tag n="10" label="Get in touch" light /></div>
    </section>
  );
}

/* ------------------------------------------------------------------ page */

export function FurnitureSite({ site }: { site: WorkSite }) {
  const y = useScrollY();
  const bar = y > 520;
  const [menu, setMenu] = useState(false);
  const [mail, setMail] = useState(false);

  const pieces: Piece[] = [
    { n: "Ember lounge chair", tag: "Armchair", price: "₹18,900", img: P(site, 5, 1200) },
    { n: "Weave lounge pair", tag: "Cane", price: "₹32,500", img: P(site, 4, 1200) },
    { n: "Ashwood studio armchair", tag: "Armchair", price: "₹16,800", img: P(site, 8, 1600), big: true },
    { n: "Bentwood café chair", tag: "Chair", price: "₹8,600", img: P(site, 7, 1200) },
    { n: "Mysore check armchair", tag: "Armchair", price: "₹21,500", img: P(site, 6, 1200) },
    { n: "Tan leather three-seater", tag: "Sofa", price: "₹64,000", img: xp(X.sofa, 1600), big: true },
  ];

  const projects: Project[] = [
    {
      title: "Furnishing a 2BHK in Indiranagar", big: P(site, 1, 1600), small: P(site, 0, 800), who: "Ananya & Rohit", place: "Indiranagar, Bengaluru", stars: 5,
      task: "A young couple wanted their first flat to feel bright and calm, with storage that didn't eat into a small living room.",
      made: ["Two bent-ash lounge chairs, a low side table and a pine cabinet sized to the inch for their alcove. Pale woods keep the room light from morning to evening.", "Everything was delivered and set up in a single afternoon."],
      said: "Every piece fits like it was built into the flat. Friends always ask where the chairs are from.",
    },
    {
      title: "A dining room for a family of six in Whitefield", big: P(site, 10, 1600), small: P(site, 11, 800), pos: "50% 85%", who: "Karthik S.", place: "Whitefield, Bengaluru", stars: 5,
      task: "The family wanted one table for weekday dinners, festival lunches and homework, plus chairs the kids couldn't break.",
      made: ["A solid teak table that seats six and stretches to eight, with spindle-back chairs in oiled ash.", "We matched the grain across every chair so the set looks like it grew together."],
      said: "Sunday lunches finally fit at one table. Solid, warm and not a wobble.",
    },
    {
      title: "A calm bedroom in Sarjapur", big: xp(X.bedroom, 1600), small: P(site, 14, 800), who: "Meghna P.", place: "Sarjapur Road, Bengaluru", stars: 5,
      task: "A light-filled bedroom that needed a statement bed without feeling heavy, and storage that stays out of sight.",
      made: ["A teak canopy bed with slim posts, under-bed drawers on soft-close runners, and matching bedside shelves.", "Warm lamps and linen in sand tones finish the room."],
      said: "The bedroom feels peaceful now. The bed frame is the most beautiful thing we own.",
    },
  ];

  const nav = [["Our pieces", "#pieces"], ["New piece", "#featured"], ["Homes", "#projects"], ["Services", "#services"], ["How we work", "#process"], ["Reviews", "#reviews"], ["Team", "#team"], ["Contact", "#contact"]];

  const catSrc = (img?: string) => (!img ? undefined : img.startsWith("p") ? P(site, Number(img.slice(1)), 600) : img);

  return (
    <div className={`${it.className} min-h-screen overflow-x-clip antialiased`} style={{ background: "#fff", color: INK }}>
      <style>{`
        @keyframes oe-rise { from { transform: translateY(105%); } to { transform: none; } }
        @keyframes oe-up { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: none; } }
        @keyframes oe-zoom { from { transform: scale(1.12); } to { transform: scale(1); } }
        .oe-rise { animation: oe-rise 1.2s ${EASE} both; }
        .oe-up { animation: oe-up 1s ${EASE} both; }
        .oe-zoom { animation: oe-zoom 2.6s ${EASE} both; }
        .oe-fade-x { -webkit-mask-image: linear-gradient(90deg, transparent, #000 12%, #000 88%, transparent); mask-image: linear-gradient(90deg, transparent, #000 12%, #000 88%, transparent); }
        .oe-marquee:hover > div { animation-play-state: paused; }
        @media (prefers-reduced-motion: reduce) { .oe-rise, .oe-up, .oe-zoom { animation: none !important; } }
      `}</style>

      {/* Fixed bar once past the hero */}
      <header className="fixed inset-x-0 top-0 z-50 transition-transform duration-700" style={{ transform: bar || menu ? "none" : "translateY(-101%)", background: BAR, transitionTimingFunction: EASE }}>
        <div className="flex h-[64px] items-center justify-between px-5 text-white md:h-[76px] md:px-[50px]">
          <button type="button" onClick={() => setMenu((m) => !m)} aria-expanded={menu} className="flex items-center gap-3 text-[16px] tracking-[-0.04em] md:text-[17px]">{site.name} studio <Dots /></button>
          <Pill href="#contact" className="!py-[7px] md:!py-[9px]">Get in touch</Pill>
        </div>
        <nav className="grid overflow-hidden transition-[grid-template-rows] duration-500" style={{ gridTemplateRows: menu ? "1fr" : "0fr" }}>
          <div className="min-h-0">
            <div className="grid grid-cols-2 gap-x-6 gap-y-3 border-t border-white/15 px-5 py-6 text-[20px] tracking-[-0.04em] text-white/85 sm:grid-cols-4 md:px-[50px]">
              {nav.map(([l, h]) => <a key={h} href={h} onClick={() => setMenu(false)} className="transition hover:translate-x-1 hover:text-white">{l}</a>)}
            </div>
          </div>
        </nav>
      </header>

      {/* 01 Hero */}
      <section id="top" className="relative h-[100svh] min-h-[640px] overflow-hidden text-white">
        <div className="oe-zoom absolute inset-0" style={{ transform: `translateY(${Math.min(y, 1200) * 0.3}px)` }}>
          <video className="size-full object-cover" src={`${BASE_PATH}/videos/ai/living-room.mp4`} poster={P(site, 0, 1600)} autoPlay muted loop playsInline preload="metadata" aria-hidden />
        </div>
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(57,38,21,.55)_0%,rgba(57,38,21,.3)_40%,rgba(57,38,21,.55)_100%)]" />
        <div className="relative flex h-full flex-col px-5 pb-6 pt-6 md:px-[50px] md:pb-[38px] md:pt-[34px]">
          <div className="grid grid-cols-[1fr_auto] items-start gap-6 md:grid-cols-[17.3%_28%_1fr_auto]">
            <button type="button" onClick={() => setMenu((m) => !m)} className="oe-up flex items-center gap-3 pt-2 text-[16px] tracking-[-0.04em] md:text-[17px]">{site.name} studio <Dots /></button>
            <p className="oe-up hidden pt-[3px] text-[16px] leading-[1.3] tracking-[-0.03em] md:block" style={{ animationDelay: ".1s" }}>80 Feet Road, Koramangala<br />Bengaluru 560034, India</p>
            <p className="oe-up hidden max-w-[300px] text-[26px] leading-[1.08] tracking-[-0.06em] md:block" style={{ animationDelay: ".2s" }}>We don&apos;t make throwaway furniture. We make chairs your grandchildren will fight over</p>
            <Pill href="#contact" className="oe-up" >Get in touch</Pill>
          </div>

          <p className="oe-up mt-auto max-w-[300px] pb-6 text-[21px] leading-[1.1] tracking-[-0.05em] md:hidden" style={{ animationDelay: ".2s" }}>We don&apos;t make throwaway furniture. We make chairs your grandchildren will fight over</p>
          <div className="grid items-end gap-8 md:mt-auto md:grid-cols-[1fr_548px] md:gap-6">
            <h1 className="overflow-hidden pb-[0.04em] whitespace-nowrap text-[clamp(64px,11.2vw,168px)] font-normal leading-[.86] tracking-[-0.075em]">
              {"Oak&Ember".split("").map((c, i) => <span key={i} className="oe-rise inline-block" style={{ animationDelay: `${0.35 + i * 0.05}s` }}>{c}</span>)}
            </h1>
            <a href="#featured" className="oe-up group mb-3 hidden border-y border-white/70 py-[18px] md:flex md:justify-between" style={{ animationDelay: ".8s" }}>
              <span className="flex flex-col justify-between">
                <span className="text-[26px] tracking-[-0.06em]">Meet the Kora lounge chair</span>
                <span className="text-[17px] tracking-[-0.04em] transition group-hover:translate-x-1">Read more</span>
              </span>
              <span className="size-[150px] overflow-hidden rounded-[10px]"><img src={P(site, 2, 400)} alt="The Kora lounge chair" className="size-full object-cover transition-transform duration-700 group-hover:scale-110" /></span>
            </a>
          </div>
          <div className="oe-up mt-6 flex items-center justify-between text-[16px] tracking-[-0.03em] md:grid md:grid-cols-[1fr_276px_272px]" style={{ animationDelay: "1s" }}>
            <span className="opacity-85">01</span>
            <a href="#pieces" className="transition hover:opacity-70">Our pieces</a>
            <a href="#projects" className="transition hover:opacity-70">Inspiration</a>
          </div>
        </div>
      </section>

      {/* 02 What we make */}
      <section id="make" className="px-5 pb-12 pt-20 md:px-[50px] md:pt-[90px]" style={{ background: BG }}>
        <Reveal y={20}><p className="text-center text-[22px] tracking-[-0.05em] md:text-[26px]" style={{ color: BODY }}>Made for your home</p></Reveal>
        <div className="mt-10 space-y-[0.02em] text-[clamp(44px,7vw,100px)] tracking-[-0.07em]" style={{ color: TAUPE }}>
          {CATS.map((c, i) => <Category key={c.w} c={c} i={i} src={catSrc(c.img)} />)}
        </div>
        <div className="mt-16 md:mt-[70px]"><Tag n="02" label="What we make" /></div>
      </section>

      {/* 03 Our pieces */}
      <section id="pieces" className="scroll-mt-16 px-5 pb-16 pt-20 md:px-[50px] md:pb-[70px] md:pt-[100px]">
        <Reveal y={20}>
          <h2 className="max-w-[640px] text-[clamp(32px,3.2vw,46px)] leading-[1.05] tracking-[-0.05em]" style={{ color: INK }}>
            Not just furniture. <span style={{ color: ACC }}>It&apos;s teak, cane and craft</span> you can live on.
          </h2>
        </Reveal>
        <div className="mt-12"><PiecesSlider pieces={pieces} /></div>
        <div className="mt-12 md:mt-[52px]"><Tag n="03" label="Our pieces" /></div>
      </section>

      {/* 04 Featured */}
      <Featured site={site} />

      {/* 05 Homes */}
      <section id="projects" className="scroll-mt-16">
        <div className="relative h-[560px] overflow-hidden md:h-[690px]">
          <img src={P(site, 5, 2200)} alt="" loading="lazy" className="absolute inset-0 size-full object-cover object-[50%_38%]" />
          <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(57,38,21,.1),rgba(57,38,21,.55))]" />
          <div className="relative flex h-full flex-col justify-end gap-6 px-5 pb-10 text-white md:flex-row md:items-end md:justify-between md:px-[54px] md:pb-[58px]">
            <div>
              <Reveal y={20}><p className="text-[18px] font-medium tracking-[-0.04em]">Our homes</p></Reveal>
              <Reveal y={20} delay={100}><h2 className="text-[clamp(64px,7.3vw,106px)] leading-[.95] tracking-[-0.07em]">Be inspired</h2></Reveal>
            </div>
            <Reveal y={20} delay={200}><p className="max-w-[520px] text-[clamp(24px,2.6vw,40px)] leading-[1.08] tracking-[-0.06em]">Whole-home furnishing for Bengaluru flats and villas</p></Reveal>
          </div>
        </div>
        <div className="px-5 pt-6 md:px-[50px]">
          {projects.map((p, i) => <ProjectRow key={p.title} p={p} last={i === projects.length - 1} />)}
          <div className="pb-16 pt-4 md:pb-[70px]"><Tag n="05" label="Be inspired" /></div>
        </div>
      </section>

      {/* 06 Services */}
      <section id="services" className="scroll-mt-16 px-5 pb-12 pt-20 md:px-[50px] md:pt-[80px]" style={{ background: BG }}>
        <Reveal y={20}>
          <h2 className="flex flex-wrap items-center justify-center gap-x-[0.22em] text-center text-[clamp(52px,7.4vw,106px)] leading-[1] tracking-[-0.07em]" style={{ color: TAUPE }}>
            Shaping your
            <span className="group inline-block h-[0.68em] w-[1.2em] overflow-hidden rounded-[0.12em] align-middle"><img src={P(site, 13, 500)} alt="" className="size-full object-cover transition-transform duration-700 group-hover:scale-110" /></span>
            idea
          </h2>
        </Reveal>
        <div className="mt-14"><Services /></div>
        <div className="mt-12 md:mt-[40px]"><Tag n="06" label="Our services" /></div>
      </section>

      {/* 07 How we work */}
      <section id="process" className="scroll-mt-16 px-5 pb-16 pt-20 md:px-[50px] md:pb-[70px] md:pt-[80px]">
        <Reveal y={20}><h2 className="text-[clamp(56px,7.3vw,106px)] leading-[1] tracking-[-0.07em]" style={{ color: TAUPE }}>How we work</h2></Reveal>
        <div className="mt-12 grid gap-10 md:grid-cols-[1fr_1fr] md:gap-[26px]">
          <Reveal y={20} className="group overflow-hidden rounded-[10px]">
            <img src={xp(X.jointer, 1400)} alt="A carpenter feeding a board through the jointer" loading="lazy" className="h-[420px] w-full object-cover transition-transform duration-[1400ms] group-hover:scale-[1.04] md:h-[796px]" />
          </Reveal>
          <ol className="flex flex-col justify-center gap-12 md:gap-[64px] md:pl-[26px]">
            {STEPS.map((s, i) => (
              <Reveal key={s.t} y={20} delay={i * 110}>
                <li className="group grid grid-cols-[58px_1fr] gap-6 md:gap-9">
                  <span className="grid size-[58px] place-items-center rounded-full text-[26px] tracking-[-0.04em] transition-colors duration-500 group-hover:bg-[#392615] group-hover:text-white" style={{ background: BG, color: INK }}>{i + 1}</span>
                  <span>
                    <span className="block text-[26px] leading-[1.1] tracking-[-0.06em] md:text-[28px]" style={{ color: INK }}>{s.t}</span>
                    <span className="mt-3 block max-w-[380px] text-[17px] leading-[1.35] tracking-[-0.02em]" style={{ color: BODY }}>{s.d}</span>
                  </span>
                </li>
              </Reveal>
            ))}
          </ol>
        </div>
        <div className="mt-14 md:mt-[60px]"><Tag n="07" label="How we work" /></div>
      </section>

      {/* 08 Reviews */}
      <section id="reviews" className="relative scroll-mt-16 overflow-hidden pb-16 pt-14 md:pb-[70px] md:pt-[50px]">
        <img src={xp(X.rings, 2000)} alt="" className="absolute inset-0 size-full object-cover" />
        <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(236,223,208,.8),rgba(236,223,208,.4)_55%,rgba(236,223,208,.3))]" />
        <div className="relative">
          <div className="flex flex-col gap-2 px-5 md:flex-row md:items-end md:justify-between md:px-[50px]">
            <Reveal y={20}><h2 className="text-[clamp(36px,3.2vw,46px)] tracking-[-0.06em]" style={{ color: INK }}>People say…</h2></Reveal>
            <Reveal y={20} delay={120}><p className="text-[clamp(56px,7.6vw,110px)] leading-[.9] tracking-[-0.07em] text-white">Reviews</p></Reveal>
          </div>
          <Marquee seconds={55} className="oe-fade-x oe-marquee mt-10 md:mt-12">
            {REVIEWS.map((r) => (
              <figure key={r.who} className="mr-5 w-[300px] shrink-0 rounded-[8px] bg-white p-5 shadow-[0_20px_40px_-25px_rgba(57,38,21,.45)] md:w-[381px]">
                <figcaption className="flex items-center gap-2.5"><Avatar name={r.who} /><span className="text-[16px] font-medium uppercase tracking-[-0.04em]" style={{ color: INK }}>{r.who}</span></figcaption>
                <blockquote className="mt-4 text-[16px] leading-[1.32] tracking-[-0.01em]" style={{ color: BODY }}>{r.said}</blockquote>
                <div className="mt-4"><Stars n={r.n} /></div>
              </figure>
            ))}
          </Marquee>
          <div className="mt-20 px-5 md:mt-[150px] md:px-[50px]">
            <Reveal y={20}><p className="max-w-[300px] text-[19px] leading-[1.3] tracking-[-0.04em]" style={{ color: INK }}>We furnish whole homes, or make a single piece just for you</p></Reveal>
            <div className="mt-8 flex flex-wrap gap-x-16 gap-y-6">
              {[["640", "made-to-order pieces", "delivered last year"], ["38", "homes fully", "furnished last year"]].map(([n, a, b], i) => (
                <Reveal key={n} y={20} delay={i * 140} className="flex items-end gap-3">
                  <CountUp value={n} className="text-[clamp(76px,7vw,100px)] leading-[.85] tracking-[-0.08em]" style={{ color: INK }} />
                  <span className="pb-1 text-[17px] leading-[1.25] tracking-[-0.03em]" style={{ color: BODY }}>{a}<br />{b}</span>
                </Reveal>
              ))}
            </div>
          </div>
          <div className="mt-14 px-5 md:px-[50px]"><Tag n="08" label="Reviews" /></div>
        </div>
      </section>

      {/* 09 Team + philosophy */}
      <section id="team" className="scroll-mt-16 px-5 pb-16 pt-20 md:px-[50px] md:pb-[70px] md:pt-[80px]" style={{ background: BG }}>
        <Reveal y={20}><h2 className="text-[clamp(56px,7.3vw,106px)] leading-[1] tracking-[-0.07em]" style={{ color: TAUPE }}>Meet our makers</h2></Reveal>
        <div className="mt-12 flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
          <Reveal y={20}><p className="max-w-[520px] text-[clamp(30px,3vw,40px)] leading-[1.1] tracking-[-0.06em]" style={{ color: INK }}>Designers, carpenters and weavers <span style={{ color: ACC }}>shaping your home</span></p></Reveal>
          <Reveal y={20} delay={120} className="flex items-center gap-4">
            <span className="flex">{[X.ravi, X.meera, X.crew].map((id, i) => <img key={id} src={xp(id, 120)} alt="" className="size-[50px] rounded-full border-2 object-cover" style={{ borderColor: BG, marginLeft: i ? -12 : 0 }} />)}</span>
            <span className="text-[17px] tracking-[-0.03em]" style={{ color: TAUPE }}>A 22-person team</span>
          </Reveal>
        </div>
        <div className="mt-10 grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-[23px]">
          {[
            { img: xp(X.ravi, 800), n: "Ravi Kumar", r: "Founder & master carpenter" },
            { img: xp(X.meera, 800), n: "Meera Iyer", r: "Furniture designer" },
            { img: xp(X.crew, 800), n: "The workshop", r: "14 carpenters, Hosur Road" },
            { img: P(site, 4, 800), n: "Cane weavers", r: "Our partners in Channapatna" },
          ].map((m, i) => (
            <Reveal key={m.n} y={20} delay={i * 110} className="group relative overflow-hidden rounded-[8px]">
              <img src={m.img} alt={m.n} loading="lazy" className="h-[260px] w-full object-cover transition-transform duration-[1200ms] group-hover:scale-[1.05] md:h-[520px]" />
              <div className="absolute inset-x-0 bottom-0 bg-[linear-gradient(180deg,transparent,rgba(57,38,21,.7))] p-4 pt-16 text-white md:p-7 md:pt-24">
                <p className="text-[17px] tracking-[-0.04em] md:text-[20px]">{m.n}</p>
                <p className="text-[13px] opacity-85 md:text-[15px]">{m.r}</p>
              </div>
            </Reveal>
          ))}
        </div>

        <div className="mt-20 md:mt-[70px]">
          <Reveal y={20}><h3 className="text-[clamp(36px,3.2vw,46px)] tracking-[-0.06em]" style={{ color: INK }}>Our design <span style={{ color: ACC }}>philosophy</span></h3></Reveal>
          <Reveal y={20} delay={100}><p className="mt-6 max-w-[400px] text-[17px] leading-[1.45] tracking-[-0.02em] md:text-[18px]" style={{ color: BODY }}>Furniture should be built for the way you live. Every order starts with your room, the people who use it and the wood we&apos;ll work with.</p></Reveal>
          <div className="mt-12 grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-[23px]">
            {[
              { img: xp(X.shavings, 700), a: "Shavings and a measuring tape on the workbench" },
              { img: xp(X.rings, 700), a: "End grain of a teak log" },
              null,
              { img: xp(X.sketch2, 700), a: "A cabinet sketch in progress" },
              { txt: true },
              { img: P(site, 12, 700), a: "Light falling across a finished chair" },
              { img: xp(X.drill, 700), a: "Drilling a dowel joint by hand" },
            ].map((c, i) =>
              c === null ? (
                <Reveal key={i} y={20} delay={200} className="col-span-2 flex items-end md:col-span-1">
                  <p className="text-[17px] leading-[1.45] tracking-[-0.02em] md:text-[18px]" style={{ color: BODY }}>Every detail is drawn and agreed with you before the first board is cut.</p>
                </Reveal>
              ) : "txt" in c ? (
                <Reveal key={i} y={20} className="col-span-2 flex items-start md:col-span-1">
                  <p className="text-[17px] leading-[1.45] tracking-[-0.02em] md:text-[18px]" style={{ color: BODY }}>From the first sketch to delivery day, we build for the next fifty years, not the next sale.</p>
                </Reveal>
              ) : (
                <Reveal key={i} y={20} delay={(i % 4) * 100} className="group overflow-hidden rounded-[8px]">
                  <img src={c.img} alt={c.a} loading="lazy" className="aspect-square w-full object-cover transition-transform duration-[1200ms] group-hover:scale-[1.06]" />
                </Reveal>
              ),
            )}
          </div>
        </div>
        <div className="mt-14 md:mt-[60px]"><Tag n="09" label="Our team" /></div>
      </section>

      {/* 10 Contact */}
      <Contact site={site} />

      {/* 11 Social */}
      <section id="social" className="relative overflow-hidden px-5 py-16 md:px-[50px] md:pb-[70px] md:pt-[80px]">
        <img src={xp(X.grain, 2200)} alt="" loading="lazy" className="absolute inset-0 size-full object-cover" />
        <div className="absolute inset-0 bg-[#e4d3c2]/55" />
        <div className="relative">
          <Reveal y={20}><h2 className="text-[clamp(36px,3.2vw,46px)] tracking-[-0.06em]" style={{ color: INK }}>From our Instagram</h2></Reveal>
          <div className="mt-10 grid grid-cols-2 gap-3 md:mt-12 md:grid-cols-4 md:gap-[25px]">
            {[9, 6, 14, 8].map((k, i) => (
              <Reveal key={k} y={20} delay={i * 100}>
                <a href="https://www.instagram.com/" target="_blank" rel="noreferrer" className="group relative block overflow-hidden rounded-[8px]">
                  <img src={P(site, k, 700)} alt="" loading="lazy" className="aspect-square w-full object-cover transition-transform duration-[1200ms] group-hover:scale-[1.07]" />
                  <span className="absolute inset-0 bg-[#392615]/0 transition-colors duration-500 group-hover:bg-[#392615]/25" />
                  <span className="absolute bottom-4 right-4 grid size-9 place-items-center rounded-full bg-[#392615]/55 text-white backdrop-blur transition-transform duration-500 group-hover:scale-110">
                    <svg viewBox="0 0 24 24" className="size-[18px]" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.5" cy="6.5" r=".8" fill="currentColor" /></svg>
                  </span>
                </a>
              </Reveal>
            ))}
          </div>
          <div className="mt-12"><Tag n="11" label="Social" /></div>
        </div>
      </section>

      {/* Footer */}
      <footer style={{ background: BG }}>
        <div className="relative overflow-hidden">
          <Reveal y={80} duration={1400}>
            <p aria-hidden className="-mb-[0.2em] select-none whitespace-nowrap pl-[2vw] pt-6 text-[18.6vw] leading-[.9] tracking-[-0.08em] text-white">Oak&amp;Ember</p>
          </Reveal>
          <a href="#top" aria-label="Back to top" className="absolute right-5 top-1/2 grid size-[64px] -translate-y-1/2 place-items-center rounded-full text-white transition-transform duration-500 hover:-translate-y-[60%] md:right-[30px] md:size-[82px]" style={{ background: INK }}>
            <ArrowUp className="size-7" strokeWidth={1.2} />
          </a>
        </div>
        <div className="bg-white px-5 pb-8 pt-12 md:px-[50px] md:pt-[50px]">
          <div className="grid gap-10 md:grid-cols-[1fr_306px_434px]">
            <ul className="space-y-3 text-[17px] tracking-[-0.03em]" style={{ color: BODY }}>
              {[["Instagram", "https://www.instagram.com/"], ["YouTube", "https://www.youtube.com/"], ["Pinterest", "https://www.pinterest.com/"], ["WhatsApp", "https://wa.me/919000022222"]].map(([l, h]) => (
                <li key={l}><a href={h} target="_blank" rel="noreferrer" className="inline-block transition hover:translate-x-1 hover:text-[#392615]">{l}</a></li>
              ))}
            </ul>
            <div>
              <p className="max-w-[200px] text-[17px] leading-[1.3] tracking-[-0.03em]" style={{ color: BODY }}>{site.contact.address}</p>
              <a href={`tel:${site.contact.phone.replace(/\s/g, "")}`} className="mt-8 block text-[28px] tracking-[-0.05em] transition hover:text-[#956e4b]" style={{ color: BODY }}>{site.contact.phone}</a>
              <p className="mt-2 text-[15px]" style={{ color: TAUPE }}>{site.contact.hours}</p>
            </div>
            <div>
              <p className="text-[clamp(36px,3.2vw,44px)] leading-[1.02] tracking-[-0.06em]" style={{ color: BODY }}>Notes from<br />the workshop</p>
              <p className="mt-3 text-[17px] tracking-[-0.03em]" style={{ color: BODY }}>New pieces and sale dates, once a month:</p>
              {mail ? (
                <p className="mt-8 rounded-[8px] bg-[#f4f4f4] px-4 py-[11px] text-[16px]" style={{ color: ACC }}>You&apos;re on the list. See you next month.</p>
              ) : (
                <form onSubmit={(e) => { e.preventDefault(); setMail(true); }} className="mt-8 flex items-center rounded-[8px] border border-black/5 bg-[#f4f4f4] pl-3 pr-3 focus-within:shadow-[0_0_0_1.5px_#956e4b]">
                  <input type="email" required placeholder="priya@mail.com" aria-label="Email address" className="min-w-0 flex-1 bg-transparent py-[11px] text-[16px] outline-none placeholder:text-[#a8a29c]" />
                  <button type="submit" aria-label="Subscribe" className="p-1 transition hover:translate-x-1" style={{ color: BODY }}><LongArrow className="w-[28px]" /></button>
                </form>
              )}
            </div>
          </div>
          <div className="mt-12 flex flex-col justify-between gap-3 border-t border-black/15 pt-7 text-[15px] tracking-[-0.02em] md:flex-row md:text-[16px]" style={{ color: BODY }}>
            <span>{site.name}, solid wood furniture made in Bengaluru. All rights reserved.</span>
            <span>Sample website by Vibly · Photos: Pexels · Film: AI-generated</span>
          </div>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4">
          {[P(site, 5, 900), P(site, 0, 900), xp(X.sofa, 900), P(site, 11, 900)].map((src, i) => (
            <div key={i} className={`group aspect-[360/400] overflow-hidden ${i === 1 ? "rounded-full" : ""}`}>
              <img src={src} alt="" loading="lazy" className="size-full object-cover transition-transform duration-[1200ms] group-hover:scale-[1.06]" />
            </div>
          ))}
        </div>
      </footer>

      <SampleBadge site={site} />
    </div>
  );
}
