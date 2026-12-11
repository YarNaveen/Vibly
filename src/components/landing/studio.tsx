"use client";
/**
 * Everything below the two heroes, laid out like an editorial studio site:
 * a six-column grid of hairlines, huge Poppins headings, hover-open service rows,
 * a sticky "Work" index, stacked process cards and a dark footer with giant letters.
 */
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import Link from "next/link";
import { ArrowUpRight, Play, Plus, X } from "lucide-react";
import { BASE_PATH } from "@/lib/base-path";
import { CONTACT } from "@/lib/contact";
import { useInView, useProgress, CountUp } from "@/components/work/kit";
import { POSTERS, REELS, YOUTUBE, type Item } from "./demo-work";

const D = "var(--font-poppins), Poppins, sans-serif"; // display
const B = "var(--font-inter), Inter, sans-serif"; // body
const OR = "#ff6608";
const EASE = "cubic-bezier(.2,.75,.2,1)";
const vid = (n: string) => `${BASE_PATH}/videos/${n}.mp4`;
const WA = `https://wa.me/${CONTACT.whatsapp}?text=${encodeURIComponent("Hi Vibly, I'd like videos, posters and a website for my business.")}`;
/** Content column: starts on the first hairline and ends on the last, like the reference. */
const COL = "px-5 sm:px-8 lg:px-[calc(100%/6)]";

/* ------------------------------------------------------------------ */
/* small pieces                                                        */
/* ------------------------------------------------------------------ */

/** Words that slide up one by one when they come into view. */
function Rise({ text, className = "", style, delay = 0, stagger = 60 }: { text: string; className?: string; style?: CSSProperties; delay?: number; stagger?: number }) {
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
function Label({ children, className = "" }: { children: ReactNode; className?: string }) {
  const [ref, on] = useInView<HTMLParagraphElement>(0.5);
  return <p ref={ref} className={`text-[11.5px] uppercase tracking-[.04em] text-[var(--s-mut)] ${className}`} style={{ fontFamily: B, opacity: on ? 1 : 0, transform: on ? "none" : "translateY(8px)", transition: `all .8s ${EASE}` }}>{children}</p>;
}

/** Text whose words turn from faint to full as the block scrolls up the screen. */
function Fill({ text, className = "", style }: { text: string; className?: string; style?: CSSProperties }) {
  const [ref, p] = useProgress<HTMLParagraphElement>();
  const words = text.split(" ");
  const k = Math.min(1, Math.max(0, (p - 0.18) / 0.36)) * words.length;
  return <p ref={ref} className={className} style={style}>{words.map((w, i) => <span key={i} style={{ opacity: i < k ? 1 : 0.2, transition: "opacity .25s" }}>{w} </span>)}</p>;
}

/** Square button with an arrow that flies out and back in on hover. */
function Btn({ children, href, dark = false, ext = false, className = "" }: { children: ReactNode; href: string; dark?: boolean; ext?: boolean; className?: string }) {
  const cls = `group/btn inline-flex items-center gap-4 rounded-[3px] px-4 py-3 text-[11px] font-semibold uppercase tracking-[.06em] transition-[background,color,transform] duration-300 hover:-translate-y-0.5 ${dark ? "bg-[#161616] text-white hover:bg-[#ff6608]" : "bg-white text-[#161616] shadow-[0_1px_0_rgba(0,0,0,.08),0_0_0_1px_rgba(0,0,0,.08)] hover:bg-[#161616] hover:text-white"} ${className}`;
  const inner = (
    <>
      <span style={{ fontFamily: D }}>{children}</span>
      <span className="relative size-3.5 overflow-hidden">
        <ArrowUpRight className="absolute inset-0 size-3.5 transition-transform duration-500 group-hover/btn:-translate-y-full group-hover/btn:translate-x-full" style={{ transitionTimingFunction: EASE }} />
        <ArrowUpRight className="absolute inset-0 size-3.5 -translate-x-full translate-y-full transition-transform duration-500 group-hover/btn:translate-x-0 group-hover/btn:translate-y-0" style={{ transitionTimingFunction: EASE }} />
      </span>
    </>
  );
  if (href.startsWith("/")) return <Link href={href} className={cls}>{inner}</Link>;
  return <a href={href} target={ext ? "_blank" : undefined} rel={ext ? "noreferrer" : undefined} className={cls}>{inner}</a>;
}

/** Plays only while on screen. */
function Clip({ src, className = "", style, from = 0 }: { src: string; className?: string; style?: CSSProperties; from?: number }) {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const v = ref.current; if (!v) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) v.play().catch(() => {}); else v.pause(); }, { threshold: 0.05 });
    io.observe(v);
    return () => io.disconnect();
  }, []);
  return <video ref={ref} src={`${src}#t=${from || 0.1}`} muted loop playsInline preload="metadata" className={`size-full object-cover ${className}`} style={style} />;
}

/* ------------------------------------------------------------------ */
/* data                                                                */
/* ------------------------------------------------------------------ */

const SERVICES = [
  { word: "AI VIDEOS", note: "YouTube and Instagram video ads, made from your photos", ai: true, media: { v: vid("demo/jeweller-showroom") }, text: "Cinematic video ads for your shop, your products and your offers. AI footage, your words, your prices." },
  { word: "REELS", note: "9:16 reels with captions and music", ai: true, media: { v: vid("demo/boutique-mirror") }, text: "Short vertical reels for Instagram, YouTube Shorts and WhatsApp status, with captions people read on mute." },
  { word: "POSTERS", note: "Offer posters in every size you need", media: { img: `${BASE_PATH}/posters/demo/fashion1.jpg` }, text: "Festive offers, new arrivals and menu cards in post, story, banner and print sizes, all in one style." },
  { word: "WEBSITES", note: "Complete sites with WhatsApp and booking", media: { img: `${BASE_PATH}/sites/jewellery.jpg`, top: true }, text: "A full website for your business: photos, services or menu, a map, and buttons that open WhatsApp or call." },
  { word: "CAPTIONS & VOICE", note: "In English, Hindi, Telugu, Tamil and more", ai: true, media: { v: vid("demo/greenscreen-presenter") }, text: "Captions, hashtags and voice-overs in the language your customers speak, written around what you sell." },
  { word: "POSTING PLAN", note: "Instagram, Facebook, WhatsApp and Google", media: { v: vid("demo/diwali-diya") }, text: "A calendar that keeps you posting: festival posts, weekend offers and reminders, ready before the day." },
];

