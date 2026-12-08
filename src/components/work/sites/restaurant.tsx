"use client";
/* eslint-disable @next/next/no-img-element */
/*
 * Saffron Table: a fine-dining template in the style of a calm, editorial restaurant site:
 * Aboreto display caps, Zalando Sans text, white pages with sage and near-black accents,
 * warm film-graded photography, slow marquees, blur-in reveals and a scroll-driven image that
 * opens up to full width.
 */
import { useEffect, useRef, useState, type CSSProperties, type FormEvent, type ReactNode } from "react";
import { Aboreto, Zalando_Sans } from "next/font/google";
import { px, type WorkSite } from "@/content/work";
import { Marquee, P, Reveal, SampleBadge, ScrollWords, useProgress, Words } from "../kit";

const display = Aboreto({ subsets: ["latin"], weight: "400" });
const text = Zalando_Sans({ subsets: ["latin"], weight: ["400", "500"] });
const H = display.style.fontFamily;
const B = text.style.fontFamily;

const INK = "#0e0005";
const SAGE = "#7d9482";
const BONE = "#ebeadf";
const MUTED = "#908482";
const BLUSH = "#f1e8e6";

/* Extra Pexels photos chosen for the warm, candle-lit, film-like mood of this template. */
const X = {
  hero: "941861", // candle-lit dining room, warm bokeh
  lamps: "776538", // pendant lamps over the dining room
  cheers: "696218", // guests raising a glass
  table: "1395967", // long table laid for dinner, warm light
  spread: "958545", // Indian dishes shared at the table
  butterChicken: "7625056",
  paneer: "9609842",
  jamun: "15014918",
  fudge: "2373520",
} as const;
const img = (id: string, w = 1600) => px(id, w);

/** Our mark: a sprig of curry leaves. */
function Sprig({ className = "", style }: { className?: string; style?: CSSProperties }) {
  const leaves = [[-1, 22], [1, 34], [-1, 46], [1, 58], [-1, 70]] as const;
  return (
    <svg viewBox="0 0 60 100" className={className} style={style} fill="currentColor" aria-hidden>
      <path d="M30 98 C31 72 30 42 30 8" stroke="currentColor" strokeWidth="3" fill="none" strokeLinecap="round" />
      {leaves.map(([s, y], i) => <ellipse key={i} cx={30 + s * 12} cy={y} rx="12.5" ry="5.6" transform={`rotate(${s * -34} ${30 + s * 12} ${y})`} />)}
      <ellipse cx="30" cy="10" rx="5.5" ry="10" />
    </svg>
  );
}

/** Pill button whose label rolls up on hover. */
function Pill({ href, children, tone = "dark", className = "", onClick }: { href: string; children: ReactNode; tone?: "dark" | "glass"; className?: string; onClick?: () => void }) {
  const base = tone === "dark"
    ? "bg-[#0e0005] text-white hover:bg-[#2a1a1f]"
    : "bg-white/15 text-white backdrop-blur-[20px] hover:bg-white/25";
  return (
    <a href={href} onClick={onClick} className={`st-pill group inline-flex h-[58px] items-center rounded-full px-[31px] text-[16px] font-medium transition-colors duration-300 ${base} ${className}`}>
      <span className="relative block overflow-hidden leading-[1.25]">
        <span className="block transition-transform duration-500 [transition-timing-function:cubic-bezier(.2,.75,.2,1)] group-hover:-translate-y-full">{children}</span>
        <span className="absolute inset-0 block translate-y-full transition-transform duration-500 [transition-timing-function:cubic-bezier(.2,.75,.2,1)] group-hover:translate-y-0" aria-hidden>{children}</span>
      </span>
    </a>
  );
}

/** Text with a light sweeping across it. */
function Shimmer({ children, className = "" }: { children: string; className?: string }) {
  return (
    <span className={`relative inline-block ${className}`}>
      <span>{children}</span>
      <span aria-hidden className="st-shimmer absolute inset-0">{children}</span>
    </span>
  );
}

/** 0 → 1 while a tall section scrolls past its sticky child. */
function useStickyProgress<T extends HTMLElement = HTMLDivElement>() {
  const ref = useRef<T>(null);
  const [p, setP] = useState(0);
  useEffect(() => {
    let raf = 0;
    const tick = () => {
      raf = 0;
      const el = ref.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const span = r.height - window.innerHeight;
      setP(span > 0 ? Math.min(1, Math.max(0, -r.top / span)) : 0);
    };
    const on = () => { if (!raf) raf = requestAnimationFrame(tick); };
    tick();
    window.addEventListener("scroll", on, { passive: true });
    window.addEventListener("resize", on);
    return () => { window.removeEventListener("scroll", on); window.removeEventListener("resize", on); cancelAnimationFrame(raf); };
  }, []);
  return [ref, p] as const;
}

