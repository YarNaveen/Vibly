"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, Check, Menu, Plus, X } from "lucide-react";
import { VibelyLogo } from "@/components/brand";
import { HeroSlider } from "@/components/landing/slider";
import { Orbit } from "@/components/landing/orbit";
import { BlurIn, DISPLAY, EdFooter, Formats, INK, Label, PAPER, SANS, Showcase, Statement, W } from "@/components/landing/editorial";

const PLANS = [
  { name: "Starter", desc: "One campaign for one offer", price: "₹499", per: "/campaign", items: ["2 posters in every size", "1 short video reel", "Captions & hashtags", "1 revision round"] },
  { name: "Growth", desc: "Steady marketing every month", price: "₹1,499", per: "/month", items: ["Your business website", "8 posters", "2 video reels", "Monthly content calendar", "Instagram & Facebook publishing"], hot: true },
  { name: "Pro", desc: "Full social presence, done for you", price: "₹3,999", per: "/month", items: ["Everything in Growth", "12 posters · 4 reels", "Stories & WhatsApp campaigns", "Monthly strategy", "Priority revisions"] },
];

const FAQS = [
  { q: "What do I need to get started?", a: "Just your business name and a few photos. Vibly asks you everything else in a short chat: what you sell, where you are and who your customers are." },
  { q: "Will the AI make up prices or offers?", a: "No. Prices, discounts, phone numbers and dates come only from what you confirm. A quality check flags anything that doesn't match your business profile." },
  { q: "Are these real client projects?", a: "The work on this page is sample work for fictional businesses, made with Vibly to show what it can do. Photos and video footage are free stock from Pexels." },
  { q: "Can I use Hindi, Telugu or other languages?", a: "Yes. Chat by typing or voice in English, Hindi, Telugu, Tamil and more, and choose the language for your posters, captions and voice-overs." },
  { q: "Can I edit what Vibly creates?", a: "Everything. Change text, colours and layout yourself, or ask for a revision in plain words." },
];

