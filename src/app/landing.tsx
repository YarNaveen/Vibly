"use client";
import { FRAME, LogoNotch } from "@/components/landing/notch";
import { HeroSlider, SITE_SLIDES, VIDEO_SLIDES } from "@/components/landing/slider";
import { QuickContact } from "@/components/landing/quick-contact";
import { Studio } from "@/components/landing/studio";
import { INK, SANS } from "@/components/landing/editorial";

export default function Landing() {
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

      {/* Everything below the heroes: one studio-style card inside the same frame */}
      <div className="px-2.5 pb-2.5 sm:px-3 sm:pb-3">
        <Studio />
      </div>
    </div>
  );
}