/** Full-bleed photo that drifts slowly as it scrolls past. */
function Drift({ src, className = "", alt = "", pos = "50% 50%" }: { src: string; className?: string; alt?: string; pos?: string }) {
  const [ref, p] = useProgress();
  return (
    <div ref={ref} className={`absolute inset-0 overflow-hidden ${className}`}>
      <img src={src} alt={alt} loading="lazy" className="st-grade size-full object-cover will-change-transform" style={{ objectPosition: pos, transform: `translateY(${(p - 0.5) * 90}px) scale(1.14)` }} />
    </div>
  );
}

const NAV = [["About", "#about"], ["Experience", "#experience"], ["Menu", "#menu"], ["Philosophy", "#philosophy"], ["Contact", "#contact"]] as const;

type Dish = { n: string; d: string; p: string; src: string };

export function RestaurantSite({ site }: { site: WorkSite }) {
  const [open, setOpen] = useState(false);
  const [row, setRow] = useState(0);
  const [tab, setTab] = useState(1);
  const [dish, setDish] = useState(0);
  const [joined, setJoined] = useState(false);
  const [openRef, opened] = useStickyProgress<HTMLElement>();
  const phone = site.contact.phone;
  const tel = `tel:${phone.replace(/\s/g, "")}`;

  const rows = [
    { tag: "Our kitchen", title: "Spices ground at dawn", text: "Whole spices are roasted and ground every morning, our paneer is set in-house, and the dals simmer overnight on a slow flame.", src: P(site, 2, 900) },
    { tag: "Our room", title: "Warmth over formality", text: "Low light, soft music and a team that remembers how you take your chai. Dress up if you like; you never have to.", src: P(site, 6, 900) },
    { tag: "Our table", title: "Made to be shared", text: "Plates arrive in the middle of the table, the way Indian families have always eaten. Order a few and pass them round.", src: P(site, 1, 900) },
  ];

  const menu: { label: string; items: Dish[] }[] = [
    {
      label: "Starters", items: [
        { n: "Kokum butter prawns", d: "Tiger prawns seared in kokum butter with garlic, curry leaf crumb and a squeeze of lime.", p: "₹780", src: P(site, 7, 1000) },
        { n: "Beetroot-cured salmon", d: "Cured overnight with beetroot and ajwain, served with kasundi mustard, puffed rice and fresh dill.", p: "₹720", src: P(site, 4, 1000) },
        { n: "Charred paneer rolls", d: "House-made paneer, smoked over charcoal and rolled with roasted peppers and beetroot chutney.", p: "₹560", src: P(site, 8, 1000) },
        { n: "Crisp rawa dosa", d: "Lacy semolina dosa filled with spiced vegetables, edible flowers and a coconut and coriander chutney.", p: "₹490", src: P(site, 16, 1000) },
      ],
    },
    {
      label: "Main Courses", items: [
        { n: "Malabar lobster moilee", d: "Butter-poached lobster in a coconut and green chilli moilee, with black rice and crisp curry leaves.", p: "₹1,850", src: P(site, 5, 1000) },
        { n: "Kashmiri lamb loin", d: "Pink lamb loin with a rogan jus of Kashmiri chilli and fennel, layered potato and pickled shallot.", p: "₹1,450", src: P(site, 9, 1000) },
        { n: "Old Delhi butter chicken", d: "Charcoal-grilled chicken in a slow tomato and fenugreek makhani, with butter naan from the tandoor.", p: "₹890", src: img(X.butterChicken, 1000) },
        { n: "Malai paneer & green peas", d: "Soft paneer and sweet peas in a cashew and cardamom gravy, finished with cream and fresh coriander.", p: "₹690", src: img(X.paneer, 1000) },
      ],
    },
    {
      label: "Desserts", items: [
        { n: "Warm gulab jamun", d: "Khoya dumplings soaked in rose and cardamom syrup, served warm with a spoon of malai.", p: "₹380", src: img(X.jamun, 1000) },
        { n: "Alphonso & saffron sundae", d: "Ratnagiri mango, saffron ice cream, mango ribbons and a jaggery crumble.", p: "₹450", src: P(site, 17, 1000) },
        { n: "Dark chocolate & walnut fudge", d: "Dense chocolate fudge with toasted walnuts, pomegranate and a pinch of sea salt.", p: "₹420", src: img(X.fudge, 1000) },
      ],
    },
  ];
  const items = menu[tab].items;
  const shown = items[Math.min(dish, items.length - 1)];

  const pillars = [
    ["Heritage", "Recipes with a past", "Our chef cooks the dishes her grandmother made in Lucknow, then plates them for the way we eat today."],
    ["The kitchen", "Patience on a plate", "Nihari braised for twelve hours, dal simmered overnight, breads rolled only when you order."],
    ["Farm to table", "Local and in season", "Vegetables from farms outside Shankarpalle, rice from Telangana growers and fish that arrives each morning."],
    ["Hospitality", "Atithi devo bhava", "The guest is god. It is an old line in India, and the one rule everyone on our floor works by."],
  ];

  const join = (e: FormEvent) => { e.preventDefault(); setJoined(true); };
  const go = () => setOpen(false);

  // Scroll-driven opening image (0 → 1 across the pinned section).
  const grow = Math.min(1, opened / 0.55);
  const split = Math.min(1, Math.max(0, (opened - 0.35) / 0.5));
  const inset = (1 - grow) * 11; // % from each side
  const insetY = (1 - grow) * 9;

  return (
    <div id="top" className={`${text.className} min-h-screen bg-white antialiased`} style={{ color: INK, fontFamily: B }}>
      <style>{`
        @keyframes st-shimmer { from { background-position: 150% 0; } to { background-position: -50% 0; } }
        .st-shimmer { background: linear-gradient(100deg, transparent 40%, rgba(255,255,255,.95) 50%, transparent 60%); background-size: 250% 100%; -webkit-background-clip: text; background-clip: text; color: transparent; animation: st-shimmer 5s linear infinite; }
        .st-shimmer-dark { background: linear-gradient(100deg, transparent 40%, rgba(14,0,5,.9) 50%, transparent 60%); background-size: 250% 100%; -webkit-background-clip: text; background-clip: text; color: transparent; animation: st-shimmer 5s linear infinite; }
        @keyframes st-zoom { from { transform: scale(1.18); filter: blur(6px); } to { transform: scale(1.04); filter: blur(0); } }
        @keyframes st-breathe { 0%,100% { transform: scale(1.04); } 50% { transform: scale(1.1); } }
        .st-hero { animation: st-zoom 2.6s cubic-bezier(.2,.7,.2,1) both, st-breathe 26s 2.6s ease-in-out infinite; }
        @keyframes st-in { from { opacity: 0; transform: translateY(20px); filter: blur(10px); } to { opacity: 1; transform: none; filter: blur(0); } }
        .st-in { animation: st-in 1.1s cubic-bezier(.2,.75,.2,1) both; }
        .st-grade { filter: sepia(.16) saturate(1.06) contrast(1.03); }
        .st-link { background: linear-gradient(currentColor, currentColor) 0 100% / 0 1px no-repeat; transition: background-size .45s cubic-bezier(.2,.75,.2,1), opacity .3s; }
        .st-link:hover { background-size: 100% 1px; }
        .st-mask { -webkit-mask-image: linear-gradient(90deg, transparent, #000 14%, #000 86%, transparent); mask-image: linear-gradient(90deg, transparent, #000 14%, #000 86%, transparent); }
        @media (prefers-reduced-motion: reduce) { .st-hero, .st-in, .st-shimmer, .st-shimmer-dark { animation: none !important; } }
      `}</style>

      {/* Mobile bar */}
      <header className="fixed inset-x-0 top-0 z-[70] flex h-[46px] items-center justify-between bg-white px-[10px] text-[14px] md:hidden">
        <a href="#top" className="flex items-center gap-1.5"><Sprig className="h-[18px]" /><span>Welcome to Saffron Table</span></a>
        <button onClick={() => setOpen(!open)} className="rounded-full px-4 py-[9px] text-[14px] text-white transition-colors hover:bg-[#2a1a1f]" style={{ background: INK }} aria-expanded={open}>{open ? "Close" : "Menu"}</button>
      </header>
      <div className={`fixed inset-0 z-[65] flex flex-col justify-end px-[10px] pb-24 pt-[70px] transition-[opacity,transform] duration-500 md:hidden ${open ? "opacity-100" : "pointer-events-none -translate-y-3 opacity-0"}`} style={{ background: SAGE, color: BONE }}>
        <Sprig className="absolute -right-10 top-24 h-[340px] opacity-10" />
        {NAV.map(([l, h], i) => <a key={l} href={h} onClick={go} className="py-1 text-[44px] leading-[1.15]" style={{ fontFamily: H, transitionDelay: `${i * 40}ms` }}>{l}</a>)}
        <a href={tel} onClick={go} className="mt-8 text-[15px] opacity-80">Reservations · {phone}</a>
      </div>

      {/* 1 · Hero */}
      <section className="relative mt-[46px] h-[calc(100svh-46px)] min-h-[620px] overflow-hidden text-white md:mt-0 md:h-screen md:min-h-[760px]">
        <img src={img(X.hero, 2400)} alt="Candle-lit tables in the Saffron Table dining room" className="st-hero absolute inset-0 size-full object-cover" />
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(14,0,5,.55),rgba(14,0,5,.12)_45%,rgba(14,0,5,.35))]" />

        <div className="relative hidden items-center justify-between px-10 pt-[34px] text-[14px] md:flex">
          <div className="st-in flex items-center gap-2" style={{ animationDelay: ".2s" }}>
            <a href="#top" className="font-medium"><Shimmer>Welcome to Saffron Table</Shimmer></a>
            <span className="opacity-70">/</span>
            <div className="st-mask w-[230px] opacity-75">
              <Marquee seconds={22}>{["Modern Indian dining", "Jubilee Hills, Hyderabad", "Since 2019", "Chef's table on Fridays"].map((t) => <span key={t} className="whitespace-nowrap pr-3">{t} <span className="pl-2">-</span></span>)}</Marquee>
            </div>
          </div>
          <nav className="st-in flex items-center gap-[7px]" style={{ animationDelay: ".35s" }}>
            {NAV.map(([l, h], i) => <span key={l} className="flex items-center gap-[7px]">{i > 0 && <span className="opacity-60">/</span>}<a href={h} className="st-link opacity-80 hover:opacity-100">{l}</a></span>)}
          </nav>
        </div>

        <div className="relative px-[10px] pt-[16vh] md:px-10 md:pt-[124px]">
          <h1 className="max-w-[680px] text-[26px] leading-[1.18] md:text-[44px]" style={{ fontFamily: H }}>
            <Words text="Old family recipes, cooked with patience and served with Hyderabadi warmth." delay={400} stagger={55} blur />
          </h1>
          <div className="st-in mt-6 md:mt-[26px]" style={{ animationDelay: "1.3s" }}><Pill href="#contact" tone="glass">Make reservation</Pill></div>
        </div>

        <p className="st-in absolute bottom-[110px] left-[10px] right-[10px] max-w-[390px] text-[14px] leading-[1.4] md:bottom-auto md:left-auto md:right-10 md:top-[496px]" style={{ animationDelay: "1.5s" }}>
          Modern Indian cooking in Jubilee Hills, where slow-cooked flavour, unhurried service and a candle-lit room come together.
        </p>

        <div className="st-in pointer-events-none absolute -bottom-[0.21em] left-0 right-0 text-[150px] leading-none md:text-[360px]" style={{ fontFamily: H, color: BONE, animationDelay: ".8s" }}>
          <Marquee seconds={70}>{[0, 1].map((k) => <span key={k} className="flex items-center whitespace-nowrap pr-[0.35em]">SAFFRON TABLE<Sprig className="ml-[0.35em] h-[0.62em]" /></span>)}</Marquee>
        </div>
      </section>

      {/* 2 · Statement on sage */}
      <section id="about" className="relative flex min-h-[720px] scroll-mt-12 flex-col items-center justify-center overflow-hidden px-[10px] pb-10 pt-32 text-center md:min-h-[1000px] md:px-10" style={{ background: SAGE, color: BONE }}>
        <Sprig className="pointer-events-none absolute left-1/2 top-1/2 h-[720px] -translate-x-1/2 -translate-y-1/2 rotate-[-18deg] text-white/[.07] md:h-[1100px]" />
        <ScrollWords from={0.25} className="relative mx-auto my-auto max-w-[1240px] text-[22px] leading-[1.2] md:text-[44px]" style={{ fontFamily: H }}
          text="Our kitchen sits where two worlds meet: the slow, patient cooking of old Lucknow and Hyderabad, and the lightness of a modern table, brought together for an evening worth remembering." />
        <p className="relative pt-16 text-[14px] opacity-90">For evenings that deserve a little more care</p>
      </section>

      {/* 3 · Hospitality rows */}
      <section className="px-[10px] py-20 md:px-10 md:py-[150px]">
        <div className="grid gap-y-10 lg:grid-cols-[165px_minmax(0,1fr)_331px] lg:gap-x-[100px]">
          <div className="hidden lg:block" />
          <Reveal blur y={20}><h2 className="text-[24px] leading-[1.18] md:text-[44px]" style={{ fontFamily: H }}>Hospitality that<br />feels like home</h2></Reveal>
          <div className="hidden lg:block" />

          <div className="hidden flex-col justify-between py-5 lg:flex">
            <Reveal blur y={20} className="h-[110px] w-[165px] overflow-hidden"><img src={P(site, 0, 500)} alt="A table laid for dinner" className="size-full object-cover transition-transform duration-700 hover:scale-105" /></Reveal>
            <Reveal blur y={20} delay={150} className="h-[110px] w-[165px] overflow-hidden"><img src={P(site, 13, 500)} alt="A quiet corner of the dining room" className="size-full object-cover transition-transform duration-700 hover:scale-105" /></Reveal>
          </div>
          <div>
            {rows.map((r, i) => (
              <Reveal key={r.tag} blur y={20} delay={i * 90}>
                <div onMouseEnter={() => setRow(i)} className={`grid cursor-default gap-3 border-black/10 py-8 transition-opacity duration-300 sm:grid-cols-[234px_1fr] md:py-[46px] ${i < rows.length - 1 ? "border-b" : ""}`} style={{ opacity: row === i ? 1 : 0.6 }}>
                  <p className="text-[12px]" style={{ color: MUTED }}>{r.tag}</p>
                  <div>
                    <p className="text-[12px]" style={{ color: MUTED }}>{r.title}</p>
                    <p className="mt-4 max-w-[370px] text-[14px] leading-[1.4]">{r.text}</p>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
          <Reveal blur y={20} delay={120} className="relative aspect-[331/528] w-full overflow-hidden sm:max-w-[420px] lg:max-w-none">
            {rows.map((r, i) => <img key={i} src={r.src} alt={r.title} className="absolute inset-0 size-full object-cover transition-[opacity,transform] duration-700" style={{ opacity: row === i ? 1 : 0, transform: row === i ? "scale(1)" : "scale(1.06)" }} />)}
          </Reveal>
        </div>
      </section>

      {/* 4 · Full-bleed: tradition */}
      <section id="experience" className="relative flex min-h-[640px] scroll-mt-12 flex-col justify-between overflow-hidden px-[10px] py-10 text-white md:h-[900px] md:px-10 md:py-[46px]">
        <Drift src={img(X.lamps, 2200)} alt="Warm pendant lamps over the dining room" />
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(14,0,5,.5),rgba(14,0,5,.1)_50%,rgba(14,0,5,.45))]" />
        <Reveal blur y={20} className="relative"><h2 className="max-w-[760px] text-[24px] leading-[1.18] md:text-[44px]" style={{ fontFamily: H }}>Rooted in tradition, cooked with precision and served with genuine care.</h2></Reveal>
        <Reveal blur y={20} delay={150} className="relative self-start md:self-end">
          <p className="max-w-[310px] text-[14px] leading-[1.4]">Guided by the seasons and the slow fire. An Indian kitchen rooted in the Deccan, led by warmth, and made to be shared.</p>
          <div className="mt-[42px]"><Pill href="#contact" tone="glass">Make reservation</Pill></div>
        </Reveal>
      </section>

      {/* 5 · Ingredients / Discover */}
      <section className="px-[10px] py-20 md:px-10 md:pb-[100px] md:pt-[150px]">
        <div className="grid gap-10 md:grid-cols-2 md:gap-[100px]">
          <div className="flex flex-col justify-between">
            <Reveal blur y={20}><h2 className="text-[24px] leading-[1.18] md:text-[44px]" style={{ fontFamily: H }}>Exceptional food begins with exceptional ingredients.</h2></Reveal>
            <Reveal blur y={20} delay={120} className="mt-10 max-w-[350px] space-y-[60px]">
              <div><p className="text-[12px]" style={{ color: MUTED }}>Chosen with purpose</p><p className="mt-4 text-[14px] leading-[1.4]">Our menu draws on royal Awadhi kitchens and Hyderabadi home cooking, then lightens it, so every plate is generous, balanced and memorable.</p></div>
              <div><p className="text-[12px]" style={{ color: MUTED }}>Refined by tradition</p><p className="mt-4 text-[14px] leading-[1.4]">Dum cooking, tandoor and tawa sit beside modern technique. The methods are old; the precision and the plating are ours.</p></div>
              <Pill href="#menu">See our menu</Pill>
            </Reveal>
          </div>
          <Reveal blur y={20} className="aspect-[630/874] overflow-hidden"><img src={img(X.cheers, 1300)} alt="Guests raising a glass at dinner" loading="lazy" className="size-full object-cover transition-transform duration-[1.2s] hover:scale-[1.04]" /></Reveal>
        </div>

        <div className="mt-20 grid gap-10 md:mt-[150px] md:grid-cols-2 md:gap-[100px]">
          <Reveal blur y={20} className="order-2 aspect-[630/790] overflow-hidden md:order-1"><img src={P(site, 18, 1300)} alt="Booth seating in the lounge" loading="lazy" className="size-full object-cover transition-transform duration-[1.2s] hover:scale-[1.04]" /></Reveal>
          <div className="order-1 flex flex-col justify-between md:order-2">
            <Reveal blur y={20}><h2 className="text-[24px] leading-[1.18] md:text-[44px]" style={{ fontFamily: H }}>Discover the art of modern Indian dining.</h2></Reveal>
            <Reveal blur y={20} delay={120} className="mt-10 max-w-[350px]">
              <p className="text-[12px]" style={{ color: MUTED }}>An invitation to slow down</p>
              <p className="mt-4 text-[14px] leading-[1.4]">From spices sourced by hand to the last spoon of kulfi, every detail is planned so the evening feels easy, generous and entirely yours.</p>
              <div className="mt-[72px]"><Pill href="#philosophy">Explore our philosophy</Pill></div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* 6 · Image that opens to full width */}
      <section ref={openRef} className="relative h-[220vh] md:h-[260vh]">
        <div className="sticky top-0 h-screen overflow-hidden">
          <div className="absolute inset-0" style={{ clipPath: `inset(${insetY}% ${inset}% ${insetY}% ${inset}%)`, opacity: 0.25 + Math.min(1, opened / 0.15) * 0.75 }}>
            <img src={P(site, 14, 2400)} alt="A candle-lit long table in the private dining room" loading="lazy" className="st-grade size-full object-cover" style={{ transform: `scale(${1.15 - grow * 0.15})` }} />
            <div className="absolute inset-0 bg-black/25" />
          </div>
          <div className="absolute inset-x-[10px] top-1/2 flex -translate-y-1/2 flex-col items-center gap-2 text-center text-[24px] leading-[1.1] text-white md:inset-x-[100px] md:flex-row md:justify-between md:text-[44px]" style={{ fontFamily: H, opacity: Math.min(1, Math.max(0, (opened - 0.2) / 0.2)) }}>
            <span style={{ transform: `translateX(${-split * 6}vw)` }}>A table that</span>
            <span style={{ transform: `translateX(${split * 6}vw)` }}>feels like home</span>
          </div>
        </div>
      </section>

      {/* 7 · OUR MENU marquee */}
      <section className="overflow-hidden py-16 md:py-[110px]">
        <Marquee seconds={30}>
          {[0, 1].map((k) => (
            <span key={k} className="flex items-center whitespace-nowrap text-[120px] leading-none md:text-[250px]" style={{ fontFamily: H }}>
              <Sprig className="mx-[0.3em] h-[0.95em] rotate-[24deg]" style={{ color: BONE }} />OUR MENU
            </span>
          ))}
        </Marquee>
      </section>

      {/* 8 · Menu */}
      <section id="menu" className="scroll-mt-12 px-[10px] pb-20 md:px-10 md:pb-[150px]">
        <div className="flex flex-col-reverse gap-8 md:flex-row md:items-start md:justify-between">
          <Reveal blur y={20}><h2 className="max-w-[980px] text-[22px] leading-[1.18] md:text-[44px]" style={{ fontFamily: H }}>A dining experience shaped by Indian tradition, modern technique and a quiet obsession with ingredients and craft.</h2></Reveal>
          <Reveal blur y={20} delay={100}><p className="max-w-[250px] text-[14px] leading-[1.4]">Honest ingredients. Patient cooking. Evenings you remember.</p></Reveal>
        </div>

        <div className="mt-16 grid gap-10 md:mt-[150px] md:grid-cols-[minmax(0,485px)_1fr] md:gap-[50px]">
          <div className="order-2 md:order-1 md:pt-[52px]">
            <div className="relative aspect-[485/900] max-h-[86vh] w-full overflow-hidden bg-[#0b0b0b] md:sticky md:top-10">
              {menu.flatMap((m) => m.items).map((d) => (
                <div key={d.n} className="absolute inset-0 transition-opacity duration-700" style={{ opacity: d === shown ? 1 : 0 }}>
                  <img src={d.src} alt="" loading="lazy" className="absolute inset-0 size-full scale-125 object-cover blur-xl brightness-90" />
                  <img src={d.src} alt={d.n} loading="lazy" className="absolute left-1/2 top-[40%] aspect-[243/266] w-1/2 object-cover shadow-[0_30px_60px_-20px_rgba(0,0,0,.6)] transition-transform duration-[1.1s]" style={{ transform: `translateX(-50%) scale(${d === shown ? 1 : 0.92})` }} />
                </div>
              ))}
            </div>
          </div>
          <div className="order-1 md:order-2">
            <div className="inline-flex max-w-full overflow-x-auto rounded-full border border-black/10 p-1">
              {menu.map((m, i) => (
                <button key={m.label} onClick={() => { setTab(i); setDish(0); }} className={`whitespace-nowrap rounded-full px-[22px] py-[13px] text-[12px] transition-colors duration-300 md:px-[35px] ${tab === i ? "" : "hover:bg-black/[.04]"}`} style={{ background: tab === i ? BLUSH : undefined }}>{m.label}</button>
              ))}
            </div>
            <ul key={tab} className="mt-4">
              {items.map((d, i) => (
                <li key={d.n} onMouseEnter={() => setDish(i)} onClick={() => setDish(i)} className="st-in cursor-pointer border-b border-black/10 py-8 md:py-[42px]" style={{ animationDelay: `${i * 90}ms` }}>
                  <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between md:gap-10">
                    <h3 className="text-[22px] leading-[1.18] transition-transform duration-500 md:text-[44px]" style={{ fontFamily: H, transform: dish === i ? "translateX(8px)" : "none" }}>{d.n}</h3>
                    <span className="order-3 text-[22px] leading-[1.18] md:order-none md:text-[44px]" style={{ fontFamily: H }}>{d.p}</span>
                  </div>
                  <p className="mt-4 max-w-[640px] text-[14px] leading-[1.4]" style={{ color: dish === i ? INK : "#5b5053" }}>{d.d}</p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* 9 · Rooftop */}
      <section className="grid gap-8 px-[10px] pb-20 md:grid-cols-[230px_300px_1fr] md:gap-x-[50px] md:px-10 md:pb-[150px]">
        <Reveal blur y={20}><p className="text-[14px]">Rooftop bar</p></Reveal>
        <Reveal blur y={20} delay={80} className="aspect-[300/267] overflow-hidden"><img src={P(site, 12, 800)} alt="Glasses lined up at the bar" loading="lazy" className="size-full object-cover transition-transform duration-700 hover:scale-105" /></Reveal>
        <div className="flex flex-col justify-between gap-8">
          <Reveal blur y={20} delay={140}><h2 className="max-w-[700px] text-[24px] leading-[1.18] md:text-[44px]" style={{ fontFamily: H }}>Where the evening moves up to the roof. Discover our terrace above Jubilee Hills.</h2></Reveal>
          <Reveal blur y={20} delay={200}><p className="max-w-[450px] text-[14px] leading-[1.4]">Up on the terrace, Saffron Table slows right down. Small plates, chai-spiced cocktails and the city lights after sunset.</p></Reveal>
        </div>
      </section>

      {/* 10 · Full-bleed: the table */}
      <section className="relative flex min-h-[640px] flex-col justify-between overflow-hidden px-[10px] py-10 text-white md:h-[1000px] md:px-10 md:py-[46px]">
        <Drift src={img(X.spread, 2200)} alt="Indian dishes shared across the table" />
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(14,0,5,.5),rgba(14,0,5,.15)_50%,rgba(14,0,5,.5))]" />
        <Reveal blur y={20} className="relative md:ml-[560px]"><h2 className="max-w-[760px] text-[24px] leading-[1.18] md:text-[44px]" style={{ fontFamily: H }}>Every dish is meant for the middle of the table and the people around it.</h2></Reveal>
        <Reveal blur y={20} delay={150} className="relative">
          <p className="max-w-[310px] text-[14px] leading-[1.4]">Breads straight from the tandoor, curries and crisp starters to pass round. Dinner the way it should be.</p>
          <div className="mt-[42px]"><Pill href="#contact" tone="glass">Make reservation</Pill></div>
        </Reveal>
      </section>

      {/* 11 · Philosophy */}
      <section id="philosophy" className="grid scroll-mt-12 gap-10 px-[10px] py-20 md:grid-cols-[minmax(0,485px)_1fr] md:gap-[50px] md:px-10 md:py-[150px]">
        <Reveal blur y={20} className="aspect-[485/1075] max-h-[1075px] overflow-hidden max-md:aspect-[4/5]"><img src={img(X.table, 1200)} alt="A long table laid for a family dinner" loading="lazy" className="size-full object-cover" /></Reveal>
        <div className="flex flex-col">
          <Reveal blur y={20}><h2 className="text-[26px] leading-[1.18] md:text-[44px]" style={{ fontFamily: H }}>Our philosophy</h2></Reveal>
          <div className="mt-12 grid gap-x-[60px] gap-y-14 border-b border-black/10 pb-14 sm:grid-cols-2 md:mt-[70px] md:gap-y-[100px] md:pb-[110px]">
            {pillars.map(([a, b, c], i) => (
              <Reveal key={a} blur y={20} delay={(i % 2) * 120} className="grid grid-cols-[100px_1fr] gap-x-[18px] md:grid-cols-[100px_1fr]">
                <p className="text-[12px]" style={{ color: MUTED }}>{a}</p>
                <div><p className="text-[12px]" style={{ color: MUTED }}>{b}</p><p className="mt-4 text-[14px] leading-[1.4]">{c}</p></div>
              </Reveal>
            ))}
          </div>
          <Reveal blur y={20} className="mt-auto pt-14">
            <p className="text-[110px] leading-[0.5]" style={{ fontFamily: H, color: BLUSH }}>&ldquo;</p>
            <p className="mt-6 max-w-[820px] text-[22px] leading-[1.2] md:text-[36px]">{site.quote.text}</p>
            <p className="mt-6 text-[12px]" style={{ color: MUTED }}>{site.quote.who}</p>
          </Reveal>
        </div>
      </section>

      {/* 12 · Contact */}
      <section id="contact" className="relative flex min-h-[760px] scroll-mt-12 items-center justify-center overflow-hidden px-[10px] py-24 md:h-[1000px] md:px-10">
        <Drift src={P(site, 15, 2200)} pos="50% 15%" alt="The rooftop pool and terrace at dusk" />
        <Reveal blur y={30} className="relative flex min-h-[460px] w-full max-w-[850px] flex-col justify-between p-[30px] text-white md:p-[30px]" style={{ background: SAGE }}>
          <p className="text-[20px]">Contact &amp; Location</p>
          <div className="mt-24 flex flex-col gap-10 md:flex-row md:items-end md:justify-between">
            <h2 className="max-w-[460px] text-[26px] leading-[1.18] md:text-[44px]" style={{ fontFamily: H }}>Where good food brings us together</h2>
            <div className="text-[14px] leading-[1.4]">
              <p className="text-[12px] opacity-70">Tuesday to Sunday · closed Monday</p>
              <p className="mt-4">Lunch 12:00 – 3:30 PM<br />Dinner 7:00 – 11:30 PM</p>
              <p className="mt-1"><a href={tel} className="st-link">Phone {phone}</a></p>
              <p className="mt-6">Road No. 10, Jubilee Hills<br />Hyderabad 500033, Telangana</p>
            </div>
          </div>
        </Reveal>
      </section>

      {/* 13 · Footer */}
      <footer className="overflow-hidden">
        <div className="grid border-b border-black/10 md:grid-cols-2">
          <div className="flex flex-col gap-6 px-[10px] py-12 sm:flex-row md:border-r md:border-black/10 md:px-10 md:pb-[160px] md:pt-[19px]">
            <Reveal blur y={20} className="aspect-[248/372] w-[200px] shrink-0 overflow-hidden md:w-[248px]"><img src={P(site, 10, 700)} alt="Chef plating lamb at the pass" loading="lazy" className="size-full object-cover" /></Reveal>
            <Reveal blur y={20} delay={100} className="flex flex-col justify-between">
              <Sprig className="h-[52px] w-fit" />
              <div className="mt-8">
                <p className="max-w-[310px] text-[14px] leading-[1.4]">Driven by a love for the food of Lucknow and Hyderabad, Saffron Table brings together honest flavour, patient craft and warm hospitality every evening.</p>
                <div className="mt-5"><Pill href={tel}>Make reservation</Pill></div>
              </div>
            </Reveal>
          </div>
          <div className="grid gap-12 px-[10px] py-12 sm:grid-cols-2 md:px-10 md:pt-[19px]">
            <div>
              <p className="text-[14px]" style={{ color: MUTED }}>Navigation</p>
              <ul className="mt-[34px] text-[36px] leading-[1.2]">
                {[["Home", "#top"], ["Menu", "#menu"], ["Philosophy", "#philosophy"], ["Contact", "#contact"]].map(([l, h]) => <li key={l}><a href={h} className="st-link inline-block transition-opacity hover:opacity-70">{l}</a></li>)}
              </ul>
              <ul className="mt-[50px] text-[36px] leading-[1.2]">
                {[["Instagram", "https://www.instagram.com/"], ["Zomato", "https://www.zomato.com/hyderabad"]].map(([l, h]) => <li key={l}><a href={h} target="_blank" rel="noreferrer" className="st-link inline-block transition-opacity hover:opacity-70">{l}</a></li>)}
              </ul>
            </div>
            <div>
              <p className="text-[14px]" style={{ color: MUTED }}>Newsletter</p>
              {joined ? (
                <p className="mt-[34px] max-w-[300px] text-[15px] leading-[1.4]">Thank you. We&apos;ll write when the new season&apos;s menu is ready.</p>
              ) : (
                <form onSubmit={join} className="mt-[34px] space-y-[30px]">
                  <input required type="email" placeholder="Email" aria-label="Email" className="w-full border-b border-black/10 bg-transparent pb-4 text-[14px] outline-none placeholder:text-[#908482] focus:border-black/50" />
                  <input required type="text" placeholder="Your name" aria-label="Your name" className="w-full border-b border-black/10 bg-transparent pb-4 text-[14px] outline-none placeholder:text-[#908482] focus:border-black/50" />
                  <button type="submit" className="group h-[58px] rounded-full px-[56px] text-[16px] font-medium text-white transition-colors hover:bg-[#2a1a1f]" style={{ background: INK }}>
                    <span className="relative block overflow-hidden leading-[1.25]"><span className="block transition-transform duration-500 group-hover:-translate-y-full">Subscribe</span><span className="absolute inset-0 block translate-y-full transition-transform duration-500 group-hover:translate-y-0" aria-hidden>Subscribe</span></span>
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>

        <div className="py-8 text-[120px] leading-none md:py-[60px] md:text-[250px]" style={{ fontFamily: H, color: SAGE }}>
          <Marquee seconds={45}>{[0, 1].map((k) => <span key={k} className="flex items-center whitespace-nowrap"><Sprig className="mx-[0.25em] h-[0.95em] rotate-[24deg]" style={{ color: INK }} />SAFFRON TABLE</span>)}</Marquee>
        </div>
        <div className="flex flex-col gap-2 px-[10px] pb-24 text-[14px] sm:flex-row sm:justify-between md:px-10 md:pb-[84px]">
          <p>© 2026 Saffron Table, Hyderabad. All rights reserved.</p>
          <p style={{ color: MUTED }}>Sample website made with Vibly · Photos: Pexels</p>
        </div>
      </footer>

      <SampleBadge site={site} dark />
    </div>
  );
}
