"use client";
import { useEffect, useRef } from "react";

/** One full-bleed video slide: restarts from the first frame each time it comes in, with a slow push-in. */
/* `from` skips a clip's intro (e.g. black bars opening): it starts and loops from there. */
export function ClipSlide({ src, pos = "50% 50%", active, from = 0 }: { src: string; pos?: string; active: boolean; from?: number }) {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    if (active) { v.currentTime = from; v.play().catch(() => {}); }
    else v.pause();
  }, [active, from]);

  return (
    <div className="relative size-full overflow-hidden bg-black">
      <video ref={ref} src={from ? `${src}#t=${from}` : src} muted loop={!from} playsInline autoPlay preload="auto" className="absolute inset-0 size-full object-cover"
        onEnded={from ? (e) => { e.currentTarget.currentTime = from; e.currentTarget.play().catch(() => {}); } : undefined}
        style={{ objectPosition: pos, animation: active ? "lp-push 10s linear both" : undefined }} />
      <div className="pointer-events-none absolute inset-0" style={{ background: "radial-gradient(120% 90% at 50% 40%, transparent 55%, rgba(0,0,0,.35)), linear-gradient(0deg, rgba(0,0,0,.32), transparent 30%)" }} />
      <div className="pointer-events-none absolute inset-0 opacity-[.06] mix-blend-overlay" style={{ backgroundImage: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='120' height='120'%3E%3Cfilter id='n'%3E%3CfeTurbulence baseFrequency='.9' numOctaves='2'/%3E%3C/filter%3E%3Crect width='120' height='120' filter='url(%23n)'/%3E%3C/svg%3E\")" }} />
    </div>
  );
}
