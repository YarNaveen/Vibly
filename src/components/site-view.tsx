import type { CSSProperties } from "react";
import type { SiteRenderData } from "@/lib/websites";

/**
 * Renders a business website. Pure (no hooks), so the same component powers the public page
 * (server-rendered at /site/<slug>) and the live preview in the editor.
 */
const THEMES = {
  classic: { bg: "#faf8f4", panel: "#ffffff", soft: "#f1ede5", text: "#1d1f1c", muted: "#6b6f69", line: "#e6e1d8", head: "var(--font-manrope), sans-serif" },
  bold: { bg: "#0f1110", panel: "#191c1a", soft: "#202421", text: "#f4f3ef", muted: "#a2a7a3", line: "#2c312d", head: "var(--font-manrope), sans-serif" },
  elegant: { bg: "#f6f1e7", panel: "#fffdf8", soft: "#efe6d6", text: "#2a2118", muted: "#7a6d5d", line: "#e4d9c6", head: "var(--font-playfair), Georgia, serif" },
} as const;

const digits = (s: string) => s.replace(/[^\d]/g, "");
const waLink = (n: string, name: string) => `https://wa.me/${digits(n).length === 10 ? "91" + digits(n) : digits(n)}?text=${encodeURIComponent(`Hi ${name}, I found you on your website.`)}`;

