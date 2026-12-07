"use client";
import { useMemo } from "react";
import { Play } from "lucide-react";
import { PosterCanvas, SAMPLE_DATA, type FormatId, type PosterData } from "@/components/poster/engine";
import { demoArtSvg } from "@/lib/providers/demo-art";

export const svgUrl = (prompt: string, aspect: string) => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(demoArtSvg(prompt, aspect))}`;

/** Sample campaigns rendered live by the poster engine (no stock images needed). */
export const SAMPLES: { template: string; format: FormatId; industry: string; data: Partial<PosterData>; prompt: string }[] = [
  { template: "luxe", format: "4:5", industry: "jewellery", prompt: "luxury gold jewellery", data: {} },
  { template: "splash", format: "1:1", industry: "restaurant", prompt: "restaurant food biryani", data: { headline: "Weekend Biryani Feast", subheadline: "Slow-cooked dum biryani, family packs", offer: "Buy 2 Get 1", cta: "Order Now", businessName: "Spice Route Kitchen", contact: "Madhapur · Free delivery 5 km", colors: { primary: "#D9480F", secondary: "#2B0F05", accent: "#FFD43B" }, headingFont: "Poppins", badge: "" } },
  { template: "estate", format: "4:5", industry: "real_estate", prompt: "real estate apartment", data: { headline: "3 BHK Lake-View Homes", subheadline: "Clubhouse · Pool · 2 min to metro", offer: "Site visit this weekend", cta: "Book a Visit", businessName: "Skyline Homes", contact: "Kokapet, Hyderabad · RERA P0240000", colors: { primary: "#1C7ED6", secondary: "#0B1A2B", accent: "#FAB005" }, headingFont: "Montserrat", badge: "New Launch" } },
  { template: "bold", format: "9:16", industry: "fashion", prompt: "fashion boutique", data: { headline: "End of Season Sale", subheadline: "Sarees · Lehengas · Kurtis", offer: "Up to 40% OFF", cta: "Shop Now", businessName: "Vastra Boutique", contact: "Jubilee Hills", colors: { primary: "#C2255C", secondary: "#141021", accent: "#FFD43B" }, headingFont: "Bebas Neue", badge: "3 days only" } },
  { template: "festive", format: "1:1", industry: "jewellery", prompt: "diwali festival", data: { headline: "Happy Diwali", subheadline: "Light up the season with gold", offer: "Free gold coin on ₹50,000+", cta: "Visit us", badge: "Festival offer", colors: { primary: "#7B2CBF", secondary: "#1B0630", accent: "#FFC300" }, headingFont: "Cormorant Garamond" } },
  { template: "minimal", format: "4:5", industry: "salon", prompt: "salon beauty spa", data: { headline: "Bridal Glow Package", subheadline: "Makeup, hair & spa for your big day", offer: "Pre-bridal sessions included", cta: "Book now", businessName: "Bloom Studio", contact: "Banjara Hills · 98480 00000", colors: { primary: "#D6336C", secondary: "#3B0A24", accent: "#F783AC" }, headingFont: "Playfair Display", badge: "Wedding season" } },
  { template: "story", format: "9:16", industry: "gym", prompt: "gym fitness workout", data: { headline: "Summer Shred Challenge", subheadline: "8 weeks · personal coaching", offer: "Join at ₹1,999/month", cta: "DM to join", businessName: "Iron Temple Gym", contact: "Gachibowli", colors: { primary: "#E03131", secondary: "#050505", accent: "#FF922B" }, headingFont: "Bebas Neue", badge: "" } },
  { template: "split", format: "16:9", industry: "fashion", prompt: "fashion new arrivals", data: { headline: "New Festive Arrivals", subheadline: "Handloom silks and designer blouses", offer: "Flat 20% on first purchase", cta: "Visit store", businessName: "Vastra Boutique", contact: "Jubilee Hills · Open 10am–9pm", colors: { primary: "#AE3EC9", secondary: "#1A1033", accent: "#FFD43B" }, headingFont: "Playfair Display", badge: "Collection 2026" } },
];

export function Showcase() {
  const items = useMemo(() => SAMPLES.map((s) => ({ ...s, full: SAMPLE_DATA({ ...s.data, backgroundUrl: svgUrl(s.prompt, s.format) }) })), []);
  return (
    <div className="masonry mt-8">
      {items.map((s, i) => (
        <div key={i} className="overflow-hidden rounded-2xl">
          <PosterCanvas template={s.template} format={s.format} data={s.full} />
        </div>
      ))}
    </div>
  );
}

/** A sample poster tile (used on the sign-in pages). */
export function Poster({ i, format, video, label, template }: { i: number; format?: FormatId; video?: boolean; label?: string; template?: string }) {
  const s = SAMPLES[i % SAMPLES.length];
  const f = format || s.format;
  const data = useMemo(() => SAMPLE_DATA({ ...s.data, backgroundUrl: svgUrl(s.prompt + i + (template || ""), f) }), [s, f, i, template]);
  return (
    <div className="group relative overflow-hidden rounded-2xl bg-[var(--l-soft)]">
      <div className="pointer-events-none transition duration-700 group-hover:scale-[1.04]"><PosterCanvas template={template || s.template} format={f} data={data} /></div>
      {video && <span className="absolute left-1/2 top-1/2 grid size-12 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-[#232825]/90 text-white shadow-xl transition group-hover:scale-110"><Play className="ml-0.5 size-5 fill-white" /></span>}
      {label && <span className="absolute bottom-3 left-3 rounded-full bg-black/45 px-2.5 py-1 text-xs font-medium text-white backdrop-blur">{label}</span>}
    </div>
  );
}
