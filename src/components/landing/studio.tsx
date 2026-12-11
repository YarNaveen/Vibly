"use client";
/**
 * Everything below the two heroes, in one editorial style (see studio-ui.tsx):
 * About, Services, numbers, a pinned Work showcase, Demo work, Formats, How it works,
 * Why Vibly, Industries, FAQ, a closing band and the footer.
 */
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Check, Minus, Plus } from "lucide-react";
import { BASE_PATH } from "@/lib/base-path";
import { CountUp, useInView } from "@/components/work/kit";
import { DemoReel } from "./demo-reel";
import { B, Btn, Clip, COL, D, EASE, Fill, Footer, Heading, Lines, Menu, OR, Rise, themeVars, vid, WA } from "./studio-ui";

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
  { slug: "jewellery", name: "Kanak Jewels", kind: "Jewellery store", city: "Jaipur", text: "Quiet luxury for a family jeweller: cinematic AI video, 3D collection cards, a gold rate panel and private viewings booked on WhatsApp.", has: ["Collections", "Gold rate", "Booking"] },
  { slug: "fitness", name: "FORGE Strength Club", kind: "Gym & fitness", city: "Gurugram", text: "Dark, loud and made to sell memberships: a cut-out coach in the hero, programs on a drag rail and passes that read like tickets.", has: ["Programs", "Coaches", "Passes"] },
  { slug: "play-school", name: "Tinytoes Play School", kind: "Play school", city: "Bengaluru", text: "Warm and playful for parents choosing a school: a day at school, programs by age, events, teachers and admissions in three steps.", has: ["Programs", "Events", "Admissions"] },
  { slug: "restaurant", name: "Saffron Table", kind: "Restaurant", city: "Hyderabad", text: "Moody fine dining with the full menu, prices the owner confirmed, guest reviews and a table booking that lands on WhatsApp.", has: ["Menu", "Reviews", "Table booking"] },
  { slug: "fashion", name: "Vastra Studio", kind: "Fashion label", city: "Delhi", text: "A bold online store with new arrivals up front, shop by category and a bag that checks out in a few taps.", has: ["Categories", "New arrivals", "Checkout"] },
  { slug: "cafe", name: "Koki Coffee & Co.", kind: "Café", city: "Chennai", text: "Playful and colourful, made for regulars: daily specials, the full menu, events and orders on WhatsApp.", has: ["Menu", "Specials", "Orders"] },
  { slug: "home-interiors", name: "Nestwell Interiors", kind: "Home interiors", city: "Hyderabad", text: "Airy and calm, with soft neutrals and big room photos, a step-by-step process and a free home visit form.", has: ["Services", "Process", "Home visit"] },
  { slug: "health-clinic", name: "Sunrise Family Clinic", kind: "Health clinic", city: "Pune", text: "Clean and trustworthy, built around booking: doctors and specialities, timings, location and appointments.", has: ["Doctors", "Timings", "Appointments"] },
  { slug: "furniture", name: "Oak & Ember", kind: "Furniture store", city: "Bengaluru", text: "A warm catalogue with collections, product cards, shop by room and store visit details.", has: ["Catalogue", "Rooms", "Store visit"] },
  { slug: "portfolio", name: "Aarav Mehta", kind: "Photographer", city: "Mumbai", text: "Dark, cinematic and image-first: a project gallery, client list and an enquiry form for shoot dates.", has: ["Gallery", "Clients", "Enquiry"] },
];

const FORMATS = [
  { name: "Instagram post", size: "1080 × 1080", ratio: 1, img: `${BASE_PATH}/posters/demo/cafe3.jpg` },
  { name: "Reel & story", size: "1080 × 1920", ratio: 9 / 16, v: vid("demo/green-saree-twirl") },
  { name: "YouTube ad", size: "1920 × 1080", ratio: 16 / 9, v: vid("demo/biryani-offer") },
  { name: "WhatsApp status", size: "1080 × 1920", ratio: 9 / 16, v: vid("demo/sweet-shop") },
  { name: "Print & flyer", size: "A4 · 210 × 297", ratio: 1065 / 1400, img: `${BASE_PATH}/posters/demo/jewellery.jpg` },
];

