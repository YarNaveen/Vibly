"use client";
/** Contact page: email, call or WhatsApp the Vibly team, or fill a short brief that opens in WhatsApp or email. */
import { useState, useSyncExternalStore, type ComponentType } from "react";
import { ArrowLeft, ArrowUpRight, Check, Copy, Mail, MessageCircle, Phone } from "lucide-react";
import { useInView } from "@/components/work/kit";
import { CONTACT } from "@/lib/contact";
import { BASE_PATH } from "@/lib/base-path";
import { FROM_KEY } from "@/components/nav-memory";
import { WORK } from "@/content/work";
import { FRAME, LogoNotch } from "./notch";
import { BlurIn, EdFooter, INK, Label, PAPER, SANS } from "./editorial";

const EASE = "cubic-bezier(.2,.75,.2,1)";
const NEEDS = ["Video ads", "Website", "Posters", "Social posts", "Something else"];

type Way = { icon: ComponentType<{ className?: string }>; title: string; value: string; href: string; note: string; tint: string; copy?: string };
const WAYS: Way[] = [
  { icon: MessageCircle, title: "WhatsApp", value: CONTACT.phone, href: `https://wa.me/${CONTACT.whatsapp}`, note: "Send us a message or a few photos", tint: "#22c55e" },
  { icon: Phone, title: "Call us", value: CONTACT.phone, href: `tel:${CONTACT.tel}`, note: "Talk to the team directly", tint: "#f97316" },
  { icon: Mail, title: "Email", value: CONTACT.email, href: `mailto:${CONTACT.email}`, note: "For briefs, files and partnerships", tint: "#8b5cf6", copy: CONTACT.email },
];

function WayCard({ w, i }: { w: Way; i: number }) {
  const [ref, on] = useInView<HTMLDivElement>(0.2);
  const [copied, setCopied] = useState(false);
  const Icon = w.icon;
  return (
    <div ref={ref} className="group relative overflow-hidden rounded-[24px] bg-white p-6 ring-1 ring-black/[.06] transition duration-500 hover:-translate-y-1 hover:shadow-[0_30px_60px_-30px_rgba(0,0,0,.35)]"
      style={{ opacity: on ? 1 : 0, transform: on ? undefined : "translateY(30px)", transition: `opacity .8s ${EASE} ${i * 110}ms, transform .9s ${EASE} ${i * 110}ms, box-shadow .5s` }}>
      <span className="pointer-events-none absolute -right-10 -top-10 size-40 rounded-full opacity-20 blur-2xl transition duration-700 group-hover:scale-150 group-hover:opacity-35" style={{ background: w.tint }} />
      <span className="relative grid size-12 place-items-center rounded-[14px] text-white" style={{ background: w.tint }}><Icon className="size-5" /></span>
      <p className="relative mt-6 text-[13px] text-black/50">{w.note}</p>
      <p className="relative mt-1 text-[22px] font-medium tracking-[-.03em]">{w.title}</p>
      <p className="relative mt-1 break-all text-[15px] text-black/70">{w.value}</p>
      <div className="relative mt-6 flex items-center gap-2">
        <a href={w.href} target={w.href.startsWith("http") ? "_blank" : undefined} rel="noreferrer" className="inline-flex items-center gap-1.5 rounded-full bg-[#171512] px-4 py-2.5 text-[13.5px] font-medium text-white transition hover:gap-2.5">
          {w.title === "Email" ? "Write to us" : w.title === "Call us" ? "Call now" : "Open WhatsApp"} <ArrowUpRight className="size-4" />
        </a>
        {w.copy && (
          <button onClick={() => { navigator.clipboard?.writeText(w.copy!); setCopied(true); setTimeout(() => setCopied(false), 1600); }} className="inline-flex items-center gap-1.5 rounded-full px-4 py-2.5 text-[13.5px] ring-1 ring-black/15 transition hover:bg-black/5">
            {copied ? <><Check className="size-4" />Copied</> : <><Copy className="size-4" />Copy</>}
          </button>
        )}
      </div>
    </div>
  );
}

