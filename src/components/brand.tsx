import { useId } from "react";

/**
 * The Vibly mark: a bold "V" with a play button inside (video, made by Vibly) and a sparkle (made with AI),
 * on the orange → pink → violet brand gradient.
 */
export function VibMark({ size = 32, className = "" }: { size?: number; className?: string }) {
  const id = useId().replace(/:/g, "");
  return (
    <svg viewBox="0 0 64 64" width={size} height={size} className={className} aria-hidden>
      <defs>
        <linearGradient id={`g${id}`} x1="6" y1="4" x2="58" y2="60" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#FF8A3D" /><stop offset=".5" stopColor="#FF3D7F" /><stop offset="1" stopColor="#7C4DFF" />
        </linearGradient>
        <radialGradient id={`h${id}`} cx="20" cy="8" r="40" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#fff" stopOpacity=".35" /><stop offset="1" stopColor="#fff" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="64" height="64" rx="18" fill={`url(#g${id})`} />
      <rect width="64" height="64" rx="18" fill={`url(#h${id})`} />
      <path d="M14.5 18.5h11.2c1 0 1.9.6 2.3 1.5L32 29.2l4-9.2c.4-.9 1.3-1.5 2.3-1.5h11.2c1.8 0 3 1.9 2.2 3.5L35.4 49.3c-1.4 2.7-5.4 2.7-6.8 0L12.3 22c-.8-1.6.4-3.5 2.2-3.5z" fill="#fff" />
      <path d="M29.2 34.6v7.8c0 .8.9 1.3 1.6.8l5.6-3.9c.6-.4.6-1.2 0-1.6l-5.6-3.9c-.7-.5-1.6 0-1.6.8z" fill="#FF3D7F" />
      <path d="M51 6.5l1.5 4 4 1.5-4 1.5-1.5 4-1.5-4-4-1.5 4-1.5z" fill="#fff" />
    </svg>
  );
}

/** Mark + "vibly" wordmark. */
export function VibLogo({ size = 32, dark = true, className = "" }: { size?: number; dark?: boolean; className?: string }) {
  return (
    <span className={`inline-flex items-center font-semibold tracking-[-.035em] ${className}`} style={{ gap: size * 0.3, fontSize: size * 0.6, color: dark ? "#fff" : "#171512" }}>
      <VibMark size={size} className="shrink-0 drop-shadow-[0_6px_14px_rgba(255,61,127,.45)]" />
      vibly
    </span>
  );
}

/** The logo on light app screens. */
export function VibelyLogo({ size = 26, dark = false, className = "" }: { size?: number; dark?: boolean; className?: string }) {
  return <VibLogo size={size * 1.15} dark={dark} className={className} />;
}