const STEPS = [
  { n: "01", title: "Chat", text: "Tell Vibly about your business by typing or speaking in your language, and share a few photos from your phone.", pts: ["Business name and city", "What you sell and your prices", "A few photos"], v: vid("demo/butter-chicken-pov") },
  { n: "02", title: "Create", text: "Vibly designs everything in one style: video ads, reels, posters in every size, captions and your website.", pts: ["AI video ads and reels", "Posters for every size", "A full website"], v: vid("demo/furniture-assemble") },
  { n: "03", title: "Approve", text: "Prices, phone numbers and offers come only from what you confirm. Ask for changes in plain words.", pts: ["Check every price", "Ask for changes in chat", "Approve with one tap"], v: vid("demo/barista-coffee") },
  { n: "04", title: "Publish", text: "Post to Instagram, Facebook, WhatsApp and Google on a calendar that keeps you posting every week.", pts: ["Scheduled posts", "Festival reminders", "Website goes live"], v: vid("demo/diwali-diya") },
];

const COMPARE: [string, string, string, string][] = [
  ["Video ads and reels", "Hours of editing on your phone", "Separate quote for each video", "Made from one chat"],
  ["Posters in every size", "Resize each one by hand", "Extra for every size", "Every size, one style"],
  ["A website", "Learn a site builder", "Weeks of back and forth", "Built with your photos and prices"],
  ["Your language", "Translate it yourself", "Depends on the team", "English, Hindi, Telugu, Tamil and more"],
  ["Changes", "Start again", "Wait for the next revision", "Ask in plain words"],
  ["Prices and offers", "Easy to slip", "Checked if someone remembers", "Only what you confirm"],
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

/* ------------------------------------------------------------------ */
/* sections                                                            */
/* ------------------------------------------------------------------ */

function About() {
  return (
    <section id="about" className="scroll-mt-16 pt-28 md:pt-36">
      <Heading label="About Vibly" n="01" title="Who we are" />
      <div className={`${COL} mt-12 grid gap-10 md:mt-16 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] lg:gap-14`}>
        <div className="flex flex-col">
          <Fill text="We make small businesses look as good as they are. One chat with Vibly gives you videos, posters and a website that bring customers in. AI underneath, your business on top."
            className="text-[clamp(26px,2.9vw,46px)] font-normal leading-[1.12] tracking-[-.03em]" style={{ fontFamily: D }} />
          <div className="mt-10 grid grid-cols-3 gap-4 border-t border-[var(--s-line)] pt-5">
            {[["10 sample websites", "Live to open"], ["35 AI clips", "Reels and video ads"], ["51 poster designs", "Every size"]].map(([a, b]) => (
              <div key={a} className="group"><p className="text-[11px] font-bold uppercase leading-snug transition-colors group-hover:text-[#ff6608]" style={{ fontFamily: D }}>{a}</p><p className="mt-1 text-[10.5px] font-semibold uppercase text-[var(--s-mut)]" style={{ fontFamily: D }}>{b}</p></div>
            ))}
          </div>
          <div className="mt-10 grid gap-8 sm:grid-cols-2">
            <p className="text-[14px] leading-relaxed text-[var(--s-mut)]">Vibly is an AI studio for local businesses. Tell it about your shop once, and it writes, designs and edits in one style, so every post, poster and page looks like the same brand.</p>
            <p className="text-[14px] leading-relaxed text-[var(--s-mut)]">Everything on this page was made with Vibly for sample businesses across India: jewellers, cafés, clinics, gyms and play schools. Yours would use your photos and prices.</p>
          </div>
          <div className="mt-8 flex flex-wrap gap-2.5"><Btn href="/contact" dark>Talk to us</Btn><Btn href="#work">See the websites</Btn></div>
        </div>
        <div className="group relative aspect-[4/5] overflow-hidden rounded-[4px] bg-[var(--s-card)] lg:aspect-auto lg:min-h-[560px]">
          <div className="absolute inset-0 transition-transform duration-[1.6s] group-hover:scale-105" style={{ transitionTimingFunction: EASE }}><Clip src={vid("demo/silk-saree-portrait")} /></div>
          <span className="absolute bottom-4 left-4 rounded-full bg-white/90 px-3 py-1.5 text-[10.5px] font-semibold uppercase text-[#161616] backdrop-blur" style={{ fontFamily: D }}>AI video · made with Vibly</span>
        </div>
      </div>
    </section>
  );
}

function ServiceRow({ s, i, open, setOpen }: { s: (typeof SERVICES)[number]; i: number; open: boolean; setOpen: (i: number) => void }) {
  return (
    <div className="border-t border-[var(--s-line)]" onMouseEnter={() => setOpen(i)}>
      <button type="button" onClick={() => setOpen(open && !window.matchMedia("(hover: hover)").matches ? -1 : i)} className={`${COL} flex w-full items-center justify-between gap-6 py-4 text-left md:py-5`} aria-expanded={open}>
        <span className="flex items-baseline gap-4">
          <span className="hidden text-[11px] text-[var(--s-mut)] md:inline">({String(i + 1).padStart(2, "0")})</span>
          <span className="text-[clamp(34px,5.6vw,92px)] font-extrabold uppercase leading-[.92] tracking-[-.035em] transition-[color,transform] duration-500" style={{ fontFamily: D, color: open ? OR : undefined, transform: open ? "translateX(12px)" : "none", transitionTimingFunction: EASE }}><Rise text={s.word} stagger={70} /></span>
        </span>
        <span className="hidden max-w-[220px] shrink-0 text-right sm:block">
          <span className="block text-[10.5px] font-bold uppercase leading-snug tracking-[.02em]" style={{ fontFamily: D }}>{s.note}</span>
          {s.ai && <span className="mt-2 block text-[17px] font-bold" style={{ color: OR, fontFamily: D }}>AI</span>}
        </span>
      </button>
      <div className="grid transition-[grid-template-rows] duration-700" style={{ gridTemplateRows: open ? "1fr" : "0fr", transitionTimingFunction: EASE }}>
        <div className="overflow-hidden">
          <div className={`${COL} grid items-end gap-6 pb-8 md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] md:gap-10`}>
            <div className="relative aspect-[4/3] overflow-hidden rounded-[4px] bg-[var(--s-card)]" style={{ clipPath: open ? "inset(0 0 0 0)" : "inset(0 0 100% 0)", transition: `clip-path 1s ${EASE} .1s` }}>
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
  const leave = () => { if (window.matchMedia("(hover: hover)").matches) setOpen(-1); };
  return (
    <section id="services" className="mt-28 scroll-mt-16 md:mt-40">
      <Heading label="Services" n="02" title="What we make" intro="Everything a local business needs to show up online, made in one chat and in one style." />
      <div className="mt-12" onMouseLeave={leave}>
        {SERVICES.map((s, i) => <ServiceRow key={s.word} s={s} i={i} open={open === i} setOpen={setOpen} />)}
        <div className="border-t border-[var(--s-line)]" />
      </div>
    </section>
  );
}

function Stats() {
  const items: [string, string, string][] = [["10", "sites", "Sample websites you can open today"], ["35", "+", "AI video clips: reels and YouTube ads"], ["51", "", "Sample poster designs in every size"], ["08", "", "Kinds of business with their own look"], ["04", "+", "Languages for chat, captions and voice"], ["01", "chat", "Is all it takes to get started"]];
  return (
    <section className="mt-28 border-y border-[var(--s-line)] md:mt-36">
      <div className="grid grid-cols-2 gap-y-10 px-5 py-14 sm:px-8 md:grid-cols-3 lg:grid-cols-6 lg:px-0 lg:py-20">
        {items.map(([n, suf, l]) => (
          <div key={l} className="group lg:px-6 xl:px-8">
            <p className="flex items-start gap-1 text-[clamp(44px,5vw,84px)] font-bold leading-none tracking-[-.04em] transition-transform duration-500 group-hover:-translate-y-1" style={{ fontFamily: D }}>
              <CountUp value={n} />{suf && <span className="mt-[.1em] text-[.48em] font-normal tracking-normal" style={{ color: OR }}>{suf}</span>}
            </p>
            <p className="mt-4 max-w-[180px] text-[12.5px] leading-snug text-[var(--s-mut)]">{l}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

/* ---------- Work: one site at a time, pinned, its full page scrolling on the right ---------- */

function Work() {
  const wrap = useRef<HTMLDivElement>(null);
  const screen = useRef<HTMLDivElement>(null);
  const [p, setP] = useState(0);
  const [boxH, setBoxH] = useState(0);
  const N = SITES.length;
  useEffect(() => {
    let raf = 0;
    const tick = () => {
      raf = 0;
      const el = wrap.current; if (!el) return;
      const r = el.getBoundingClientRect();
      const total = el.offsetHeight - window.innerHeight;
      setP(Math.min(1, Math.max(0, -r.top / Math.max(1, total))));
    };
    const on = () => { if (!raf) raf = requestAnimationFrame(tick); };
    tick(); window.addEventListener("scroll", on, { passive: true }); window.addEventListener("resize", on);
    const ro = new ResizeObserver(() => setBoxH(screen.current?.clientHeight ?? 0));
    if (screen.current) ro.observe(screen.current);
    return () => { window.removeEventListener("scroll", on); window.removeEventListener("resize", on); cancelAnimationFrame(raf); ro.disconnect(); };
  }, []);
  const f = Math.min(N - 0.0001, p * N);
  const idx = Math.floor(f);
  const local = f - idx;
  const k = Math.min(1, Math.max(0, (local - 0.1) / 0.78)); // a short pause at the top and bottom of each site
  const s = SITES[idx];
  const jump = (i: number) => {
    const el = wrap.current; if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({ top: top + ((i + 0.02) / N) * (el.offsetHeight - window.innerHeight), behavior: "smooth" });
  };
  return (
    <section id="work" className="mt-28 scroll-mt-16 md:mt-40">
      <Heading label="Work" n="03" title="Sample websites" intro="Ten complete websites Vibly built for sample businesses. Scroll to walk through each one, top to bottom." />
      <div ref={wrap} className="relative mt-12" style={{ height: `${N * 150 + 60}vh` }}>
        <div className="sticky top-0 flex h-[100svh] flex-col gap-4 overflow-hidden border-y border-[var(--s-line)] px-5 pb-5 pt-[78px] sm:px-8 md:grid md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] md:gap-10 md:pb-8 md:pt-[92px] lg:px-10">
          {/* left: the current site */}
          <div className="flex min-h-0 flex-col">
            <div className="flex items-end gap-3">
              <span key={idx} className="text-[clamp(56px,7vw,120px)] font-extrabold leading-[.8] tracking-[-.05em]" style={{ fontFamily: D, animation: `st-up .7s ${EASE}` }}>{String(idx + 1).padStart(2, "0")}</span>
              <span className="pb-1 text-[11px] font-semibold uppercase text-[var(--s-mut)]" style={{ fontFamily: D }}>/ {String(N).padStart(2, "0")}</span>
            </div>
            <div key={s.slug} className="mt-5 md:mt-7" style={{ animation: `st-up .7s ${EASE}` }}>
              <p className="text-[11px] font-semibold uppercase" style={{ fontFamily: D, color: OR }}>{s.kind} · {s.city}</p>
              <h3 className="mt-2 text-[clamp(26px,2.8vw,46px)] font-semibold leading-[1.02] tracking-[-.035em]" style={{ fontFamily: D }}>{s.name}</h3>
              <p className="mt-4 hidden max-w-[440px] text-[14px] leading-relaxed text-[var(--s-mut)] md:block [@media(max-height:720px)]:!hidden">{s.text}</p>
              <div className="mt-4 flex flex-wrap gap-1.5">{s.has.map((h) => <span key={h} className="rounded-[3px] border border-[var(--s-line)] px-2.5 py-1 text-[10.5px] font-semibold uppercase" style={{ fontFamily: D }}>{h}</span>)}</div>
              <div className="mt-6 hidden md:block"><Btn href={`/work/${s.slug}`} dark>Open this website</Btn></div>
            </div>
            {/* index of all ten, with a progress bar on the current one */}
            <ol className="mt-auto hidden grid-cols-2 gap-x-6 pt-6 md:grid">
              {SITES.map((x, i) => (
                <li key={x.slug}>
                  <button type="button" onClick={() => jump(i)} className={`group relative flex w-full items-center justify-between gap-3 overflow-hidden border-t border-[var(--s-line)] py-1.5 text-left text-[10.5px] font-semibold uppercase transition-colors ${i === idx ? "" : "text-[var(--s-mut)] hover:text-[var(--s-fg)]"}`} style={{ fontFamily: D }}>
                    <span className="flex min-w-0 gap-3"><span className="w-5 shrink-0">{String(i + 1).padStart(2, "0")}</span><span className="truncate transition-transform duration-300 group-hover:translate-x-1">{x.name}</span></span>
                    <span>{i < idx ? <Check className="size-3" /> : i === idx ? `${Math.round(local * 100)}%` : ""}</span>
                    {i === idx && <span className="absolute bottom-0 left-0 h-[2px]" style={{ width: `${local * 100}%`, background: OR }} />}
                  </button>
                </li>
              ))}
            </ol>
          </div>

          {/* right: a browser window whose page scrolls itself */}
          <div className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-[8px] border border-[var(--s-line)] bg-[var(--s-card)] shadow-[0_40px_90px_-50px_rgba(0,0,0,.55)]">
            <div className="flex items-center gap-3 border-b border-[var(--s-line)] bg-[var(--s-bg)] px-3 py-2">
              <span className="flex gap-1.5">{["#ff5f57", "#febc2e", "#28c840"].map((c) => <span key={c} className="size-2.5 rounded-full" style={{ background: c }} />)}</span>
              <span className="flex-1 truncate rounded-[4px] bg-[var(--s-card)] px-3 py-1 text-center text-[11px] text-[var(--s-mut)]">vibly.site/{s.slug}</span>
              <Link href={`/work/${s.slug}`} className="text-[10.5px] font-semibold uppercase transition hover:text-[#ff6608]" style={{ fontFamily: D }}>Open ↗</Link>
            </div>
            <div ref={screen} className="relative min-h-0 flex-1 overflow-hidden">
              {SITES.map((x, i) => {
                const kk = i < idx ? 1 : i > idx ? 0 : k;
                const near = Math.abs(i - idx) <= 1;
                return (
                  <Link key={x.slug} href={`/work/${x.slug}`} aria-hidden={i !== idx} tabIndex={i === idx ? 0 : -1} className="absolute inset-0 bg-[var(--s-card)]"
                    style={{ zIndex: i, clipPath: i <= idx ? "inset(0 0 0 0)" : "inset(100% 0 0 0)", transition: `clip-path .9s ${EASE}`, visibility: i < idx - 1 ? "hidden" : undefined }}>
                    {near && <img src={`${BASE_PATH}/sites/${x.slug}.jpg`} alt={i === idx ? `${x.name}: the full sample website` : ""} className="absolute inset-x-0 top-0 w-full will-change-transform" style={{ transform: `translateY(${kk * boxH}px) translateY(${-kk * 100}%)` }} />}
                  </Link>
                );
              })}
              <span className="pointer-events-none absolute right-3 top-3 z-20 rounded-full bg-black/70 px-2.5 py-1 text-[10px] font-semibold uppercase text-white backdrop-blur" style={{ fontFamily: D }}>{Math.round(k * 100)}% viewed</span>
            </div>
            <div className="flex items-center justify-between gap-3 border-t border-[var(--s-line)] bg-[var(--s-bg)] px-3 py-2 md:hidden">
              <span className="text-[11px] text-[var(--s-mut)]">Keep scrolling to see the whole site</span>
              <Link href={`/work/${s.slug}`} className="inline-flex items-center gap-1 text-[11px] font-semibold uppercase" style={{ fontFamily: D, color: OR }}>Open <ArrowUpRight className="size-3.5" /></Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function Formats() {
  return (
    <section id="formats" className="mt-28 scroll-mt-16 md:mt-40">
      <Heading label="Formats" n="06" title="Every size" intro="One design, cut for every place your customers look. No resizing, no stretched faces." />
      <div className={`${COL} mt-14`}>
        <div className="flex items-end gap-3 overflow-x-auto pb-4 [scrollbar-width:none] md:gap-5">
          {FORMATS.map((f, i) => <FormatCard key={f.name} f={f} i={i} />)}
        </div>
      </div>
    </section>
  );
}

function FormatCard({ f, i }: { f: (typeof FORMATS)[number]; i: number }) {
  const [ref, on] = useInView<HTMLDivElement>(0.25);
  const h = "clamp(220px, 30vw, 380px)";
  return (
    <div ref={ref} className="group shrink-0" style={{ opacity: on ? 1 : 0, transform: on ? "none" : "translateY(40px)", transition: `all 1s ${EASE} ${i * 100}ms` }}>
      <div className="relative overflow-hidden rounded-[4px] bg-[var(--s-card)] ring-1 ring-[var(--s-line)] transition duration-500 group-hover:-translate-y-2 group-hover:shadow-[0_30px_60px_-30px_rgba(0,0,0,.5)]" style={{ height: h, aspectRatio: String(f.ratio) }}>
        {f.v ? <Clip src={f.v} /> : <img src={f.img} alt={f.name} loading="lazy" className="size-full object-cover transition duration-700 group-hover:scale-105" />}
      </div>
      <p className="mt-3 text-[11px] font-bold uppercase transition-colors group-hover:text-[#ff6608]" style={{ fontFamily: D }}>{f.name}</p>
      <p className="text-[10.5px] font-semibold uppercase text-[var(--s-mut)]" style={{ fontFamily: D }}>{f.size}</p>
    </div>
  );
}

function StepCard({ s, card, shade }: { s: (typeof STEPS)[number]; card: (el: HTMLDivElement | null) => void; shade: (el: HTMLDivElement | null) => void }) {
  return (
    <div ref={card} className="sticky top-16 border-t border-[var(--s-line)]" style={{ background: "var(--s-bg)" }}>
      <div ref={shade} className="pointer-events-none absolute inset-0 bg-[#9a9a9a] opacity-0" />
      <div className={`${COL} relative grid gap-8 py-14 md:min-h-[72vh] md:grid-cols-2 md:py-20`}>
        <div>
          <p className="text-[clamp(96px,13vw,210px)] font-extralight leading-[.85] tracking-[-.06em]" style={{ fontFamily: D }}>{s.n}</p>
          <div className="mt-8 hidden aspect-video w-[min(100%,340px)] overflow-hidden rounded-[4px] md:block"><Clip src={s.v} /></div>
        </div>
        <div className="md:pt-4">
          <h3 className="text-[clamp(30px,3vw,46px)] font-semibold uppercase tracking-[-.03em]" style={{ fontFamily: D }}>{s.title}</h3>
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
      <Heading label="How it works" n="07" title="Four steps" intro="Chat, create, approve, publish. Every step ends with something you can post." />
      <div className="mt-12">{STEPS.map((s, i) => <StepCard key={s.n} s={s} card={(el) => { cards.current[i] = el; }} shade={(el) => { shades.current[i] = el; }} />)}</div>
      <div className="relative z-[1] border-t border-[var(--s-line)] bg-[var(--s-bg)]">
        <p className={`${COL} py-10 text-[13.5px] text-[var(--s-mut)] lg:pl-[calc(100%/3)]`}>Nothing goes out without your yes. You see every video, poster and page before it is posted.</p>
      </div>
    </section>
  );
}

function Compare() {
  return (
    <section id="why" className="mt-28 scroll-mt-16 md:mt-40">
      <Heading label="Why Vibly" n="08" title="The easy way" intro="What it takes to get videos, posters and a website, three ways." />
      <div className={`${COL} mt-12`}>
        <div className="overflow-x-auto [scrollbar-width:none]">
          <div className="min-w-[680px]">
            <div className="grid grid-cols-[1.1fr_1fr_1fr_1.1fr] border-b border-[var(--s-line)] pb-3 text-[11px] font-semibold uppercase" style={{ fontFamily: D }}>
              <span className="text-[var(--s-mut)]">What you need</span><span className="text-[var(--s-mut)]">Doing it yourself</span><span className="text-[var(--s-mut)]">Hiring an agency</span><span style={{ color: OR }}>With Vibly</span>
            </div>
            {COMPARE.map(([a, b, c, d], i) => <CompareRow key={a} cells={[a, b, c, d]} i={i} />)}
          </div>
        </div>
        <div className="mt-10 flex flex-wrap gap-2.5"><Btn href={WA} ext dark>Start on WhatsApp</Btn><Btn href="/contact">Ask a question</Btn></div>
      </div>
    </section>
  );
}

function CompareRow({ cells: [a, b, c, d], i }: { cells: [string, string, string, string]; i: number }) {
  const [ref, on] = useInView<HTMLDivElement>(0.4);
  return (
    <div ref={ref} className="group grid grid-cols-[1.1fr_1fr_1fr_1.1fr] items-center border-b border-[var(--s-line)] py-4 transition-colors duration-300 hover:bg-[var(--s-card)]" style={{ opacity: on ? 1 : 0, transform: on ? "none" : "translateY(16px)", transition: `opacity .7s ${EASE} ${i * 70}ms, transform .7s ${EASE} ${i * 70}ms, background-color .3s` }}>
      <span className="pr-4 text-[clamp(15px,1.3vw,19px)] font-semibold tracking-[-.02em] transition-transform duration-300 group-hover:translate-x-2" style={{ fontFamily: D }}>{a}</span>
      <span className="flex items-center gap-2 pr-4 text-[13px] text-[var(--s-mut)]"><Minus className="size-3.5 shrink-0" />{b}</span>
      <span className="flex items-center gap-2 pr-4 text-[13px] text-[var(--s-mut)]"><Minus className="size-3.5 shrink-0" />{c}</span>
      <span className="flex items-center gap-2 text-[13.5px] font-medium"><span className="grid size-5 shrink-0 place-items-center rounded-full text-white" style={{ background: OR }}><Check className="size-3" strokeWidth={3} /></span>{d}</span>
    </div>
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
      <Heading label="Who it's for" n="09" title="Industries" intro="Made for the shops on your street. Eight kinds of business, each with its own look, words and offers." />
      <div className="mt-12 border-b border-[var(--s-line)]" onMouseLeave={() => setHover(-1)}>
        {INDUSTRIES.map((x, i) => (
          <Link key={x.big} href={`/work/${x.site}`} onMouseEnter={() => setHover(i)}
            className={`${COL} group relative grid grid-cols-[auto_1fr] items-center gap-x-4 gap-y-2 border-t border-[var(--s-line)] py-5 transition-colors duration-500 hover:bg-[var(--s-card)] md:grid-cols-[3fr_1fr] md:py-6`}>
            <span className="absolute left-5 top-4 text-[10.5px] text-[var(--s-mut)] sm:left-8 lg:left-[calc(100%/6-34px)]">({String(i + 1).padStart(2, "0")})</span>
            <span className="col-span-2 flex flex-wrap items-baseline gap-x-4 pl-8 md:col-span-1 md:pl-6">
              <span className="text-[clamp(44px,6.4vw,104px)] font-extrabold leading-[.9] tracking-[-.04em] transition-[transform,color] duration-500 group-hover:translate-x-3 group-hover:text-[#ff6608]" style={{ fontFamily: D, transitionTimingFunction: EASE }}>{x.big}</span>
              <span>
                <span className="block text-[clamp(20px,2.2vw,34px)] font-normal leading-none tracking-[-.02em]" style={{ fontFamily: D }}>{x.small}</span>
                <span className="mt-1.5 block text-[10.5px] font-semibold uppercase tracking-[.04em]" style={{ color: OR, fontFamily: D }}>Sample: {x.tag}</span>
              </span>
            </span>
            <span className="col-span-2 flex items-center justify-between gap-4 pl-8 text-[10.5px] font-bold uppercase leading-relaxed md:col-span-1 md:pl-0" style={{ fontFamily: D }}>
              <span>{x.a}<span className="block font-medium text-[var(--s-mut)]">{x.b}</span></span>
              <ArrowUpRight className="size-5 shrink-0 -translate-x-2 opacity-0 transition duration-500 group-hover:translate-x-0 group-hover:opacity-100" />
            </span>
          </Link>
        ))}
      </div>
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
      <Heading label="Questions" n="10" title="Good to know" intro={<>Can&apos;t find your answer? <a href={WA} target="_blank" rel="noreferrer" className="underline underline-offset-4 hover:text-[#ff6608]">Message us on WhatsApp</a>.</>} />
      <div className="mt-12 border-b border-[var(--s-line)]">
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

/** Closing band: giant outlined words drifting by, with one button in the middle. */
function Band() {
  const words = ["Videos", "Posters", "Websites", "Reels", "Captions"];
  return (
    <section className="relative mt-28 overflow-hidden border-y border-[var(--s-line)] py-14 md:mt-40 md:py-20">
      <div className="flex w-max" style={{ animation: "st-band 40s linear infinite" }}>
        {[0, 1].map((k) => (
          <div key={k} className="flex shrink-0 items-center">
            {words.map((w) => <span key={w} className="flex items-center gap-8 pr-8 text-[clamp(64px,10vw,170px)] font-extrabold uppercase leading-none tracking-[-.045em] text-transparent [-webkit-text-stroke:1.5px_var(--s-fg)] transition-colors hover:text-[#ff6608]" style={{ fontFamily: D }}>{w}<span className="size-[.22em] rounded-full" style={{ background: OR }} /></span>)}
          </div>
        ))}
      </div>
      <div className="absolute inset-0 grid place-items-center">
        <a href={WA} target="_blank" rel="noreferrer" className="group grid size-[150px] place-items-center rounded-full text-center text-[12px] font-semibold uppercase leading-tight text-white shadow-[0_20px_50px_-20px_rgba(255,102,8,.8)] transition duration-500 hover:scale-110 md:size-[180px]" style={{ background: OR, fontFamily: D }}>
          <span>Start on<br />WhatsApp<ArrowUpRight className="mx-auto mt-2 size-5 transition-transform duration-500 group-hover:rotate-45" /></span>
        </a>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */

export function Studio() {
  const [dark, setDark] = useState(false);
  return (
    <main id="studio" className="relative overflow-clip rounded-[26px] transition-colors duration-700" style={{ ...themeVars(dark), background: "var(--s-bg)", color: "var(--s-fg)", fontFamily: B }}>
      <style>{`@keyframes st-up{from{opacity:0;transform:translateY(24px)}to{opacity:1;transform:none}}@keyframes st-band{from{transform:translateX(0)}to{transform:translateX(-50%)}}`}</style>
      <Menu dark={dark} setDark={setDark} after="studio" />
      <Lines />
      <div className="relative">
        <About />
        <Services />
        <Stats />
        <Work />
        <DemoReel />
        <Formats />
        <Approach />
        <Compare />
        <Industries />
        <Faq />
        <Band />
        <Footer />
      </div>
    </main>
  );
}
