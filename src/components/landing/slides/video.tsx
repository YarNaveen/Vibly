"use client";
import { useEffect, useRef } from "react";
import { BASE_PATH } from "@/lib/base-path";

const SRC = `${BASE_PATH}/videos/hero-11289.mp4`;

/** Full-bleed looping video; the slider's frame supplies the logo, tabs and copy around it. */
export function VideoSlide({ active }: { active: boolean }) {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    if (active) v.play().catch(() => {});
    else v.pause();
  }, [active]);

  return (
    <div className="relative size-full overflow-hidden bg-black">
      <video ref={ref} src={SRC} muted loop playsInline autoPlay preload="auto" className="absolute inset-0 size-full scale-[1.02] object-cover" />
      <div className="pointer-events-none absolute inset-0" style={{ background: "radial-gradient(120% 90% at 50% 40%, transparent 55%, rgba(0,0,0,.35)), linear-gradient(0deg, rgba(0,0,0,.28), transparent 30%)" }} />
      <div className="pointer-events-none absolute inset-0 opacity-[.07] mix-blend-overlay" style={{ backgroundImage: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='120' height='120'%3E%3Cfilter id='n'%3E%3CfeTurbulence baseFrequency='.9' numOctaves='2'/%3E%3C/filter%3E%3Crect width='120' height='120' filter='url(%23n)'/%3E%3C/svg%3E\")" }} />
    </div>
  );
}