export default function Landing() {
  const [menu, setMenu] = useState(false);
  const [faq, setFaq] = useState<number | null>(0);
  const [scrolled, setScrolled] = useState(false);

  // The hero has its own logo menu, so the page header only slides in once the hero is scrolled past.
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > window.innerHeight * 0.85);
    const id = requestAnimationFrame(onScroll); // pages opened at an anchor start scrolled
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => { cancelAnimationFrame(id); window.removeEventListener("scroll", onScroll); };
  }, []);
  const nav = [["#services", "Services"], ["#work", "Our work"], ["#posters", "Showcase"], ["#story", "Story"], ["#pricing", "Pricing"]];

  return (
    <div className="min-h-screen overflow-x-clip" style={{ background: PAPER, color: INK, fontFamily: SANS }}>
      {/* ---------------- Nav (after the hero) ---------------- */}
      <header className={`fixed inset-x-0 top-0 z-50 bg-[#f3efe7]/85 shadow-[0_1px_0_rgba(0,0,0,.06)] backdrop-blur-xl transition-transform duration-500 ${scrolled ? "translate-y-0" : "-translate-y-full"}`}>
        <div className="mx-auto flex max-w-[1320px] items-center justify-between px-5 py-3.5">
          <Link href="/"><VibelyLogo /></Link>
          <nav className="hidden items-center gap-7 md:flex">
            {nav.map(([h, l]) => <a key={h} href={h} className="text-[11.5px] font-medium uppercase tracking-[.14em] text-[#444] transition hover:text-black">{l}</a>)}
          </nav>
          <div className="flex items-center gap-2">
            <Link href="/login" className="hidden px-3 py-2 text-[11.5px] font-medium uppercase tracking-[.14em] sm:block">Sign in</Link>
            <Link href="/signup" className="rounded-full bg-[#171512] px-5 py-2.5 text-[13px] font-medium text-white transition hover:-translate-y-0.5">Start free</Link>
            <button onClick={() => setMenu(!menu)} className="grid size-10 place-items-center rounded-full bg-white md:hidden" aria-label="Menu">{menu ? <X className="size-5" /> : <Menu className="size-5" />}</button>
          </div>
        </div>
        {menu && <div className="mx-5 mb-3 grid rounded-3xl bg-white p-3 shadow-xl md:hidden">{nav.map(([h, l]) => <a key={h} href={h} onClick={() => setMenu(false)} className="rounded-2xl px-4 py-3">{l}</a>)}</div>}
      </header>

      <HeroSlider />
      <Orbit />
      <Formats />
      <Showcase />
      <Statement />

      {/* ---------------- Pricing ---------------- */}
      <section id="pricing" className="scroll-mt-16 px-3 pb-24 pt-28 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-6 px-1 pb-8">
          <h2 className="text-[clamp(40px,5.4vw,84px)] font-medium leading-[.95] tracking-[-.045em]" style={{ fontFamily: DISPLAY }}>
            <BlurIn text="Three Plans." className="block" /><BlurIn text="One Studio." className="block" delay={180} />
          </h2>
          <p className="max-w-[260px] text-right text-[13px] leading-snug">Start free. Upgrade when you&apos;re ready. Cancel anytime.</p>
        </div>
        <div className="grid gap-2.5 lg:grid-cols-3">
          {PLANS.map((p) => (
            <div key={p.name} className={`flex flex-col rounded-[20px] p-7 sm:p-8 ${p.hot ? "bg-[#171512] text-white" : "bg-[#fbf9f5]"}`}>
              <div className="flex items-center justify-between"><Label>{p.name}</Label>{p.hot && <span className="rounded-full bg-white/10 px-3 py-1 text-[11px]">Most popular</span>}</div>
              <p className="mt-10 text-[clamp(44px,4.4vw,64px)] font-medium leading-none tracking-[-.05em]" style={{ fontFamily: DISPLAY }}><W w={p.price} /><span className="ml-1 text-[16px] opacity-60" style={{ fontFamily: SANS }}>{p.per}</span></p>
              <p className={`mt-2 text-[13.5px] ${p.hot ? "text-white/60" : "text-[#6b655c]"}`}>{p.desc}</p>
              <ul className="mt-8 space-y-2.5 text-[13.5px]">{p.items.map((it) => <li key={it} className="flex items-center gap-2.5"><Check className="size-3.5 opacity-70" strokeWidth={2.5} />{it}</li>)}</ul>
              <Link href="/signup" className={`group mt-10 flex items-center justify-between border-b pb-2.5 ${p.hot ? "border-white/40" : "border-black/30"}`}><Label>Get started</Label><ArrowRight className="size-4 transition group-hover:translate-x-1" /></Link>
            </div>
          ))}
        </div>
      </section>

      {/* ---------------- FAQ ---------------- */}
      <section id="faq" className="scroll-mt-16 px-3 pb-28 sm:px-6">
        <div className="mx-auto grid max-w-[1320px] gap-10 md:grid-cols-[1fr_1.6fr]">
          <h2 className="text-[clamp(36px,4.4vw,68px)] font-medium leading-[.95] tracking-[-.045em]" style={{ fontFamily: DISPLAY }}><BlurIn text="Questions," className="block" /><BlurIn text="Answered." className="block" delay={150} /></h2>
          <div className="border-t border-black/15">
            {FAQS.map((f, i) => (
              <div key={f.q} className="border-b border-black/15">
                <button onClick={() => setFaq(faq === i ? null : i)} className="flex w-full items-center justify-between gap-4 py-5 text-left text-[clamp(17px,1.5vw,21px)] font-medium tracking-[-.02em]" style={{ fontFamily: DISPLAY }}><span><W w={f.q.split(" ")[0]} /> {f.q.split(" ").slice(1).join(" ")}</span><Plus className={`size-5 shrink-0 transition duration-500 ${faq === i ? "rotate-45" : ""}`} strokeWidth={1.4} /></button>
                <div className="grid transition-[grid-template-rows] duration-500" style={{ gridTemplateRows: faq === i ? "1fr" : "0fr" }}><p className="overflow-hidden pr-10 text-[14.5px] leading-relaxed text-[#5e584f]"><span className="block pb-6">{f.a}</span></p></div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <EdFooter />
    </div>
  );
}
