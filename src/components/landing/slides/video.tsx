"use client";
import { useEffect, useRef, useState } from "react";
import { BASE_PATH } from "@/lib/base-path";

/* AI-generated saree clips (Pixabay, labelled "AI generated"), played one after another as a single reel. */
const CLIPS = [
  { src: "saree", pos: "50% 30%", tall: false },
  { src: "diwali", pos: "50% 40%", tall: true }, // 9:16: shown as a centred reel over a blurred copy
  { src: "india-woman", pos: "38% 50%", tall: false },
];
const FADE = 1.1; // seconds of crossfade between clips

/** Full-bleed reel of saree videos; the slider's frame supplies the logo, tabs and copy around it. */
export function VideoSlide({ active }: { active: boolean }) {
  const vids = useRef<(HTMLVideoElement | null)[]>([]);
  const [idx, setIdx] = useState(0);

  // Play the current clip from the start; let the previous one finish fading before it stops.
  useEffect(() => {
    const v = vids.current[idx];
    if (!v) return;
    if (!active) { vids.current.forEach((x) => x?.pause()); return; }
    v.currentTime = 0;
    v.play().catch(() => {});
    const id = setTimeout(() => vids.current.forEach((x, i) => { if (x && i !== idx) x.pause(); }), FADE * 1000 + 100);
    return () => clearTimeout(id);
  }, [idx, active]);

  const onTime = (i: number) => (e: React.SyntheticEvent<HTMLVideoElement>) => {
    const v = e.currentTarget;
    if (i === idx && v.duration && v.currentTime > v.duration - FADE) setIdx((i + 1) % CLIPS.length);
  };

  return (
    <div className="relative size-full overflow-hidden bg-black">
      {CLIPS.map((c, i) => {
        const src = `${BASE_PATH}/videos/ai/${c.src}.mp4`;
        const on = i === idx;
        return (
          <div key={c.src} className="absolute inset-0" style={{ opacity: on ? 1 : 0, transition: `opacity ${FADE}s ease` }}>
            {c.tall && <BlurFill src={src} play={on && active} />}
            <video ref={(el) => { vids.current[i] = el; }} src={src} muted playsInline preload={i === 0 ? "auto" : "metadata"}
              onTimeUpdate={onTime(i)} onEnded={() => { if (on) setIdx((i + 1) % CLIPS.length); }}
              className={c.tall ? "absolute left-1/2 top-1/2 h-[calc(100%-150px)] max-h-[92%] -translate-x-1/2 -translate-y-1/2 rounded-[22px] object-cover shadow-[0_30px_80px_-20px_rgba(0,0,0,.8)] max-md:h-full max-md:max-h-full max-md:w-full max-md:rounded-none" : "absolute inset-0 size-full object-cover"}
              style={{ objectPosition: c.pos, aspectRatio: c.tall ? "9 / 16" : undefined, transform: c.tall ? undefined : on ? "scale(1.06)" : "scale(1)", transition: "transform 9s linear" }} />
          </div>
        );
      })}
      <div className="pointer-events-none absolute inset-0" style={{ background: "radial-gradient(120% 90% at 50% 40%, transparent 55%, rgba(0,0,0,.35)), linear-gradient(0deg, rgba(0,0,0,.3), transparent 30%)" }} />
      <div className="pointer-events-none absolute inset-0 opacity-[.07] mix-blend-overlay" style={{ backgroundImage: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='120' height='120'%3E%3Cfilter id='n'%3E%3CfeTurbulence baseFrequency='.9' numOctaves='2'/%3E%3C/filter%3E%3Crect width='120' height='120' filter='url(%23n)'/%3E%3C/svg%3E\")" }} />
    </div>
  );
}

/** A blurred, darkened copy of a clip that fills the frame behind a portrait reel. */
function BlurFill({ src, play }: { src: string; play: boolean }) {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const v = ref.current; if (!v) return;
    if (play) { v.currentTime = 0; v.play().catch(() => {}); } else v.pause();
  }, [play]);
  return <video ref={ref} src={src} muted playsInline preload="metadata" aria-hidden className="absolute inset-0 size-full scale-125 object-cover opacity-70 blur-[40px] brightness-75" />;
}
