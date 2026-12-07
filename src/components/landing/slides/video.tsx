"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowRight } from "lucide-react";
import { BASE_PATH } from "@/lib/base-path";

const CLIPS = ["ad-01", "ad-02", "ad-03", "ad-04", "ad-05", "ad-06", "ad-07"].map((n) => `${BASE_PATH}/videos/${n}.mp4`);
const LABELS = ["Fashion drop", "Burger launch", "Jewellery reel", "Skincare ad", "Saree campaign", "Festive story", "Café opening"];

/** Full-bleed muted reel that cycles through the sample ads, with the copy bottom-left. */
export function VideoSlide({ active }: { active: boolean }) {
  const [i, setI] = useState(0);
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    if (active) v.play().catch(() => {});
    else v.pause();
  }, [active, i]);

  return (
    <div className="relative size-full overflow-hidden bg-black text-white" style={{ fontFamily: "var(--l-sans)" }}>
      <video key={CLIPS[i]} ref={ref} src={CLIPS[i]} muted playsInline autoPlay preload="auto" onEnded={() => setI((n) => (n + 1) % CLIPS.length)}
        className="absolute inset-0 size-full object-cover" />
      <div className="pointer-events-none absolute inset-0" style={{ background: "linear-gradient(0deg, rgba(5,6,10,.85) 0%, rgba(5,6,10,.35) 45%, rgba(5,6,10,.15) 70%, rgba(5,6,10,.45) 100%)" }} />

      <div className="absolute bottom-[clamp(26px,7vh,72px)] left-[4.2vw] right-[4.2vw] max-w-[760px]">
        <p className="flex items-center gap-3 text-[12px] font-semibold uppercase tracking-[.28em] text-white/80"><span className="h-px w-7 bg-white/80" />AI video ads</p>
        <h2 className="mt-4 text-[clamp(40px,5.6vw,92px)] font-semibold leading-[.98] tracking-[-.035em]" style={{ textShadow: "0 2px 30px rgba(0,0,0,.25)" }}>
          Scroll-stopping reels,<br /><span className="font-normal italic" style={{ fontFamily: "var(--l-serif)" }}>made in minutes.</span>
        </h2>
        <p className="mt-5 max-w-[520px] text-[15px] leading-relaxed text-white/75">Tell Vibly what you sell. It writes the script, picks the shots, cuts to the beat and exports every format — Reels, Shorts and Stories — ready to post.</p>
        <div className="mt-7 flex flex-wrap items-center gap-3">
          <Link href="/app" className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-[14px] font-medium text-black transition hover:bg-white/85">Make my video <ArrowRight className="size-4" /></Link>
          <a href="#reels" className="rounded-full border border-white/30 px-6 py-3 text-[14px] font-medium transition hover:bg-white/10">See more reels</a>
        </div>
      </div>

      <div className="absolute right-[4.2vw] top-6 hidden items-center gap-1.5 sm:flex">
        {CLIPS.map((c, n) => (
          <button key={c} onClick={() => setI(n)} aria-label={`Play ${LABELS[n]}`} className={`h-1 rounded-full transition-all ${n === i ? "w-8 bg-white" : "w-3 bg-white/40 hover:bg-white/70"}`} />
        ))}
      </div>
      <div className="absolute bottom-[clamp(26px,7vh,72px)] right-[4.2vw] hidden rounded-full border border-white/20 bg-black/30 px-4 py-2 text-[12px] text-white/80 backdrop-blur md:block">
        <span className="mr-2 inline-block size-1.5 animate-pulse rounded-full bg-red-500 align-middle" />Made with Vibly · {LABELS[i]}
      </div>
    </div>
  );
}
