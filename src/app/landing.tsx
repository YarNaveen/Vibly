"use client";
import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Plus } from "lucide-react";
import { FRAME, LogoNotch } from "@/components/landing/notch";
import { Sites } from "@/components/landing/sites";
import { BeforeAfter, Industries, Process, ReelsWall } from "@/components/landing/more";
import { HeroSlider, SITE_SLIDES, VIDEO_SLIDES } from "@/components/landing/slider";
import { Orbit } from "@/components/landing/orbit";
import { QuickContact } from "@/components/landing/quick-contact";
import { DemoWork } from "@/components/landing/demo-work";
import { BlurIn, DISPLAY, EdFooter, Formats, INK, PAPER, SANS, Showcase, Statement, W } from "@/components/landing/editorial";

const FAQS = [
  { q: "What do I need to get started?", a: "Just your business name and a few photos. Vibly asks you everything else in a short chat: what you sell, where you are and who your customers are." },
  { q: "Can Vibly build my website too?", a: "Yes. Along with videos and posters, Vibly builds a complete website for your business: your photos, services or menu, prices you confirm, a map, and WhatsApp and call buttons. Open any of the seven sample sites above to see one." },
  { q: "Will the AI make up prices or offers?", a: "No. Prices, discounts, phone numbers and dates come only from what you confirm. A quality check flags anything that doesn't match your business profile." },
  { q: "Are these real client projects?", a: "The work on this page is sample work for fictional businesses, made with Vibly to show what it can do. Photos are free stock from Pexels. The video clips are AI-generated, the posters in Demo work are sample designs, and the Nocturne product scenes were generated with AI." },
  { q: "Can I use Hindi, Telugu or other languages?", a: "Yes. Chat by typing or voice in English, Hindi, Telugu, Tamil and more, and choose the language for your posters, captions and voice-overs." },
  { q: "Can I edit what Vibly creates?", a: "Everything. Change text, colours and layout yourself, or ask for a revision in plain words." },
];

export default function Landing() {
  const [faq, setFaq] = useState<number | null>(0);

  return (
    <div className="min-h-screen overflow-x-clip" style={{ background: FRAME, color: INK, fontFamily: SANS }}>
      {/* ---------------- The hero's frame and logo tab, held around every section ---------------- */}
      <div aria-hidden className="pointer-events-none fixed inset-2.5 z-40 rounded-[26px] sm:inset-3" style={{ boxShadow: `0 0 0 40px ${FRAME}` }} />
      <div className="pointer-events-none fixed inset-x-2.5 top-2.5 z-50 sm:inset-x-3 sm:top-3">
        <LogoNotch className="pointer-events-auto left-1/2 -translate-x-1/2" />
      </div>

      {/* Hero 1 — videos, the main thing Vibly makes. Hero 2 — the websites we also build. */}
      <QuickContact />
      <HeroSlider slides={VIDEO_SLIDES} label="AI videos Vibly makes" tag={["01", "AI videos for every business"]} />
      <HeroSlider slides={SITE_SLIDES} id="websites" label="Websites Vibly builds" tag={["02", "And websites, too"]} lazy />

      {/* Everything below the hero lives on one paper card inside the same frame */}
      <div className="px-2.5 sm:px-3">
      <main className="overflow-clip rounded-[26px]" style={{ background: PAPER }}>
      <Orbit />
      <ReelsWall />
      <DemoWork />
      <Sites />
      <Formats />
      <Showcase />
      <Process />
      <BeforeAfter />
      <Industries />
      <Statement />

      {/* ---------------- FAQ ---------------- */}
      <section id="faq" className="scroll-mt-16 px-4 py-24 sm:px-8 sm:py-28">
        <div className="mx-auto grid max-w-[1320px] items-start gap-10 md:grid-cols-[1fr_1.6fr] md:gap-16">
          <div className="md:sticky md:top-28">
            <h2 className="text-[clamp(36px,4.4vw,68px)] font-medium leading-[.95] tracking-[-.045em]" style={{ fontFamily: DISPLAY }}><BlurIn text="Questions," className="block" /><BlurIn text="Answered." className="block" delay={150} /></h2>
            <p className="mt-5 max-w-[340px] text-[15px] leading-relaxed text-black/60">Everything you need to know about getting your videos, posters and website made with Vibly.</p>
            <div className="mt-7 flex flex-wrap gap-2.5">
              <Link href="/contact" className="inline-flex items-center gap-2 rounded-full bg-[#171512] px-5 py-3 text-[14px] font-medium text-white transition hover:-translate-y-0.5">Contact us <ArrowUpRight className="size-4" /></Link>
              <a href="#sites" className="inline-flex items-center rounded-full border border-black/20 px-5 py-3 text-[14px] font-medium transition hover:border-black">See websites</a>
            </div>
          </div>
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
      </main>
      </div>

      <EdFooter />
    </div>
  );
}
