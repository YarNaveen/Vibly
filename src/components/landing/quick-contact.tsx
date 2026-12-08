"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { Mail, MessageCircle, Phone, X } from "lucide-react";
import { CONTACT } from "@/lib/contact";

const WA = `https://wa.me/${CONTACT.whatsapp}?text=${encodeURIComponent("Hi Vibly! I'd like videos, posters or a website for my business.")}`;

/** Floating "talk to us" button: appears once the visitor scrolls past the hero, hides near the footer. */
export function QuickContact() {
  const [show, setShow] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const on = () => {
      const y = window.scrollY, h = document.documentElement.scrollHeight, vh = window.innerHeight;
      const v = y > vh * 0.9 && y + vh < h - 520;
      setShow(v);
      if (!v) setOpen(false);
    };
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);

  const items = [
    { href: WA, label: "WhatsApp us", sub: "Usually replies in minutes", icon: MessageCircle, bg: "#25D366", ext: true },
    { href: `tel:${CONTACT.tel}`, label: "Call us", sub: CONTACT.phone, icon: Phone, bg: "#171512", ext: false },
    { href: `mailto:${CONTACT.email}`, label: "Email us", sub: CONTACT.email, icon: Mail, bg: "#7C4DFF", ext: false },
  ];

  return (
    <div className="fixed bottom-5 right-5 z-[60] flex flex-col items-end gap-2.5 transition-all duration-500 sm:bottom-7 sm:right-7"
      style={{ opacity: show ? 1 : 0, transform: show ? "none" : "translateY(24px) scale(.9)", pointerEvents: show ? "auto" : "none" }}>
      {/* menu */}
      <div className="flex flex-col items-end gap-2" aria-hidden={!open}>
        {items.map((it, i) => (
          <a key={it.label} href={it.href} target={it.ext ? "_blank" : undefined} rel={it.ext ? "noreferrer" : undefined} tabIndex={open ? 0 : -1}
            className="group flex items-center gap-3 rounded-full bg-white py-1.5 pl-4 pr-1.5 text-[#171512] shadow-[0_14px_40px_-14px_rgba(0,0,0,.45)] ring-1 ring-black/5 transition-all duration-300 hover:-translate-x-1"
            style={{ opacity: open ? 1 : 0, transform: open ? "none" : "translateY(12px) scale(.95)", pointerEvents: open ? "auto" : "none", transitionDelay: open ? `${(items.length - 1 - i) * 50}ms` : "0ms" }}>
            <span className="text-right leading-tight"><span className="block text-[14px] font-semibold">{it.label}</span><span className="block text-[11.5px] text-black/50">{it.sub}</span></span>
            <span className="grid size-10 place-items-center rounded-full text-white" style={{ background: it.bg }}><it.icon className="size-[18px]" /></span>
          </a>
        ))}
        <Link href="/contact" tabIndex={open ? 0 : -1} className="rounded-full bg-[#171512] px-4 py-2 text-[12.5px] font-medium text-white shadow-lg transition-all duration-300"
          style={{ opacity: open ? 1 : 0, transform: open ? "none" : "translateY(12px)", pointerEvents: open ? "auto" : "none" }}>
          Or send us your brief →
        </Link>
      </div>

      {/* toggle */}
      <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-label={open ? "Close contact options" : "Talk to us"}
        className="group relative flex items-center gap-2.5 rounded-full p-2 text-[14px] sm:pr-5 font-semibold text-white shadow-[0_18px_40px_-12px_rgba(255,61,127,.6)] transition hover:-translate-y-0.5"
        style={{ background: "linear-gradient(120deg,#FF8A3D,#FF3D7F 55%,#7C4DFF)" }}>
        {!open && <span className="absolute inset-0 -z-10 animate-ping rounded-full bg-[#FF3D7F]/40 [animation-duration:2.4s]" />}
        <span className="grid size-9 place-items-center rounded-full bg-white/20">
          {open ? <X className="size-[18px]" /> : <MessageCircle className="size-[18px]" />}
        </span>
        <span className="hidden sm:inline">{open ? "Close" : "Talk to us"}</span>
      </button>
    </div>
  );
}
