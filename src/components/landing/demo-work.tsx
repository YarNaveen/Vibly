"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, ChevronLeft, ChevronRight, Play, X } from "lucide-react";
import { BASE_PATH } from "@/lib/base-path";
import { BlurIn, DISPLAY, Label } from "./editorial";

/* ------------------------------------------------------------------ */
/* Demo work: every sample reel, YouTube ad and poster, for review      */
/* ------------------------------------------------------------------ */
type Cat = "Jewellery" | "Sarees & fashion" | "Food & café" | "Home & interiors" | "Health & beauty" | "Travel & events";
type Item = { src: string; title: string; cat: Cat; w?: number; h?: number; from?: number };

// `from`: seconds to skip in the grid preview (a few clips open on black bars).
const v = (slug: string, title: string, cat: Cat, from = 0): Item => ({ src: `${BASE_PATH}/videos/demo/${slug}.mp4`, title, cat, from });
const p = (slug: string, title: string, cat: Cat, w: number, h: number): Item => ({ src: `${BASE_PATH}/posters/demo/${slug}.jpg`, title, cat, w, h });

const REELS: Item[] = [
  v("boutique-mirror", "Mirror outfit change", "Sarees & fashion"),
  v("butter-chicken-pov", "Butter chicken, first person", "Food & café"),
  v("kitchen-makeover", "Kitchen makeover swipe", "Home & interiors"),
  v("marigold-garland", "Marigold to wedding garland", "Travel & events"),
  v("green-saree-twirl", "Silk saree twirl", "Sarees & fashion"),
  v("barista-coffee", "Barista and filter coffee", "Food & café"),
  v("bed-furniture", "Bedroom pops into place", "Home & interiors"),
  v("doctor-care", "Hospital: a caring doctor", "Health & beauty"),
  v("sweet-shop", "Diwali sweet shop", "Food & café"),
  v("salon-blowdry", "Salon blow-dry", "Health & beauty"),
  v("chef-family", "Chef's kadai, family thali", "Food & café"),
  v("unboxing-ugc", "Product unboxing", "Sarees & fashion"),
];

const YOUTUBE: Item[] = [
  v("jeweller-showroom", "Bridal jewellery showroom", "Jewellery"),
  v("saree-sale", "Festive saree sale", "Sarees & fashion", 3),
  v("biryani-offer", "Biryani family combo", "Food & café", 3),
  v("living-room-family", "Living room, day to night", "Home & interiors"),
  v("friends-cafe", "Friends at the café", "Food & café"),
  v("furniture-assemble", "Furniture assembles itself", "Home & interiors"),
  v("family-birthday", "Family birthday dinner", "Food & café"),
  v("silk-saree-shop", "Silk saree shop", "Sarees & fashion"),
  v("bride-jewellery", "Bridal jewellery close-up", "Jewellery"),
  v("bride-look", "Bridal look", "Jewellery"),
  v("wedding-couple", "Wedding planner", "Travel & events"),
  v("wedding-wear", "Wedding wear", "Sarees & fashion"),
  v("silk-saree-portrait", "Silk saree portrait", "Sarees & fashion"),
  v("yellow-saree", "Saree brand", "Sarees & fashion"),
  v("diwali-diya", "Diwali offer", "Travel & events"),
  v("silk-fabric", "Silk fabric detail", "Sarees & fashion"),
  v("greenscreen-presenter", "Presenter for any offer", "Travel & events"),
  v("burger-bite", "Burger joint", "Food & café"),
  v("burger-promo", "Burger promo", "Food & café"),
  v("retro-diner", "Diner", "Food & café"),
  v("skincare-portrait", "Skincare", "Health & beauty"),
  v("serum-drop", "Skincare serum", "Health & beauty"),
  v("clinic-nurse", "Clinic", "Health & beauty"),
];

