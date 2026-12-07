"use client";
import { useEffect, useState } from "react";
import { Plus } from "lucide-react";
import { LogoNotch } from "@/components/landing/notch";
import { BeforeAfter, Languages, Process, ReelsWall } from "@/components/landing/more";
import { HeroSlider } from "@/components/landing/slider";
import { Orbit } from "@/components/landing/orbit";
import { BlurIn, DISPLAY, EdFooter, Formats, INK, PAPER, SANS, Showcase, Statement, W } from "@/components/landing/editorial";

const FAQS = [
  { q: "What do I need to get started?", a: "Just your business name and a few photos. Vibly asks you everything else in a short chat: what you sell, where you are and who your customers are." },
  { q: "Will the AI make up prices or offers?", a: "No. Prices, discounts, phone numbers and dates come only from what you confirm. A quality check flags anything that doesn't match your business profile." },
  { q: "Are these real client projects?", a: "The work on this page is sample work for fictional businesses, made with Vibly to show what it can do. Photos and video footage are free stock from Pexels." },
  { q: "Can I use Hindi, Telugu or other languages?", a: "Yes. Chat by typing or voice in English, Hindi, Telugu, Tamil and more, and choose the language for your posters, captions and voice-overs." },
  { q: "Can I edit what Vibly creates?", a: "Everything. Change text, colours and layout yourself, or ask for a revision in plain words." },
];

export default function Landing() {
  const [faq, setFaq] = useState<number | null>(0);
  const [scrolled, setScrolled] = useState(false);

  // The hero has its own logo tab, so the page's copy of it drops in once the hero is scrolled past.
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > window.innerHeight * 0.85);
    const id = requestAnimationFrame(onScroll); // pages opened at an anchor start scrolled
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => { cancelAnimationFrame(id); window.removeEventListener("scroll", onScroll); };
  }, []);

  return (
    <div className="min-h-screen overflow-x-clip" style={{ background: PAPER, color: INK, fontFamily: SANS }}>
      {/* ---------------- The hero's logo tab, pinned to the top of every section ---------------- */}
      <div className={`fixed inset-x-0 top-0 z-50 h-0 transition-transform duration-500 ${scrolled ? "translate-y-0" : "-translate-y-[80px]"}`} style={{ transitionTimingFunction: "cubic-bezier(.77,0,.18,1)" }}>
        <LogoNotch className="left-1/2 -translate-x-1/2" />
      </div>

      <HeroSlider />
      <Orbit />
      <Formats />
      <Showcase />
      <Process />
      <BeforeAfter />
      <ReelsWall />
      <Languages />
      <Statement />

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