export function ContactPage() {
  const [need, setNeed] = useState<string[]>(["Video ads"]);
  const [f, setF] = useState({ name: "", reach: "", business: "", city: "", message: "" });
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const brief = [
    `Hi Vibly, I'm ${f.name || "(your name)"}${f.business ? ` from ${f.business}` : ""}${f.city ? `, ${f.city}` : ""}.`,
    `I'm interested in: ${need.join(", ") || "not sure yet"}.`,
    f.reach && `You can reach me at: ${f.reach}`,
    f.message,
  ].filter(Boolean).join("\n");
  const ready = f.name.trim().length > 1 && f.reach.trim().length > 4;

  // Emails the brief straight to the Vibly inbox through FormSubmit (formsubmit.co), so it works without the visitor's mail app.
  const send = async () => {
    if (!ready || status === "sending") return;
    setStatus("sending");
    try {
      const res = await fetch(`https://formsubmit.co/ajax/${CONTACT.email}`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          _subject: `New Vibly enquiry from ${f.name}${f.business ? ` (${f.business})` : ""}`,
          _template: "table",
          _captcha: "false",
          ...(f.reach.includes("@") ? { _replyto: f.reach } : {}),
          Name: f.name, "Phone or email": f.reach, Business: f.business || "-", City: f.city || "-",
          "Interested in": need.join(", ") || "Not sure yet", Message: f.message || "-",
        }),
      });
      const data = await res.json().catch(() => ({}));
      setStatus(res.ok && String(data.success) === "true" ? "sent" : "error");
    } catch {
      setStatus("error");
    }
  };
  const input = "w-full rounded-[14px] bg-white px-4 py-3.5 text-[15px] outline-none ring-1 ring-black/10 transition placeholder:text-black/35 focus:ring-2 focus:ring-black/70";

  return (
    <div className="min-h-screen overflow-x-clip" style={{ background: FRAME, color: INK, fontFamily: SANS }}>
      <div aria-hidden className="pointer-events-none fixed inset-2.5 z-40 rounded-[26px] sm:inset-3" style={{ boxShadow: `0 0 0 40px ${FRAME}` }} />
      <div className="pointer-events-none fixed inset-x-2.5 top-2.5 z-50 sm:inset-x-3 sm:top-3">
        <LogoNotch home={false} className="pointer-events-auto left-1/2 -translate-x-1/2" />
      </div>

      <BackButton />

      <div className="px-2.5 pt-2.5 sm:px-3 sm:pt-3">
        <main className="relative overflow-clip rounded-[26px]" style={{ background: PAPER }}>
          {/* soft moving colour behind the heading */}
          <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-[620px] overflow-hidden">
            <span className="absolute -left-20 top-10 size-[420px] rounded-full bg-[#f97316]/25 blur-3xl" style={{ animation: "ct-drift 14s ease-in-out infinite alternate" }} />
            <span className="absolute right-0 top-0 size-[460px] rounded-full bg-[#ec4899]/20 blur-3xl" style={{ animation: "ct-drift 18s ease-in-out -6s infinite alternate-reverse" }} />
            <span className="absolute left-1/3 top-48 size-[380px] rounded-full bg-[#8b5cf6]/20 blur-3xl" style={{ animation: "ct-drift 16s ease-in-out -3s infinite alternate" }} />
          </div>
          <style>{`@keyframes ct-drift { from { transform: translate(0,0) scale(1); } to { transform: translate(60px,40px) scale(1.15); } }`}</style>

          <section className="relative px-4 pb-16 pt-32 sm:px-8 sm:pt-40">
            <div className="mx-auto max-w-[1320px]">
              <Label className="text-black/50">Contact</Label>
              <h1 className="mt-4 max-w-[900px] text-[clamp(44px,7vw,110px)] font-medium leading-[.9] tracking-[-.055em]">
                <BlurIn text="Let's make your" className="block" /><BlurIn text="business stand out." className="block bg-[linear-gradient(90deg,#f97316,#ec4899_50%,#8b5cf6)] bg-clip-text pb-[.08em] text-transparent" delay={160} />
              </h1>
              <p className="mt-6 max-w-[520px] text-[16px] leading-relaxed text-black/60">Questions about video ads, posters or a website for your business? Message us on WhatsApp, call, or send a short brief below.</p>

              <div className="mt-14 grid gap-4 md:grid-cols-3">
                {WAYS.map((w, i) => <WayCard key={w.title} w={w} i={i} />)}
              </div>
            </div>
          </section>

          {/* Brief form: emailed straight to the Vibly inbox, or sent on WhatsApp */}
          <section className="px-4 pb-24 sm:px-8 sm:pb-28">
            <div className="mx-auto grid max-w-[1320px] gap-10 rounded-[28px] bg-[#ebe5da] p-6 sm:p-10 lg:grid-cols-[.8fr_1.2fr] lg:gap-16 lg:p-14">
              <div>
                <Label className="text-black/50">Send a brief</Label>
                <h2 className="mt-4 text-[clamp(32px,3.6vw,54px)] font-medium leading-[.95] tracking-[-.045em]">Tell us what you need.</h2>
                <p className="mt-4 max-w-[380px] text-[15px] leading-relaxed text-black/60">Fill in a few details and send. Your message comes straight to our inbox, or send it on WhatsApp if you prefer.</p>
                <ol className="mt-8 space-y-4 text-[14.5px]">
                  {["Tell us about your business", "We reply with ideas and a sample", "Your videos, posters or website go live"].map((t, k) => (
                    <li key={t} className="flex items-center gap-3"><span className="grid size-8 shrink-0 place-items-center rounded-full bg-[#171512] text-[13px] font-medium text-white">{k + 1}</span>{t}</li>
                  ))}
                </ol>
              </div>

              {status === "sent" ? (
                <div className="grid place-items-center rounded-[22px] bg-white p-10 text-center" style={{ animation: `lp-rise .7s ${EASE} both` }}>
                  <span className="grid size-16 place-items-center rounded-full bg-[#16a34a] text-white"><Check className="size-8" strokeWidth={3} /></span>
                  <p className="mt-6 text-[28px] font-medium tracking-[-.04em]">Thanks, {f.name.split(" ")[0]}!</p>
                  <p className="mt-2 max-w-[360px] text-[15px] text-black/60">Your message has reached us. We&apos;ll get back to you at {f.reach} soon.</p>
                  <button onClick={() => { setStatus("idle"); setF({ name: "", reach: "", business: "", city: "", message: "" }); }} className="mt-6 rounded-full px-5 py-2.5 text-[14px] ring-1 ring-black/15 transition hover:bg-black/5">Send another message</button>
                </div>
              ) : (
              <form className="grid gap-3.5" onSubmit={(e) => { e.preventDefault(); send(); }}>
                <div className="grid gap-3.5 sm:grid-cols-2">
                  <label className="grid gap-1.5 text-[13px] text-black/60">Your name<input required value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} placeholder="Priya Sharma" className={input} /></label>
                  <label className="grid gap-1.5 text-[13px] text-black/60">Business name<input value={f.business} onChange={(e) => setF({ ...f, business: e.target.value })} placeholder="Priya's Boutique" className={input} /></label>
                </div>
                <div className="grid gap-3.5 sm:grid-cols-2">
                  <label className="grid gap-1.5 text-[13px] text-black/60">Phone or email<input required value={f.reach} onChange={(e) => setF({ ...f, reach: e.target.value })} placeholder="98765 43210" className={input} /></label>
                  <label className="grid gap-1.5 text-[13px] text-black/60">City<input value={f.city} onChange={(e) => setF({ ...f, city: e.target.value })} placeholder="Hyderabad" className={input} /></label>
                </div>
                <fieldset className="grid gap-2">
                  <legend className="mb-1.5 text-[13px] text-black/60">I&apos;m interested in</legend>
                  <div className="flex flex-wrap gap-2">
                    {NEEDS.map((n) => {
                      const on = need.includes(n);
                      return <button type="button" key={n} aria-pressed={on} onClick={() => setNeed(on ? need.filter((x) => x !== n) : [...need, n])} className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-[13.5px] transition ${on ? "bg-[#171512] text-white" : "bg-white text-black/70 ring-1 ring-black/10 hover:ring-black/30"}`}>{on && <Check className="size-3.5" strokeWidth={3} />}{n}</button>;
                    })}
                  </div>
                </fieldset>
                <label className="grid gap-1.5 text-[13px] text-black/60">Message<textarea rows={4} value={f.message} onChange={(e) => setF({ ...f, message: e.target.value })} placeholder="What do you sell, and what would you like to make first?" className={`${input} resize-none`} /></label>
                <div className="mt-2 flex flex-wrap items-center gap-3">
                  <button type="submit" disabled={!ready || status === "sending"} className="inline-flex items-center gap-2 rounded-full bg-[#171512] px-6 py-3.5 text-[14.5px] font-medium text-white transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:translate-y-0">
                    {status === "sending" ? <><span className="size-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />Sending…</> : <><Mail className="size-4" />Send message</>}
                  </button>
                  <a href={ready ? `https://wa.me/${CONTACT.whatsapp}?text=${encodeURIComponent(brief)}` : undefined} target="_blank" rel="noreferrer" aria-disabled={!ready}
                    className={`inline-flex items-center gap-2 rounded-full bg-[#16a34a] px-6 py-3.5 text-[14.5px] font-medium text-white transition ${ready ? "hover:-translate-y-0.5 hover:bg-[#15803d]" : "pointer-events-none opacity-40"}`}><MessageCircle className="size-4" />Send on WhatsApp</a>
                  {!ready && <span className="text-[12.5px] text-black/45">Add your name and a phone or email to send.</span>}
                </div>
                {status === "error" && (
                  <p className="rounded-[14px] bg-[#fee2e2] px-4 py-3 text-[13.5px] text-[#991b1b]">
                    Sorry, the message couldn&apos;t be sent just now. Please try again, send it on WhatsApp, or email us at{" "}
                    <a className="underline" href={`mailto:${CONTACT.email}?subject=${encodeURIComponent(`Enquiry from ${f.business || f.name}`)}&body=${encodeURIComponent(brief)}`}>{CONTACT.email}</a>.
                  </p>
                )}
              </form>
              )}
            </div>
          </section>
        </main>
      </div>
      <div className="px-2.5 pb-2.5 sm:px-3 sm:pb-3"><EdFooter home={false} /></div>
    </div>
  );
}

const noop = () => () => {};
/** Top-left Back: returns to the page the visitor came from (home section or a sample site), else home. */
function BackButton() {
  const raw = useSyncExternalStore(noop, () => { try { return sessionStorage.getItem(FROM_KEY); } catch { return null; } }, () => null);
  let from: { path: string; y: number } | null = null;
  try { from = raw ? JSON.parse(raw) : null; } catch {}
  const slug = from?.path.match(/\/work\/([^/?#]+)/)?.[1];
  const site = slug ? WORK.find((w) => w.slug === slug)?.name : undefined;
  const label = site ? `Back to ${site}` : "Back to home";
  const go = () => {
    if (from) {
      try { sessionStorage.setItem(FROM_KEY, JSON.stringify({ ...from, back: true })); } catch {}
      if (window.history.length > 1) { window.history.back(); return; }
      window.location.href = from.path;
      return;
    }
    window.location.href = `${BASE_PATH}/`;
  };
  return (
    <button type="button" onClick={go} aria-label={label}
      className="group fixed left-7 top-7 z-50 flex items-center gap-2 rounded-full bg-white/85 py-1.5 pl-1.5 pr-4 text-[13.5px] font-medium text-[#171512] shadow-[0_10px_30px_-12px_rgba(0,0,0,.35)] ring-1 ring-black/10 backdrop-blur transition hover:-translate-x-0.5 hover:bg-white sm:left-10 sm:top-9">
      <span className="grid size-8 place-items-center rounded-full bg-[#171512] text-white transition group-hover:-translate-x-0.5"><ArrowLeft className="size-4" /></span>
      <span className="max-w-[46vw] truncate sm:max-w-none"><span className="sm:hidden">Back</span><span className="hidden sm:inline">{label}</span></span>
    </button>
  );
}
