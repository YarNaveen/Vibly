"use client";
import { useEffect } from "react";

export const FROM_KEY = "vibly-from";

/** Remembers which page (and scroll spot) a visitor was on when they opened the contact page, so its Back button can return there. */
export function NavMemory() {
  useEffect(() => {
    const on = (e: MouseEvent) => {
      const a = (e.target as Element | null)?.closest?.("a");
      if (!a || !a.href) return;
      let u: URL;
      try { u = new URL(a.href, location.href); } catch { return; }
      if (u.origin !== location.origin || !/\/contact\/?$/.test(u.pathname) || /\/contact\/?$/.test(location.pathname)) return;
      try { sessionStorage.setItem(FROM_KEY, JSON.stringify({ path: location.pathname + location.search + location.hash, y: Math.round(window.scrollY) })); } catch {}
    };
    document.addEventListener("click", on, true);
    // Coming back from the contact page: return to the same scroll spot.
    try {
      const raw = sessionStorage.getItem(FROM_KEY);
      const f = raw ? (JSON.parse(raw) as { path: string; y: number; back?: boolean }) : null;
      if (f?.back && f.path === location.pathname + location.search + location.hash) {
        sessionStorage.setItem(FROM_KEY, JSON.stringify({ ...f, back: false }));
        let n = 0;
        const t = setInterval(() => { window.scrollTo(0, f.y); if (++n > 12 || Math.abs(window.scrollY - f.y) < 4) clearInterval(t); }, 120);
      }
    } catch {}
    return () => document.removeEventListener("click", on, true);
  }, []);
  return null;
}