const SITES = [
  { slug: "jewellery", name: "Kanak Jewels", kind: "Jewellery store", city: "Jaipur", text: "Quiet luxury for a family jeweller: cinematic AI video, 3D collection cards, a gold rate panel and private viewings booked on WhatsApp.", has: "Collections · Gold rate · Booking" },
  { slug: "fitness", name: "FORGE Strength Club", kind: "Gym & fitness", city: "Gurugram", text: "Dark, loud and made to sell memberships: a cut-out coach in the hero, programs on a drag rail and passes that read like tickets.", has: "Programs · Coaches · Passes" },
  { slug: "play-school", name: "Tinytoes Play School", kind: "Play school", city: "Bengaluru", text: "Warm and playful for parents choosing a school: a day at school, programs by age, events, teachers and admissions in three steps.", has: "Programs · Events · Admissions" },
  { slug: "restaurant", name: "Saffron Table", kind: "Restaurant", city: "Hyderabad", text: "Moody fine dining with the full menu, prices the owner confirmed, guest reviews and a table booking that lands on WhatsApp.", has: "Menu · Reviews · Table booking" },
  { slug: "fashion", name: "Vastra Studio", kind: "Fashion label", city: "Delhi", text: "A bold online store with new arrivals up front, shop by category and a bag that checks out in a few taps.", has: "Categories · New arrivals · Checkout" },
  { slug: "cafe", name: "Koki Coffee & Co.", kind: "Café", city: "Chennai", text: "Playful and colourful, made for regulars: daily specials, the full menu, events and orders on WhatsApp.", has: "Menu · Specials · Orders" },
  { slug: "home-interiors", name: "Nestwell Interiors", kind: "Home interiors", city: "Hyderabad", text: "Airy and calm, with soft neutrals and big room photos, a step-by-step process and a free home visit form.", has: "Services · Process · Home visit" },
  { slug: "health-clinic", name: "Sunrise Family Clinic", kind: "Health clinic", city: "Pune", text: "Clean and trustworthy, built around booking: doctors and specialities, timings, location and appointments.", has: "Doctors · Timings · Appointments" },
  { slug: "furniture", name: "Oak & Ember", kind: "Furniture store", city: "Bengaluru", text: "A warm catalogue with collections, product cards, shop by room and store visit details.", has: "Catalogue · Rooms · Store visit" },
  { slug: "portfolio", name: "Aarav Mehta", kind: "Photographer", city: "Mumbai", text: "Dark, cinematic and image-first: a project gallery, client list and an enquiry form for shoot dates.", has: "Gallery · Clients · Enquiry" },
];

const STEPS = [
  { n: "01", title: "Chat", text: "Tell Vibly about your business by typing or speaking in your language, and share a few photos from your phone.", pts: ["Business name and city", "What you sell and your prices", "A few photos"], v: vid("demo/butter-chicken-pov") },
  { n: "02", title: "Create", text: "Vibly designs everything in one style: video ads, reels, posters in every size, captions and your website.", pts: ["AI video ads and reels", "Posters for every size", "A full website"], v: vid("demo/furniture-assemble") },
  { n: "03", title: "Approve", text: "Prices, phone numbers and offers come only from what you confirm. Ask for changes in plain words.", pts: ["Check every price", "Ask for changes in chat", "Approve with one tap"], v: vid("demo/barista-coffee") },
  { n: "04", title: "Publish", text: "Post to Instagram, Facebook, WhatsApp and Google on a calendar that keeps you posting every week.", pts: ["Scheduled posts", "Festival reminders", "Website goes live"], v: vid("demo/diwali-diya") },
];

const INDUSTRIES = [
  { big: "FOOD", small: "Restaurants", tag: "Saffron Table", site: "restaurant", a: "Dish reels and menu site", b: "Table booking", v: vid("ai/burger") },
  { big: "CAFÉ", small: "Cafés & bakeries", tag: "Koki Coffee", site: "cafe", a: "Coffee reels and specials", b: "WhatsApp orders", v: vid("ai/coffee") },
  { big: "STYLE", small: "Fashion & sarees", tag: "Vastra Studio", site: "fashion", a: "New arrival video ads", b: "Online store", v: vid("ai/saree") },
  { big: "GOLD", small: "Jewellery", tag: "Kanak Jewels", site: "jewellery", a: "Close-up product films", b: "Gold rate and booking", v: vid("demo/bride-jewellery") },
  { big: "HOME", small: "Interiors", tag: "Nestwell", site: "home-interiors", a: "Room walkthrough videos", b: "Home visit form", v: vid("ai/living-room") },
  { big: "CARE", small: "Clinics & skincare", tag: "Sunrise Clinic", site: "health-clinic", a: "Doctor and product reels", b: "Appointments", v: vid("ai/skincare") },
  { big: "LEARN", small: "Play schools", tag: "Tinytoes", site: "play-school", a: "Admission posters", b: "Programs and fees", img: `${BASE_PATH}/sites/play-school.jpg` },
  { big: "FIT", small: "Gyms", tag: "FORGE", site: "fitness", a: "Workout reels", b: "Passes and free trial", img: `${BASE_PATH}/sites/fitness.jpg` },
];

const FAQS = [
  { tag: "Getting started", q: "What do I need to get started?", a: "Just your business name and a few photos. Vibly asks you everything else in a short chat: what you sell, where you are and who your customers are." },
  { tag: "Websites", q: "Can Vibly build my website too?", a: "Yes. Along with videos and posters, Vibly builds a complete website for your business: your photos, services or menu, prices you confirm, a map, and WhatsApp and call buttons. Open any of the ten sample sites above to see one." },
  { tag: "Accuracy", q: "Will the AI make up prices or offers?", a: "No. Prices, discounts, phone numbers and dates come only from what you confirm. A quality check flags anything that doesn't match your business profile." },
  { tag: "Sample work", q: "Are these real client projects?", a: "The work on this page is sample work for fictional businesses, made with Vibly to show what it can do. Photos are free stock from Pexels. The video clips are AI-generated and the posters in Demo work are sample designs." },
  { tag: "Languages", q: "Can I use Hindi, Telugu or other languages?", a: "Yes. Chat by typing or voice in English, Hindi, Telugu, Tamil and more, and choose the language for your posters, captions and voice-overs." },
  { tag: "Editing", q: "Can I edit what Vibly creates?", a: "Everything. Change text, colours and layout yourself, or ask for a revision in plain words." },
];

