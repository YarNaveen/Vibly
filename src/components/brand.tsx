/** Vibly wordmark: lowercase name with a glowing gradient dot. */
export function VibelyLogo({ className = "", dark = false, size = 26 }: { className?: string; dark?: boolean; size?: number }) {
  return (
    <span className={`inline-flex items-center gap-1.5 font-bold tracking-[-0.05em] ${className}`} style={{ fontFamily: "var(--font-jakarta)", fontSize: size, color: dark ? "#fff" : "#111" }}>
      <span className="relative grid place-items-center rounded-[30%] bg-[conic-gradient(from_200deg,#ff6b3d,#ff3d8b,#8b5cf6,#ff6b3d)] text-white shadow-[0_6px_18px_-6px_rgba(255,61,139,.7)]" style={{ width: size * 1.15, height: size * 1.15, fontSize: size * 0.72 }}>v</span>
      vibly
    </span>
  );
}