const POSTERS: Item[] = [
  p("jewellery-offer", "December jewellery offer", "Jewellery", 1400, 1400),
  p("jewellery", "Perfect sparkle", "Jewellery", 1065, 1400),
  p("jewellery1", "Where elegance begins", "Jewellery", 1065, 1400),
  p("fashion1", "New arrivals, 30% off", "Sarees & fashion", 1400, 1400),
  p("fashion2", "Online shopping offer", "Sarees & fashion", 1400, 1400),
  p("fashion", "Fashion banner", "Sarees & fashion", 1400, 788),
  p("cafe3", "Enjoy your coffee", "Food & café", 1400, 1400),
  p("cafe1", "The best coffee", "Food & café", 1400, 1400),
  p("cafe2", "Coffee shop", "Food & café", 1400, 1400),
  p("cafe4", "Bakery menu", "Food & café", 1025, 1282),
  p("restaurant1", "Indian food restaurant", "Food & café", 1400, 1400),
  p("restaurant27", "Indian food offer", "Food & café", 1400, 1400),
  p("restaurant4", "Weekend offer", "Food & café", 1400, 1400),
  p("restaurant2", "Tasty burger", "Food & café", 1400, 1400),
  p("restaurant3", "Thanksgiving dinner", "Food & café", 1400, 1400),
  p("restaurant2menu", "Restaurant menu", "Food & café", 991, 1400),
  p("restaurantmenu2", "Indian restaurant menu", "Food & café", 1400, 980),
  p("restaurant", "Burger stories set", "Food & café", 1400, 950),
  p("fastfood", "Fast food", "Food & café", 1400, 1400),
  p("furniture", "Furniture giveaway", "Home & interiors", 1400, 1400),
  p("furniture3", "Exclusive furniture, 50% off", "Home & interiors", 875, 1400),
  p("furniture4", "Modern furniture", "Home & interiors", 1400, 1400),
  p("furniture1", "Moving-day offer", "Home & interiors", 1400, 1400),
  p("furniture2", "Interior inspiration", "Home & interiors", 933, 1400),
  p("real-estate", "Elegant home for sale", "Home & interiors", 1400, 1400),
  p("real-estate2", "Your dream home", "Home & interiors", 1311, 1400),
  p("real-estate3", "House for sale", "Home & interiors", 1400, 1400),
  p("real-estate4", "Premium property", "Home & interiors", 825, 1400),
  p("beauty3", "Beauty salon, 40% off", "Health & beauty", 1400, 1400),
  p("beauty", "Detox spa", "Health & beauty", 1400, 1400),
  p("beauty2", "Beauty forever", "Health & beauty", 1400, 1400),
  p("salon", "Hair & beard", "Health & beauty", 1400, 1400),
  p("salon1", "Get a new haircut", "Health & beauty", 1400, 1400),
  p("salon2", "Haircut & shaves", "Health & beauty", 1400, 1400),
  p("salon3", "Barber shop", "Health & beauty", 1065, 1400),
  p("dental", "Healthy smiles", "Health & beauty", 1400, 1400),
  p("dental2", "Dental care", "Health & beauty", 1400, 1400),
  p("hospitals", "Your health is our concern", "Health & beauty", 1400, 1400),
  p("hospitals1", "Your health, our priority", "Health & beauty", 1400, 1400),
  p("hospitals2", "Medical clinic", "Health & beauty", 1400, 1400),
  p("gym", "Start training today", "Health & beauty", 1357, 1400),
  p("gym3", "Wake up, train", "Health & beauty", 1357, 1400),
  p("gym2", "Choose health", "Health & beauty", 1400, 1400),
  p("gym1", "Gym banner", "Health & beauty", 1400, 788),
  p("travel", "Time to travel", "Travel & events", 1400, 1400),
  p("travel2", "Travel adventure", "Travel & events", 1357, 1400),
  p("travel3", "Vacation sale", "Travel & events", 1311, 1400),
  p("podcost", "Live podcast", "Travel & events", 1080, 1080),
  p("podcost1", "We are open", "Travel & events", 853, 1280),
  p("greetingsmerrychristmas", "Season's greetings", "Travel & events", 1080, 1080),
  p("cafe5", "Motivation post", "Travel & events", 1400, 1400),
];

const TABS = [
  { key: "reels", label: "Reels", note: "9:16 for Instagram, Shorts and WhatsApp", items: REELS },
  { key: "youtube", label: "YouTube ads", note: "16:9 for YouTube, Facebook and your website", items: YOUTUBE },
  { key: "posters", label: "Posters", note: "Offers, menus and greetings, ready to print or post", items: POSTERS },
] as const;
type TabKey = (typeof TABS)[number]["key"];