export function SiteView({ data, preview }: { data: SiteRenderData; preview?: boolean }) {
  const t = THEMES[data.theme as keyof typeof THEMES] || THEMES.classic;
  const { business: b, content: c } = data;
  const accent = data.theme === "bold" ? b.colors.accent || b.colors.primary : b.colors.primary;
  const where = b.address || b.location;
  const wa = b.whatsapp || "";
  const primaryHref = c.cta === "whatsapp" && wa ? waLink(wa, b.name) : b.phone ? `tel:${b.phone.replace(/\s/g, "")}` : wa ? waLink(wa, b.name) : "#contact";
  const primaryLabel = c.cta === "whatsapp" && wa ? "Chat on WhatsApp" : b.phone ? "Call now" : "Contact us";
  const hero = data.gallery[0];
  const link = preview ? { onClick: (e: { preventDefault: () => void }) => e.preventDefault() } : {};
  const head: CSSProperties = { fontFamily: t.head, letterSpacing: data.theme === "elegant" ? "-0.01em" : "-0.03em" };
  const section = "mx-auto max-w-[1100px] px-5 sm:px-8";
  const btn = "inline-flex h-12 items-center justify-center rounded-full px-6 text-[15px] font-semibold transition hover:opacity-90";

  return (
    <div style={{ background: t.bg, color: t.text, fontFamily: "var(--font-manrope), system-ui, sans-serif" }} className="min-h-full">
      {/* Nav */}
      <header className={`${section} flex items-center justify-between py-5`}>
        <a href="#top" {...link} className="flex items-center gap-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {data.logoUrl ? <img src={data.logoUrl} alt="" className="h-10 w-auto max-w-[120px] object-contain" /> : <span className="grid size-10 place-items-center rounded-full text-lg font-bold text-white" style={{ background: accent }}>{b.name[0]}</span>}
          <span className="text-[18px] font-semibold" style={head}>{b.name}</span>
        </a>
        <a href={primaryHref} {...link} className={`${btn} hidden h-10 text-white sm:inline-flex`} style={{ background: accent }}>{primaryLabel}</a>
      </header>

      {/* Hero */}
      <section id="top" className={`${section} grid items-center gap-8 pb-14 pt-6 md:grid-cols-[1.1fr_1fr] md:pt-12`}>
        <div>
          {where && <p className="mb-4 text-[13px] font-semibold uppercase tracking-[0.18em]" style={{ color: accent }}>{b.location || where}</p>}
          <h1 className="text-[42px] font-semibold leading-[1.04] sm:text-[58px]" style={head}>{c.headline}</h1>
          <p className="mt-5 max-w-[520px] text-[18px] leading-relaxed" style={{ color: t.muted }}>{c.subheadline}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a href={primaryHref} {...link} className={`${btn} text-white`} style={{ background: accent }}>{primaryLabel}</a>
            {c.services?.length > 0 && <a href="#services" {...link} className={btn} style={{ background: t.soft, color: t.text }}>See what we offer</a>}
          </div>
        </div>
        <div className="relative aspect-[4/3.4] overflow-hidden rounded-[28px]" style={{ background: `linear-gradient(135deg, ${b.colors.primary}, ${b.colors.secondary})` }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {hero ? <img src={hero} alt="" className="absolute inset-0 size-full object-cover" /> : <span className="absolute inset-0 grid place-items-center text-[120px] font-bold text-white/20" style={head}>{b.name[0]}</span>}
        </div>
      </section>

      {/* Highlights */}
      {c.highlights?.length > 0 && (
        <section className={`${section} grid gap-3 pb-16 sm:grid-cols-3`}>
          {c.highlights.slice(0, 3).map((h, i) => (
            <div key={i} className="rounded-3xl p-6" style={{ background: t.panel, border: `1px solid ${t.line}` }}>
              <span className="grid size-9 place-items-center rounded-full text-sm font-bold text-white" style={{ background: accent }}>{i + 1}</span>
              <p className="mt-4 text-[18px] font-semibold" style={head}>{h.title}</p>
              <p className="mt-1.5 text-[15px] leading-relaxed" style={{ color: t.muted }}>{h.text}</p>
            </div>
          ))}
        </section>
      )}

      {/* Services / menu */}
      {c.services?.length > 0 && (
        <section id="services" className="py-16" style={{ background: t.soft }}>
          <div className={section}>
            <h2 className="text-[34px] font-semibold sm:text-[42px]" style={head}>{b.industry === "restaurant" ? "Our menu" : "What we offer"}</h2>
            <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {c.services.map((s, i) => {
                const img = data.productImages[s.name.toLowerCase()];
                return (
                  <div key={i} className="overflow-hidden rounded-3xl" style={{ background: t.panel, border: `1px solid ${t.line}` }}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    {img && <img src={img} alt={s.name} className="aspect-[4/3] w-full object-cover" />}
                    <div className="p-5">
                      <div className="flex items-start justify-between gap-3">
                        <p className="text-[17px] font-semibold" style={head}>{s.name}</p>
                        {s.price && <span className="shrink-0 rounded-full px-3 py-1 text-[13px] font-semibold text-white" style={{ background: accent }}>{s.price}</span>}
                      </div>
                      {s.description && <p className="mt-1.5 text-[14px] leading-relaxed" style={{ color: t.muted }}>{s.description}</p>}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* Gallery */}
      {data.gallery.length > 1 && (
        <section className={`${section} py-16`}>
          <h2 className="text-[34px] font-semibold sm:text-[42px]" style={head}>Gallery</h2>
          <div className="mt-8 grid grid-cols-2 gap-3 md:grid-cols-4">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {data.gallery.slice(0, 8).map((g, i) => <img key={i} src={g} alt="" className={`w-full rounded-2xl object-cover ${i === 0 ? "col-span-2 row-span-2 aspect-square" : "aspect-square"}`} />)}
          </div>
        </section>
      )}

      {/* About */}
      {c.about && (
        <section className={`${section} grid gap-6 py-16 md:grid-cols-[1fr_1.4fr]`}>
          <h2 className="text-[34px] font-semibold sm:text-[42px]" style={head}>About {b.name}</h2>
          <p className="whitespace-pre-line text-[17px] leading-relaxed" style={{ color: t.muted }}>{c.about}</p>
        </section>
      )}

      {/* FAQ */}
      {c.faq?.length > 0 && (
        <section className={`${section} pb-16`}>
          <h2 className="mb-6 text-[30px] font-semibold" style={head}>Questions</h2>
          <div className="space-y-2">
            {c.faq.map((f, i) => (
              <details key={i} className="group rounded-2xl px-5 py-4" style={{ background: t.panel, border: `1px solid ${t.line}` }} open={i === 0}>
                <summary className="cursor-pointer list-none text-[16px] font-semibold">{f.q}</summary>
                <p className="mt-2 text-[15px] leading-relaxed" style={{ color: t.muted }}>{f.a}</p>
              </details>
            ))}
          </div>
        </section>
      )}

      {/* Contact */}
      <section id="contact" className="py-16" style={{ background: data.theme === "bold" ? t.panel : "#1d1f1c", color: "#f4f3ef" }}>
        <div className={`${section} grid gap-8 md:grid-cols-2`}>
          <div>
            <h2 className="text-[34px] font-semibold sm:text-[42px]" style={head}>Visit or contact us</h2>
            <div className="mt-6 space-y-3 text-[16px] text-white/80">
              {where && <p>📍 {where}</p>}
              {b.phone && <p>📞 <a href={`tel:${b.phone.replace(/\s/g, "")}`} {...link} className="underline-offset-4 hover:underline">{b.phone}</a></p>}
              {c.hours && <p>🕒 {c.hours}</p>}
            </div>
            <div className="mt-7 flex flex-wrap gap-3">
              {wa && <a href={waLink(wa, b.name)} {...link} className={`${btn} bg-[#25d366] text-white`}>WhatsApp us</a>}
              {b.phone && <a href={`tel:${b.phone.replace(/\s/g, "")}`} {...link} className={`${btn} bg-white text-[#1d1f1c]`}>Call</a>}
            </div>
          </div>
          {c.show_map && where && !preview && (
            <iframe title="Map" src={`https://www.google.com/maps?q=${encodeURIComponent(`${b.name}, ${where}`)}&output=embed`} className="h-[300px] w-full rounded-3xl border-0" loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
          )}
          {c.show_map && where && preview && <div className="grid h-[300px] place-items-center rounded-3xl bg-white/10 text-sm text-white/60">Google Map of {where}</div>}
        </div>
      </section>
      <footer className="py-6 text-center text-[12px]" style={{ color: t.muted }}>© {new Date().getFullYear()} {b.name} · Website by NFC Marketing Mitra</footer>
    </div>
  );
}