const NAV: [string, string][] = [["#services", "Services"], ["#websites", "Websites"], ["#work", "Work"], ["#demo", "Demo work"], ["#how", "How it works"], ["#industries", "Industries"], ["#faq", "FAQ"]];

/* ------------------------------------------------------------------ */
/* sections                                                            */
/* ------------------------------------------------------------------ */

function ServiceRow({ s, i, open, setOpen }: { s: (typeof SERVICES)[number]; i: number; open: boolean; setOpen: (i: number) => void }) {
  return (
    <div className="border-t border-[var(--s-line)]" onMouseEnter={() => setOpen(i)}>
      <button type="button" onClick={() => setOpen(open && !window.matchMedia("(hover: hover)").matches ? -1 : i)} className={`${COL} flex w-full items-center justify-between gap-6 py-4 text-left md:py-5`} aria-expanded={open}>
        <span className="text-[clamp(38px,7.4vw,118px)] font-extrabold uppercase leading-[.92] tracking-[-.035em] transition-colors duration-500" style={{ fontFamily: D, color: open ? "var(--s-fg)" : undefined }}>
          <Rise text={s.word} stagger={70} />
        </span>
        <span className="hidden max-w-[220px] shrink-0 text-right sm:block">
          <span className="block text-[10.5px] font-bold uppercase leading-snug tracking-[.02em]" style={{ fontFamily: D }}>{s.note}</span>
          {s.ai && <span className="mt-2 block text-[17px] font-bold" style={{ color: OR, fontFamily: D }}>AI</span>}
        </span>
      </button>
      <div className="grid transition-[grid-template-rows] duration-700" style={{ gridTemplateRows: open ? "1fr" : "0fr", transitionTimingFunction: EASE }}>
        <div className="overflow-hidden">
          <div className={`${COL} grid items-end gap-6 pb-8 md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] md:gap-10`}>
            <div className="relative aspect-[4/3] overflow-hidden rounded-[6px] bg-[var(--s-card)]" style={{ clipPath: open ? "inset(0 0 0 0)" : "inset(0 0 100% 0)", transition: `clip-path 1s ${EASE} .1s` }}>
              {s.media.v ? (open && <Clip src={s.media.v} />) : <img src={s.media.img} alt="" className={`size-full object-cover ${s.media.top ? "object-top" : ""}`} loading="lazy" />}
            </div>
            <div style={{ opacity: open ? 1 : 0, transform: open ? "none" : "translateY(14px)", transition: `all .8s ${EASE} .25s` }}>
              <p className="text-[13px] text-[var(--s-mut)] sm:hidden">{s.note}</p>
              <p className="mt-2 max-w-[560px] text-[clamp(18px,1.7vw,26px)] font-medium leading-[1.25] tracking-[-.02em]" style={{ fontFamily: D }}>{s.text}</p>
              <div className="mt-6"><Btn href={WA} ext dark>Get this for my business</Btn></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function Services() {
  const [open, setOpen] = useState(-1);
  // mouse: rows open while hovered and close when the pointer leaves the list; touch: tap a row to open it
  const leave = () => { if (window.matchMedia("(hover: hover)").matches) setOpen(-1); };
  return (
    <section id="services" className="scroll-mt-16 pt-28 md:pt-40" onMouseLeave={leave}>
      <div className={`${COL} flex items-end justify-between pb-6`}><Label>Services</Label><Label>(06)</Label></div>
      {SERVICES.map((s, i) => <ServiceRow key={s.word} s={s} i={i} open={open === i} setOpen={setOpen} />)}
      <div className="border-t border-[var(--s-line)]" />
    </section>
  );
}

function About() {
  const [pref, p] = useProgress<HTMLDivElement>();
  return (
    <section id="about" className={`${COL} scroll-mt-16 pt-28 md:pt-40`}>
      <Label>About Vibly</Label>
      <Fill text="We make small businesses look as good as they are. One chat with Vibly gives you videos, posters and a website that bring customers in. AI underneath, your business on top."
        className="mt-6 max-w-[920px] text-[clamp(30px,4.2vw,64px)] font-normal leading-[1.08] tracking-[-.035em]" style={{ fontFamily: D }} />
      <div className="mt-16 grid gap-10 md:mt-24 md:grid-cols-[3fr_2fr] md:gap-0">
        <div className="order-2 flex flex-col justify-end md:order-1 md:pr-10">
          <div className="grid grid-cols-3 gap-4 border-t border-[var(--s-line)] pt-5">
            {[["10 sample websites", "Live to open"], ["35 AI clips", "Reels and video ads"], ["51 poster designs", "Every size"]].map(([a, b]) => (
              <div key={a}><p className="text-[11px] font-bold uppercase leading-snug" style={{ fontFamily: D }}>{a}</p><p className="mt-1 text-[10.5px] font-semibold uppercase text-[var(--s-mut)]" style={{ fontFamily: D }}>{b}</p></div>
            ))}
          </div>
          <p className="mt-10 max-w-[380px] text-[14px] leading-relaxed text-[var(--s-mut)]">Everything on this page was made with Vibly for sample businesses across India: jewellers, cafés, clinics, gyms and play schools.</p>
        </div>
        <div className="order-1 md:order-2">
          <div ref={pref} className="relative aspect-[4/5] overflow-hidden rounded-[4px] bg-[var(--s-card)]">
            <div className="absolute inset-0" style={{ transform: `translateY(${(p - 0.5) * -60}px) scale(1.12)` }}><Clip src={vid("demo/silk-saree-portrait")} /></div>
            <span className="absolute inset-x-0 top-0 h-1/4 bg-gradient-to-b from-white/50 to-transparent backdrop-blur-[2px] [mask-image:linear-gradient(#000,transparent)]" />
          </div>
          <p className="mt-6 text-[14px] leading-relaxed">Vibly is an AI studio for local businesses. Tell it about your shop once, and it writes, designs and edits in one style, so every post, poster and page looks like the same brand.</p>
          <div className="mt-6"><Btn href="/contact" dark>About us</Btn></div>
        </div>
      </div>
    </section>
  );
}

function Stats() {
  const items: [string, string, string][] = [["10", "sites", "Sample websites you can open today"], ["35", "+", "AI video clips: reels and YouTube ads"], ["51", "", "Sample poster designs in every size"], ["08", "", "Kinds of business with their own look"], ["04", "+", "Languages for chat, captions and voice"], ["01", "chat", "Is all it takes to get started"]];
  return (
    <section className="mt-28 border-y border-[var(--s-line)] md:mt-40">
      <div className="grid grid-cols-2 gap-y-10 px-5 py-14 sm:px-8 md:grid-cols-3 lg:grid-cols-6 lg:px-0 lg:py-20">
        {items.map(([n, suf, l], i) => (
          <div key={l} className="lg:px-6 xl:px-8">
            <p className="flex items-start gap-1 text-[clamp(44px,5vw,84px)] font-bold leading-none tracking-[-.04em]" style={{ fontFamily: D }}>
              <CountUp value={n} />{suf && <span className="mt-[.1em] text-[.48em] font-normal tracking-normal" style={{ color: OR }}>{suf}</span>}
            </p>
            <p className="mt-4 max-w-[180px] text-[12.5px] leading-snug text-[var(--s-mut)]" style={{ transitionDelay: `${i * 60}ms` }}>{l}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

/** A full-page screenshot that scrolls itself inside its frame as the row passes. */
function SiteShot({ slug, name }: { slug: string; name: string }) {
  const [ref, p] = useProgress<HTMLAnchorElement>();
  const [h, setH] = useState(0);
  useEffect(() => {
    const el = ref.current; if (!el) return;
    const ro = new ResizeObserver(() => setH(el.clientHeight));
    ro.observe(el);
    return () => ro.disconnect();
  }, [ref]);
  const k = Math.min(1, Math.max(0, (p - 0.12) / 0.76));
  return (
    <Link ref={ref} href={`/work/${slug}`} className="group relative block h-[78vh] min-h-[460px] overflow-hidden bg-[var(--s-card)] md:h-[150vh]" aria-label={`Open the ${name} sample website`}>
      <img src={`${BASE_PATH}/sites/${slug}.jpg`} alt={`${name} sample website, full page`} loading="lazy" className="absolute inset-x-0 top-0 w-full will-change-transform" style={{ transform: `translateY(${k * h}px) translateY(${-k * 100}%)` }} />
      <span className="absolute bottom-5 right-5 inline-flex translate-y-3 items-center gap-2 rounded-full bg-[#161616] px-4 py-2.5 text-[11px] font-semibold uppercase tracking-[.06em] text-white opacity-0 transition duration-500 group-hover:translate-y-0 group-hover:opacity-100" style={{ fontFamily: D }}>Open live site <ArrowUpRight className="size-3.5" /></span>
    </Link>
  );
}

function Work() {
  return (
    <section id="work" className="relative mt-28 scroll-mt-16 md:mt-40">
      <div className="pointer-events-none relative z-10 px-5 sm:px-8 md:sticky md:top-14 md:h-0 md:text-white md:mix-blend-difference lg:px-10">
        <h2 className="text-[clamp(56px,8vw,128px)] font-extrabold leading-none tracking-[-.04em]" style={{ fontFamily: D }}><Rise text="WORK" /></h2>
      </div>
      {SITES.map((s, i) => (
        <article key={s.slug} className="grid md:grid-cols-2">
          <div className={`relative ${i % 2 ? "md:order-2" : ""}`}>
            <div className="px-5 pb-10 pt-10 sm:px-8 md:sticky md:top-0 md:px-10 md:pt-[clamp(200px,28vh,270px)] lg:pl-10">
              <p className="text-[11px] font-semibold uppercase tracking-[.06em]" style={{ fontFamily: D, color: OR }}>{String(i + 1).padStart(2, "0")} / {String(SITES.length).padStart(2, "0")}</p>
              <h3 className="mt-3 text-[clamp(28px,2.6vw,42px)] font-medium leading-[1.05] tracking-[-.03em]" style={{ fontFamily: D }}><Rise text={s.name} /></h3>
              <p className="mt-6 max-w-[400px] text-[14px] leading-relaxed text-[var(--s-mut)]">{s.text}</p>
              <dl className="mt-7 grid max-w-[460px] grid-cols-[96px_1fr] gap-y-2.5 text-[11px] font-semibold uppercase tracking-[.04em]" style={{ fontFamily: D }}>
                <dt>Business :</dt><dd>{s.kind}</dd><dt>City :</dt><dd>{s.city}</dd><dt>Pages :</dt><dd>{s.has}</dd>
              </dl>
              <div className="mt-8"><Btn href={`/work/${s.slug}`} dark>Open website</Btn></div>
            </div>
          </div>
          <div className={i % 2 ? "md:order-1" : ""}><SiteShot slug={s.slug} name={s.name} /></div>
        </article>
      ))}
    </section>
  );
}

/* ---------- demo work: a magazine grid with a lightbox ---------- */

function Lightbox({ item, close }: { item: Item; close: () => void }) {
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (e.key === "Escape") close(); };
    window.addEventListener("keydown", k);
    document.documentElement.style.overflow = "hidden";
    return () => { window.removeEventListener("keydown", k); document.documentElement.style.overflow = ""; };
  }, [close]);
  const isV = item.src.endsWith(".mp4");
  return (
    <div className="fixed inset-0 z-[90] grid place-items-center bg-black/85 p-4 backdrop-blur-sm" onClick={close} role="dialog" aria-label={item.title}>
      <button onClick={close} className="absolute right-5 top-5 inline-flex items-center gap-2 rounded-full border border-white/40 px-4 py-2 text-[11px] font-semibold uppercase tracking-[.06em] text-white transition hover:bg-white hover:text-black" style={{ fontFamily: D }}>Close <X className="size-3.5" /></button>
      <div onClick={(e) => e.stopPropagation()} className="max-h-[86vh] max-w-[min(1100px,94vw)]" style={{ animation: `st-pop .5s ${EASE}` }}>
        {isV ? <video src={item.src} autoPlay controls playsInline className="max-h-[80vh] max-w-full rounded-[6px]" /> : <img src={item.src} alt={item.title} className="max-h-[80vh] max-w-full rounded-[6px] object-contain" />}
        <p className="mt-3 text-center text-[13px] text-white/80">{item.title} · <span className="text-white/50">{item.cat}</span></p>
      </div>
    </div>
  );
}

function MediaTile({ it, open }: { it: Item; open: (it: Item) => void }) {
  const ref = useRef<HTMLVideoElement>(null);
  const isV = it.src.endsWith(".mp4");
  return (
    <button type="button" onClick={() => open(it)} onMouseEnter={() => ref.current?.play().catch(() => {})} onMouseLeave={() => ref.current?.pause()}
      className="group relative aspect-square overflow-hidden bg-[var(--s-card)] text-left" aria-label={`Open ${it.title}`}>
      {isV ? <video ref={ref} src={`${it.src}#t=${it.from || 0.5}`} muted loop playsInline preload="metadata" className="size-full object-cover grayscale-[.35] transition duration-700 group-hover:scale-105 group-hover:grayscale-0" />
        : <img src={it.src} alt={it.title} loading="lazy" className="size-full object-cover grayscale-[.35] transition duration-700 group-hover:scale-105 group-hover:grayscale-0" />}
      {isV && <span className="absolute bottom-3 right-3 grid size-9 place-items-center rounded-full bg-white/90 text-[#161616] transition duration-500 group-hover:scale-110 group-hover:bg-[#ff6608] group-hover:text-white"><Play className="ml-0.5 size-3.5 fill-current" /></span>}
    </button>
  );
}

function TextTile({ it, n, open }: { it: Item; n: number; open: (it: Item) => void }) {
  const isV = it.src.endsWith(".mp4");
  return (
    <button type="button" onClick={() => open(it)} className="group flex aspect-square flex-col justify-between bg-[var(--s-bg)] p-4 text-left transition-colors duration-500 hover:bg-[var(--s-card)] sm:p-5">
      <span className="text-[11px] uppercase" style={{ fontFamily: D }}><b style={{ color: OR }}>№ {String(n).padStart(2, "0")}</b> <span className="ml-2 text-[var(--s-mut)]">{it.cat}</span></span>
      <span>
        <span className="block text-[clamp(15px,1.25vw,19px)] font-semibold leading-tight tracking-[-.02em]" style={{ fontFamily: D }}>{it.title}</span>
        <span className="mt-4 flex items-center justify-between text-[10.5px] font-semibold uppercase tracking-[.04em]" style={{ fontFamily: D }}>
          <span className="text-[var(--s-mut)]">{isV ? "AI video" : "Poster"}</span>
          <span className="inline-flex items-center gap-1 transition group-hover:translate-x-0.5" style={{ color: OR }}>{isV ? "Play" : "View"} <ArrowUpRight className="size-3" /></span>
        </span>
      </span>
    </button>
  );
}

function Demo() {
  const [lb, setLb] = useState<Item | null>(null);
  const [all, setAll] = useState(false);
  const picks: Item[] = [REELS[0], YOUTUBE[0], POSTERS[0], REELS[4], YOUTUBE[3], POSTERS[10], REELS[5]];
  const rest = [...REELS, ...YOUTUBE, ...POSTERS].filter((x) => !picks.includes(x));
  const tiles: ReactNode[] = [];
  tiles.push(
    <div key="lead" className="flex aspect-square flex-col justify-between p-4 text-white sm:p-5" style={{ background: OR }}>
      <span className="text-[11px] font-semibold uppercase" style={{ fontFamily: D }}>This week</span>
      <span><span className="block text-[clamp(44px,4.6vw,76px)] font-bold leading-none tracking-[-.04em]" style={{ fontFamily: D }}>№ 86</span><span className="mt-2 block text-[11px] font-semibold uppercase" style={{ fontFamily: D }}>Pieces made with AI</span></span>
    </div>,
  );
  picks.forEach((it, i) => { tiles.push(<MediaTile key={`m${i}`} it={it} open={setLb} />, <TextTile key={`t${i}`} it={it} n={i + 1} open={setLb} />); });
  return (
    <section id="demo" className="mt-28 scroll-mt-16 md:mt-40">
      <div className={`${COL} grid items-end gap-6 md:grid-cols-[3fr_1fr]`}>
        <div><Label>Demo work</Label><h2 className="mt-5 text-[clamp(52px,8.6vw,140px)] font-extrabold leading-[.9] tracking-[-.045em]" style={{ fontFamily: D }}><Rise text="MADE WITH AI" /></h2></div>
        <div><Label>(Reels · ads · posters)</Label><p className="mt-4 text-[13.5px] leading-relaxed text-[var(--s-mut)]">Sample reels, YouTube ads and posters for shops across India. Tap any piece to watch it full size.</p></div>
      </div>
      <div className={`${COL} mt-14`}>
        <div className="grid grid-cols-2 gap-px bg-[var(--s-line)] sm:grid-cols-3 lg:grid-cols-4">
          {tiles}
          <button type="button" onClick={() => setAll((v) => !v)} className="group flex aspect-square flex-col justify-between bg-[#e4e0d8] p-4 text-left text-[#161616] transition-colors duration-500 hover:bg-[#161616] hover:text-white sm:p-5">
            <span className="text-[11px] font-semibold uppercase" style={{ fontFamily: D }}>The archive</span>
            <span><span className="block text-[clamp(17px,1.5vw,22px)] font-semibold leading-tight tracking-[-.02em]" style={{ fontFamily: D }}>{all ? "Show less" : `All ${rest.length} more pieces, in one grid.`}</span>
              <span className="mt-4 flex items-center justify-between text-[10.5px] font-semibold uppercase" style={{ fontFamily: D }}><span>{all ? "Close" : "Open"}</span><Plus className={`size-4 transition duration-500 ${all ? "rotate-45" : "group-hover:rotate-90"}`} /></span></span>
          </button>
        </div>
        {all && (
          <div className="mt-px grid grid-cols-3 gap-px bg-[var(--s-line)] sm:grid-cols-4 lg:grid-cols-6" style={{ animation: `st-fade .6s ${EASE}` }}>
            {rest.map((it) => <MediaTile key={it.src} it={it} open={setLb} />)}
          </div>
        )}
      </div>
      {lb && <Lightbox item={lb} close={() => setLb(null)} />}
    </section>
  );
}

function StepCard({ s, card, shade }: { s: (typeof STEPS)[number]; card: (el: HTMLDivElement | null) => void; shade: (el: HTMLDivElement | null) => void }) {
  return (
    <div ref={card} className="sticky top-16 border-t border-[var(--s-line)]" style={{ background: "var(--s-bg)" }}>
      <div ref={shade} className="pointer-events-none absolute inset-0 bg-[#9a9a9a] opacity-0" />
      <div className={`${COL} relative grid gap-8 py-14 md:min-h-[72vh] md:grid-cols-2 md:py-20`}>
        <div>
          <p className="text-[clamp(96px,13vw,210px)] font-extralight leading-[.85] tracking-[-.06em]" style={{ fontFamily: D }}>{s.n}</p>
          <div className="mt-8 hidden aspect-video w-[min(100%,320px)] overflow-hidden rounded-[4px] md:block"><Clip src={s.v} /></div>
        </div>
        <div className="md:pt-4">
          <h3 className="text-[clamp(30px,3vw,46px)] font-medium tracking-[-.03em]" style={{ fontFamily: D }}>{s.title}</h3>
          <p className="mt-4 max-w-[460px] text-[14px] leading-relaxed text-[var(--s-mut)]">{s.text}</p>
          <ul className="mt-8 max-w-[480px]">
            {s.pts.map((t, k) => (
              <li key={t} className="group flex items-center justify-between border-t border-[var(--s-line)] py-3 text-[11px] font-bold uppercase tracking-[.03em] transition-[padding] duration-500 hover:pl-2" style={{ fontFamily: D }}>
                <span className="transition-colors group-hover:text-[#ff6608]">{t}</span><span className="font-medium text-[var(--s-mut)]">{s.n.slice(1)}.{k + 1}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

function Approach() {
  const cards = useRef<(HTMLDivElement | null)[]>([]);
  const shades = useRef<(HTMLDivElement | null)[]>([]);
  useEffect(() => {
    // each card greys out as the next one slides up over it
    let raf = 0;
    const tick = () => {
      raf = 0;
      const vh = window.innerHeight;
      cards.current.forEach((_, i) => {
        const next = cards.current[i + 1], sh = shades.current[i];
        if (!sh) return;
        const t = next ? 1 - Math.min(1, Math.max(0, (next.getBoundingClientRect().top - 64) / (vh * 0.75))) : 0;
        sh.style.opacity = String(t * 0.55);
      });
    };
    const on = () => { if (!raf) raf = requestAnimationFrame(tick); };
    tick(); window.addEventListener("scroll", on, { passive: true }); window.addEventListener("resize", on);
    return () => { window.removeEventListener("scroll", on); window.removeEventListener("resize", on); cancelAnimationFrame(raf); };
  }, []);
  return (
    <section id="how" className="mt-28 scroll-mt-16 md:mt-40">
      <div className={`${COL} flex items-end justify-between`}><Label>How it works</Label><Label>(04 steps)</Label></div>
      <div className={COL}>
        <h2 className="mt-6 max-w-[880px] text-[clamp(28px,3.6vw,56px)] font-light leading-[1.1] tracking-[-.03em]" style={{ fontFamily: D }}><Rise text="Chat, create, approve, publish. Four steps, one chat, and every one ends with something you can post." stagger={30} /></h2>
      </div>
      <div className="mt-16">{STEPS.map((s, i) => <StepCard key={s.n} s={s} card={(el) => { cards.current[i] = el; }} shade={(el) => { shades.current[i] = el; }} />)}</div>
      <div className="relative z-[1] border-t border-[var(--s-line)] bg-[var(--s-bg)]">
        <p className={`${COL} py-10 text-[13.5px] text-[var(--s-mut)] lg:pl-[calc(100%/3)]`}>Nothing goes out without your yes. You see every video, poster and page before it is posted.</p>
      </div>
    </section>
  );
}

function Industries() {
  const [hover, setHover] = useState(-1);
  const box = useRef<HTMLDivElement>(null);
  const pos = useRef({ x: 0, y: 0, tx: 0, ty: 0 });
  useEffect(() => {
    let raf = 0;
    const step = () => {
      const q = pos.current; q.x += (q.tx - q.x) * 0.15; q.y += (q.ty - q.y) * 0.15;
      if (box.current) box.current.style.transform = `translate(${q.x + 36}px,${q.y}px) translateY(-50%)`;
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, []);
  const move = (e: React.MouseEvent) => { pos.current.tx = e.clientX; pos.current.ty = e.clientY; };
  return (
    <section id="industries" className="mt-28 scroll-mt-16 md:mt-40" onMouseMove={move}>
      <div className={`${COL} flex items-end justify-between`}><Label>Who it&apos;s for</Label><Label>(08 industries)</Label></div>
      <div className={COL}><Fill text="Made for the shops on your street. Eight kinds of business, each with its own look, words and offers." className="mt-6 max-w-[900px] text-[clamp(28px,3.6vw,56px)] leading-[1.1] tracking-[-.03em]" style={{ fontFamily: D }} /></div>
      <div className="mt-16 border-b border-[var(--s-line)]" onMouseLeave={() => setHover(-1)}>
        {INDUSTRIES.map((x, i) => (
          <Link key={x.big} href={`/work/${x.site}`} onMouseEnter={() => setHover(i)}
            className={`${COL} group relative grid grid-cols-[auto_1fr] items-center gap-x-4 gap-y-2 border-t border-[var(--s-line)] py-5 transition-colors duration-500 hover:bg-[var(--s-card)] md:grid-cols-[3fr_1fr] md:py-6`}>
            <span className="absolute left-5 top-4 text-[10.5px] text-[var(--s-mut)] sm:left-8 lg:left-[calc(100%/6-34px)]">({String(i + 1).padStart(2, "0")})</span>
            <span className="col-span-2 flex flex-wrap items-baseline gap-x-4 pl-8 md:col-span-1 md:pl-6">
              <span className="text-[clamp(44px,6.4vw,104px)] font-extrabold leading-[.9] tracking-[-.04em] transition-transform duration-500 group-hover:translate-x-3" style={{ fontFamily: D, transitionTimingFunction: EASE }}>{x.big}</span>
              <span>
                <span className="block text-[clamp(20px,2.2vw,34px)] font-normal leading-none tracking-[-.02em]" style={{ fontFamily: D }}>{x.small}</span>
                <span className="mt-1.5 block text-[10.5px] font-semibold uppercase tracking-[.04em]" style={{ color: OR, fontFamily: D }}>Sample: {x.tag}</span>
              </span>
            </span>
            <span className="col-span-2 pl-8 text-[10.5px] font-bold uppercase leading-relaxed md:col-span-1 md:pl-0" style={{ fontFamily: D }}>{x.a}<span className="block font-medium text-[var(--s-mut)]">{x.b}</span></span>
          </Link>
        ))}
      </div>
      {/* the clip that follows the mouse over a row (mouse devices only) */}
      <div ref={box} aria-hidden className="pointer-events-none fixed left-0 top-0 z-30 hidden aspect-[3/4] w-[220px] overflow-hidden rounded-[6px] shadow-2xl [@media(hover:hover)]:block" style={{ opacity: hover >= 0 ? 1 : 0, scale: hover >= 0 ? "1" : ".6", transition: `opacity .4s, scale .5s ${EASE}` }}>
        {INDUSTRIES.map((x, i) => (
          <div key={x.big} className="absolute inset-0 transition-opacity duration-500" style={{ opacity: hover === i ? 1 : 0 }}>
            {x.v ? (hover === i && <Clip src={x.v} />) : <img src={x.img} alt="" className="size-full object-cover object-top" />}
          </div>
        ))}
      </div>
    </section>
  );
}

function Faq() {
  const [open, setOpen] = useState(0);
  return (
    <section id="faq" className="mt-28 scroll-mt-16 md:mt-40">
      <div className={`${COL} flex items-end justify-between`}><Label>Questions</Label><Label>(06 answers)</Label></div>
      <div className={COL}>
        <h2 className="mt-6 text-[clamp(40px,6vw,96px)] font-extrabold uppercase leading-[.98] tracking-[-.035em]" style={{ fontFamily: D }}>
          <Rise text="One chat" />
          <span className="mx-2 inline-block h-[.72em] w-[1.6em] overflow-hidden rounded-full align-middle"><Clip src={vid("demo/chef-family")} /></span>
          <Rise text="and your week of posts is" delay={150} />
          <span className="mx-2 inline-block h-[.72em] w-[1.6em] overflow-hidden rounded-full align-middle"><img src={`${BASE_PATH}/posters/demo/cafe3.jpg`} alt="" className="size-full object-cover" /></span>
          <Rise text="ready." delay={400} />
        </h2>
      </div>
      <div className="mt-16 border-b border-[var(--s-line)]">
        {FAQS.map((f, i) => (
          <div key={f.q} className="border-t border-[var(--s-line)]">
            <button type="button" onClick={() => setOpen(open === i ? -1 : i)} aria-expanded={open === i}
              className={`${COL} group grid w-full grid-cols-[1fr_auto] gap-x-6 gap-y-2 py-7 text-left md:grid-cols-[1fr_2fr_1fr]`}>
              <span className="col-start-1 row-start-1 text-[11px] font-bold uppercase" style={{ fontFamily: D }}>Q.{String(i + 1).padStart(2, "0")}<span className="block font-medium text-[var(--s-mut)]">{f.tag}</span></span>
              <span className="col-span-2 row-start-2 md:col-span-1 md:row-start-auto">
                <span className="block text-[clamp(19px,1.8vw,27px)] font-semibold leading-tight tracking-[-.02em] transition-colors duration-300 group-hover:text-[#ff6608]" style={{ fontFamily: D }}>&ldquo;{f.q}&rdquo;</span>
                <span className="grid transition-[grid-template-rows] duration-500" style={{ gridTemplateRows: open === i ? "1fr" : "0fr" }}><span className="overflow-hidden"><span className="block max-w-[560px] pt-4 text-[14.5px] leading-relaxed text-[var(--s-mut)]">{f.a}</span></span></span>
              </span>
              <span className="col-start-2 row-start-1 justify-self-end md:col-start-3"><span className="grid size-11 place-items-center rounded-full border border-[var(--s-line2)] transition duration-500 group-hover:border-[#ff6608] group-hover:bg-[#ff6608] group-hover:text-white" style={{ transform: open === i ? "rotate(45deg)" : "none" }}><Plus className="size-4" /></span></span>
            </button>
          </div>
        ))}
      </div>
    </section>
  );
}

function Footer() {
  const [ref, on] = useInView<HTMLDivElement>(0.15);
  return (
    <footer className="relative mt-28 overflow-hidden bg-[#161616] text-white md:mt-40" style={{ "--s-mut": "rgba(255,255,255,.5)", "--s-line": "rgba(255,255,255,.16)" } as CSSProperties}>
      <Lines dark />
      <div className={`${COL} relative pt-24 md:pt-32`}>
        <Label>Contact</Label>
        <Fill text="Have a business worth showing? Tell us about it. We'll make the videos, posters and website to prove it." className="mt-6 max-w-[980px] text-[clamp(30px,4.2vw,64px)] font-light leading-[1.08] tracking-[-.035em]" style={{ fontFamily: D }} />
        <div className="mt-20 grid grid-cols-2 gap-10 md:grid-cols-4 md:gap-0">
          <div><p className="text-[11px] uppercase text-white/45">Index</p><ul className="mt-4 space-y-1.5 text-[11px] font-semibold uppercase" style={{ fontFamily: D }}>{NAV.map(([h, l], i) => <li key={h}><a href={h} className="transition hover:text-[#ff6608]">{String(i + 1).padStart(2, "0")} {l}</a></li>)}</ul></div>
          <div><p className="text-[11px] uppercase text-white/45">Vibly</p><ul className="mt-4 space-y-1.5 text-[11px] font-semibold uppercase" style={{ fontFamily: D }}><li>AI studio for local business</li><li>Made in India</li><li>Replies within a day</li></ul></div>
          <div><p className="text-[11px] uppercase text-white/45">Talk to us</p><ul className="mt-4 space-y-1.5 text-[11px] font-semibold uppercase" style={{ fontFamily: D }}><li><a href={WA} target="_blank" rel="noreferrer" className="transition hover:text-[#ff6608]">WhatsApp</a></li><li><a href={`tel:${CONTACT.tel}`} className="transition hover:text-[#ff6608]">{CONTACT.phone}</a></li><li><Link href="/contact" className="transition hover:text-[#ff6608]">Contact form</Link></li></ul></div>
          <div className="col-span-2 md:col-span-1">
            <p className="text-[11px] uppercase text-white/45">Email</p>
            <a href={`mailto:${CONTACT.email}`} className="mt-3 block whitespace-nowrap text-[clamp(18px,1.3vw,24px)] font-semibold leading-tight tracking-[-.02em] transition hover:opacity-80" style={{ fontFamily: D, color: OR }}>{CONTACT.email}</a>
            <div className="mt-6"><Btn href="/contact">Start a project</Btn></div>
          </div>
        </div>
      </div>
      <div className="relative mt-20 border-t border-white/25">
        <div className={`${COL} flex flex-wrap justify-between gap-4 py-5 text-[11px] uppercase text-white/55`}>
          <span>© 2026 Vibly</span><span>Chat · Create · Publish</span><a href="#top" onClick={(e) => { e.preventDefault(); window.scrollTo({ top: 0, behavior: "smooth" }); }} className="transition hover:text-white">Back to top ↑</a>
        </div>
      </div>
      <div ref={ref} className="relative overflow-hidden px-3">
        <p className="select-none text-center text-[clamp(110px,30vw,520px)] font-extrabold uppercase leading-[.78] tracking-[-.06em]" style={{ fontFamily: D }}>
          {"VIBLY".split("").map((c, i) => <span key={i} className="inline-block" style={{ transform: on ? "none" : "translateY(70%)", transition: `transform 1.4s ${EASE} ${i * 90}ms` }}>{c}</span>)}
        </p>
      </div>
    </footer>
  );
}

/** The six-column hairline grid behind the content. */
function Lines({ dark = false }: { dark?: boolean }) {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 z-0 grid grid-cols-2 md:grid-cols-6">
      {Array.from({ length: 6 }).map((_, i) => <span key={i} className={`border-r ${i === 5 ? "border-transparent" : dark ? "border-white/[.07]" : "border-[var(--s-grid)]"} ${i > 1 ? "hidden md:block" : ""} ${i === 1 ? "max-md:border-transparent" : ""}`} />)}
    </div>
  );
}

/** Top-right menu button, a Dark/Light switch and the slide-in menu. */
function Menu({ dark, setDark }: { dark: boolean; setDark: (d: boolean) => void }) {
  const [open, setOpen] = useState(false);
  const [show, setShow] = useState(false);
  useEffect(() => {
    // the heroes keep their own look; the menu button appears once the studio card reaches the top
    const on = () => { const el = document.getElementById("studio"); setShow(!!el && el.getBoundingClientRect().top < 70); };
    on(); window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  useEffect(() => {
    if (!open) return;
    const k = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [open]);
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
          {NAV.map(([h, l], i) => (
            <a key={h} href={h} onClick={() => setOpen(false)} tabIndex={open ? 0 : -1} className="group flex items-center gap-6 border-b border-black/10 py-2.5"
              style={{ opacity: open ? 1 : 0, transform: open ? "none" : "translateX(40px)", transition: `all .7s ${EASE} ${open ? 150 + i * 60 : 0}ms` }}>
              <span className="w-6 text-[11px] text-black/45 transition-colors group-hover:text-[#ff6608]">0{i + 1}</span>
              <span className="text-[clamp(28px,min(5vw,7vh),56px)] font-bold uppercase leading-none tracking-[-.035em] transition-transform duration-500 group-hover:translate-x-3" style={{ fontFamily: D }}>{l}</span>
            </a>
          ))}
        </nav>
        <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
          <button type="button" onClick={() => setDark(!dark)} className="text-[11px] font-semibold uppercase underline-offset-4 hover:underline" style={{ fontFamily: D }} tabIndex={open ? 0 : -1}>{dark ? "Light mode" : "Dark mode"}</button>
          <Btn href="/contact" dark>Start a project</Btn>
        </div>
      </aside>
    </>
  );
}

/* ------------------------------------------------------------------ */

export function Studio() {
  const [dark, setDark] = useState(false);
  const vars = (dark
    ? { "--s-bg": "#161616", "--s-fg": "#f4f2ee", "--s-mut": "rgba(244,242,238,.58)", "--s-line": "rgba(255,255,255,.14)", "--s-line2": "rgba(255,255,255,.3)", "--s-grid": "rgba(255,255,255,.06)", "--s-card": "#222" }
    : { "--s-bg": "#ffffff", "--s-fg": "#161616", "--s-mut": "rgba(22,22,22,.58)", "--s-line": "rgba(22,22,22,.12)", "--s-line2": "rgba(22,22,22,.3)", "--s-grid": "rgba(22,22,22,.05)", "--s-card": "#f1f0ed" }) as CSSProperties;
  return (
    <main id="studio" className="relative overflow-clip rounded-[26px] transition-colors duration-700" style={{ ...vars, background: "var(--s-bg)", color: "var(--s-fg)", fontFamily: B }}>
      <style>{`@keyframes st-pop{from{opacity:0;transform:scale(.94)}to{opacity:1;transform:none}}@keyframes st-fade{from{opacity:0}to{opacity:1}}`}</style>
      <Menu dark={dark} setDark={setDark} />
      <Lines />
      <div className="relative">
        <Services />
        <About />
        <Stats />
        <Work />
        <Demo />
        <Approach />
        <Industries />
        <Faq />
        <Footer />
      </div>
    </main>
  );
}