/** Mounts its video only near the viewport and plays it only while on screen. */
function DemoVideo({ src, from = 0, className = "" }: { src: string; from?: number; className?: string }) {
  const box = useRef<HTMLDivElement>(null);
  const vid = useRef<HTMLVideoElement>(null);
  const [near, setNear] = useState(false);
  useEffect(() => {
    const el = box.current; if (!el) return;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) setNear(true);
      const vv = vid.current; if (!vv) return;
      if (e.intersectionRatio > 0.35) vv.play().catch(() => {}); else vv.pause();
    }, { rootMargin: "300px 0px", threshold: [0, 0.35] });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <div ref={box} className={`relative bg-[#1b1916] ${className}`}>
      {near && <video ref={vid} src={`${src}#t=${from || 0.5}`} muted loop={!from} playsInline preload="metadata" className="absolute inset-0 size-full object-cover"
        onEnded={from ? (e) => { e.currentTarget.currentTime = from; e.currentTarget.play().catch(() => {}); } : undefined} />}
    </div>
  );
}

export function DemoWork() {
  const [tab, setTab] = useState<TabKey>("reels");
  const [cat, setCat] = useState<Cat | "All">("All");
  const [open, setOpen] = useState<number | null>(null);
  const t = TABS.find((x) => x.key === tab)!;
  const cats = useMemo(() => ["All", ...Array.from(new Set(t.items.map((i) => i.cat)))] as (Cat | "All")[], [t]);
  const items = useMemo(() => (cat === "All" ? t.items : t.items.filter((i) => i.cat === cat)), [t, cat]);
  const isVideo = tab !== "posters";

  const step = useCallback((d: number) => setOpen((o) => (o === null ? o : (o + d + items.length) % items.length)), [items.length]);
  useEffect(() => {
    if (open === null) return;
    const k = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(null); if (e.key === "ArrowRight") step(1); if (e.key === "ArrowLeft") step(-1); };
    window.addEventListener("keydown", k);
    const o = document.body.style.overflow; document.body.style.overflow = "hidden";
    return () => { window.removeEventListener("keydown", k); document.body.style.overflow = o; };
  }, [open, step]);

  const pick = (k: TabKey) => { setTab(k); setCat("All"); setOpen(null); };
  const cur = open === null ? null : items[open];

  return (
    <section id="demo" className="scroll-mt-16 bg-[#0f0e0c] px-4 py-24 text-white sm:px-8 sm:py-28">
      <div className="mx-auto max-w-[1320px]">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <Label className="text-white/55">Demo work · made with AI</Label>
            <h2 className="mt-4 text-[clamp(40px,5.6vw,92px)] font-medium leading-[.9] tracking-[-.05em]" style={{ fontFamily: DISPLAY }}>
              <BlurIn text="See it before" className="block" /><BlurIn text="you ask." className="block text-[#ffb37d]" delay={150} />
            </h2>
            <p className="mt-5 max-w-[460px] text-[15px] leading-relaxed text-white/60">{REELS.length} reels, {YOUTUBE.length} YouTube ads and {POSTERS.length} posters for real kinds of businesses. Tap any one to see it full size.</p>
          </div>
          <Link href="/contact" className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-[14px] font-medium text-black transition hover:-translate-y-0.5">Make mine <ArrowUpRight className="size-4" /></Link>
        </div>

        {/* Tabs */}
        <div role="tablist" aria-label="Demo work" className="mt-10 flex flex-wrap gap-2">
          {TABS.map((x) => (
            <button key={x.key} role="tab" aria-selected={tab === x.key} onClick={() => pick(x.key)}
              className={`rounded-full px-5 py-2.5 text-[14.5px] font-medium transition ${tab === x.key ? "bg-white text-black" : "bg-white/[.07] text-white/75 hover:bg-white/[.12] hover:text-white"}`}>
              {x.label} <span className={`ml-1 tabular-nums ${tab === x.key ? "text-black/45" : "text-white/40"}`}>{x.items.length}</span>
            </button>
          ))}
        </div>
        <p className="mt-3 text-[13px] text-white/45">{t.note}</p>

        {/* Business filter */}
        <div className="mt-6 flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none]">
          {cats.map((c) => (
            <button key={c} onClick={() => setCat(c)}
              className={`shrink-0 rounded-full border px-4 py-1.5 text-[13px] transition ${cat === c ? "border-[#ffb37d] bg-[#ffb37d]/10 text-[#ffd2b0]" : "border-white/15 text-white/60 hover:border-white/40 hover:text-white"}`}>{c}</button>
          ))}
        </div>

        {/* Grid */}
        {tab === "posters" ? (
          <div key={tab + cat} className="mt-8 columns-2 gap-3 sm:columns-3 sm:gap-4 lg:columns-4">
            {items.map((it, i) => (
              <button key={it.src} onClick={() => setOpen(i)} className="group mb-3 block w-full break-inside-avoid overflow-hidden rounded-[14px] bg-white/5 text-left sm:mb-4">
                <img src={it.src} alt={`${it.title} poster`} width={it.w} height={it.h} loading="lazy" className="w-full transition duration-500 group-hover:scale-[1.03]" />
                <span className="block px-3 py-2.5 text-[12.5px] text-white/65">{it.title} · <span className="text-white/40">{it.cat}</span></span>
              </button>
            ))}
          </div>
        ) : (
          <div key={tab + cat} className={`mt-8 grid gap-3 sm:gap-4 ${tab === "reels" ? "grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6" : "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3"}`}>
            {items.map((it, i) => (
              <button key={it.src} onClick={() => setOpen(i)} className="group text-left">
                <span className="relative block overflow-hidden rounded-[14px]">
                  <DemoVideo src={it.src} from={it.from} className={tab === "reels" ? "aspect-[9/16]" : "aspect-video"} />
                  <span className="pointer-events-none absolute inset-0 grid place-items-center opacity-0 transition group-hover:opacity-100">
                    <span className="grid size-12 place-items-center rounded-full bg-white/90 text-black"><Play className="ml-0.5 size-5 fill-current" /></span>
                  </span>
                </span>
                <span className="mt-2 block truncate text-[13px] text-white/80">{it.title}</span>
                <span className="block text-[11.5px] text-white/40">{it.cat}</span>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Full-size viewer */}
      {cur && (
        <div role="dialog" aria-modal="true" aria-label={cur.title} className="fixed inset-0 z-[80] flex items-center justify-center bg-black/90 p-4 backdrop-blur-sm" onClick={() => setOpen(null)}>
          <div className="relative flex max-h-full max-w-full flex-col items-center" onClick={(e) => e.stopPropagation()}>
            {isVideo
              ? <video key={cur.src} src={cur.src} controls autoPlay loop playsInline className={`max-h-[82svh] rounded-[14px] bg-black ${tab === "reels" ? "w-auto" : "w-[min(92vw,1280px)]"}`} />
              : <img key={cur.src} src={cur.src} alt={`${cur.title} poster`} className="max-h-[82svh] max-w-[92vw] rounded-[10px] object-contain" />}
            <p className="mt-3 text-center text-[14px] text-white/80">{cur.title} <span className="text-white/40">· {cur.cat} · {open! + 1} / {items.length}</span></p>
          </div>
          <button onClick={() => setOpen(null)} aria-label="Close" className="absolute right-4 top-4 grid size-11 place-items-center rounded-full bg-white/10 text-white transition hover:bg-white hover:text-black"><X className="size-5" /></button>
          <button onClick={(e) => { e.stopPropagation(); step(-1); }} aria-label="Previous" className="absolute left-3 top-1/2 grid size-11 -translate-y-1/2 place-items-center rounded-full bg-white/10 text-white transition hover:bg-white hover:text-black"><ChevronLeft className="size-5" /></button>
          <button onClick={(e) => { e.stopPropagation(); step(1); }} aria-label="Next" className="absolute right-3 top-1/2 grid size-11 -translate-y-1/2 place-items-center rounded-full bg-white/10 text-white transition hover:bg-white hover:text-black"><ChevronRight className="size-5" /></button>
        </div>
      )}
    </section>
  );
}
