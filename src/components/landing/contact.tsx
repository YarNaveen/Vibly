"use client";
/** Contact page, in the same editorial style as the home page: WhatsApp, call or email, or a short brief sent to the inbox or WhatsApp. */
import { useState, useSyncExternalStore } from "react";
import { ArrowLeft, ArrowUpRight, Check, Copy } from "lucide-react";
import { useInView } from "@/components/work/kit";
import { CONTACT } from "@/lib/contact";
import { BASE_PATH } from "@/lib/base-path";
import { FROM_KEY } from "@/components/nav-memory";
import { WORK } from "@/content/work";
import { FRAME, LogoNotch } from "./notch";
import { B, Btn, Clip, COL, D, EASE, Footer, Heading, Label, Lines, Menu, OR, themeVars, vid } from "./studio-ui";

const NEEDS = ["Video ads", "Reels", "Posters", "Website", "Social posts", "Something else"];

type Way = { n: string; title: string; value: string; href: string; note: string; cta: string; copy?: string };
const WAYS: Way[] = [
  { n: "01", title: "WhatsApp", value: CONTACT.phone, href: `https://wa.me/${CONTACT.whatsapp}`, note: "Send a message or a few photos", cta: "Open WhatsApp" },
  { n: "02", title: "Call", value: CONTACT.phone, href: `tel:${CONTACT.tel}`, note: "Talk to the team directly", cta: "Call now" },
  { n: "03", title: "Email", value: CONTACT.email, href: `mailto:${CONTACT.email}`, note: "For briefs, files and partnerships", cta: "Write to us", copy: CONTACT.email },
];

function WayRow({ w, i }: { w: Way; i: number }) {
  const [ref, on] = useInView<HTMLDivElement>(0.3);
  const [copied, setCopied] = useState(false);
  const ext = w.href.startsWith("http");
  return (
    <div ref={ref} className="group border-t border-[var(--s-line)] transition-colors duration-500 hover:bg-[var(--s-card)]"
      style={{ opacity: on ? 1 : 0, transform: on ? "none" : "translateY(24px)", transition: `opacity .8s ${EASE} ${i * 110}ms, transform .9s ${EASE} ${i * 110}ms, background-color .5s` }}>
      <div className={`${COL} grid items-center gap-x-6 gap-y-3 py-6 md:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_auto] md:py-8`}>
        <a href={w.href} target={ext ? "_blank" : undefined} rel="noreferrer" className="flex items-baseline gap-4">
          <span className="text-[11px] text-[var(--s-mut)]">({w.n})</span>
          <span className="text-[clamp(40px,6vw,100px)] font-extrabold uppercase leading-[.9] tracking-[-.045em] transition-[color,transform] duration-500 group-hover:translate-x-3 group-hover:text-[#ff6608]" style={{ fontFamily: D, transitionTimingFunction: EASE }}>{w.title}</span>
        </a>
        <div className="pl-9 md:pl-0">
          <p className="break-all text-[clamp(16px,1.4vw,21px)] font-semibold tracking-[-.02em]" style={{ fontFamily: D }}>{w.value}</p>
          <p className="mt-1 text-[10.5px] font-semibold uppercase text-[var(--s-mut)]" style={{ fontFamily: D }}>{w.note}</p>
        </div>
        <div className="flex flex-wrap gap-2 pl-9 md:pl-0">
          <Btn href={w.href} ext={ext} dark>{w.cta}</Btn>
          {w.copy && (
            <button type="button" onClick={() => { navigator.clipboard?.writeText(w.copy!); setCopied(true); setTimeout(() => setCopied(false), 1600); }}
              className="inline-flex items-center gap-2 rounded-[3px] bg-white px-4 py-3 text-[11px] font-semibold uppercase tracking-[.06em] text-[#161616] shadow-[0_0_0_1px_rgba(0,0,0,.1)] transition hover:bg-[#161616] hover:text-white" style={{ fontFamily: D }}>
              {copied ? <><Check className="size-3.5" />Copied</> : <><Copy className="size-3.5" />Copy</>}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export function ContactPage() {
  const [dark, setDark] = useState(false);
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
  const input = "w-full border-b border-[var(--s-line2)] bg-transparent py-3 text-[17px] outline-none transition-colors placeholder:text-[var(--s-mut)] focus:border-[#ff6608]";
  const lab = "grid gap-1 text-[10.5px] font-semibold uppercase tracking-[.04em] text-[var(--s-mut)]";

  return (
    <div className="min-h-screen overflow-x-clip" style={{ background: FRAME, fontFamily: B }}>
      <div aria-hidden className="pointer-events-none fixed inset-2.5 z-40 rounded-[26px] sm:inset-3" style={{ boxShadow: `0 0 0 40px ${FRAME}` }} />
      <div className="pointer-events-none fixed inset-x-2.5 top-2.5 z-50 sm:inset-x-3 sm:top-3">
        <LogoNotch home={false} className="pointer-events-auto left-1/2 -translate-x-1/2" />
      </div>
      <BackButton />

      <div className="p-2.5 sm:p-3">
        <main className="relative overflow-clip rounded-[26px] transition-colors duration-700" style={{ ...themeVars(dark), background: "var(--s-bg)", color: "var(--s-fg)" }}>
          <Menu dark={dark} setDark={setDark} home={false} />
          <Lines />
          <div className="relative">
            <section className="pt-36 md:pt-44">
              <Heading as="h1" label="Contact" n="01" title="Let's talk" intro="Questions about video ads, posters or a website for your business? Message us on WhatsApp, call, or send a short brief below." />
              <div className="mt-14 border-b border-[var(--s-line)]">{WAYS.map((w, i) => <WayRow key={w.title} w={w} i={i} />)}</div>
            </section>

            {/* Brief form: emailed straight to the Vibly inbox, or sent on WhatsApp */}
            <section className="mt-28 md:mt-40">
              <Heading label="Send a brief" n="02" title="Your brief" intro="A few details and we reply with ideas and a sample. It comes straight to our inbox, or send it on WhatsApp." />
              <div className={`${COL} mt-12 grid gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)] lg:gap-16`}>
                <div className="flex flex-col">
                  <ol>
                    {["Tell us about your business", "We reply with ideas and a sample", "Your videos, posters or website go live"].map((t, k) => (
                      <li key={t} className="group flex items-center justify-between border-t border-[var(--s-line)] py-4 text-[11px] font-bold uppercase tracking-[.03em] transition-[padding] duration-500 hover:pl-2" style={{ fontFamily: D }}>
                        <span className="transition-colors group-hover:text-[#ff6608]">{t}</span><span className="font-medium text-[var(--s-mut)]">0{k + 1}</span>
                      </li>
                    ))}
                  </ol>
                  <div className="relative mt-8 hidden aspect-[4/5] overflow-hidden rounded-[4px] bg-[var(--s-card)] lg:block">
                    <Clip src={vid("demo/greenscreen-presenter")} />
                    <span className="absolute bottom-4 left-4 rounded-full bg-white/90 px-3 py-1.5 text-[10.5px] font-semibold uppercase text-[#161616] backdrop-blur" style={{ fontFamily: D }}>AI video · made with Vibly</span>
                  </div>
                </div>

                {status === "sent" ? (
                  <div className="flex flex-col items-start border-t border-[var(--s-line)] pt-10" style={{ animation: `lp-rise .7s ${EASE} both` }}>
                    <span className="grid size-14 place-items-center rounded-full text-white" style={{ background: OR }}><Check className="size-7" strokeWidth={3} /></span>
                    <p className="mt-6 text-[clamp(36px,4.6vw,72px)] font-extrabold uppercase leading-[.9] tracking-[-.045em]" style={{ fontFamily: D }}>Thanks, {f.name.split(" ")[0]}!</p>
                    <p className="mt-4 max-w-[420px] text-[15px] leading-relaxed text-[var(--s-mut)]">Your message has reached us. We&apos;ll get back to you at {f.reach} soon.</p>
                    <div className="mt-8"><Btn onClick={() => { setStatus("idle"); setF({ name: "", reach: "", business: "", city: "", message: "" }); }}>Send another message</Btn></div>
                  </div>
                ) : (
                  <form className="grid gap-7" onSubmit={(e) => { e.preventDefault(); send(); }}>
                    <div className="grid gap-7 sm:grid-cols-2">
                      <label className={lab}>Your name *<input required value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} placeholder="Priya Sharma" className={input} /></label>
                      <label className={lab}>Business name<input value={f.business} onChange={(e) => setF({ ...f, business: e.target.value })} placeholder="Priya's Boutique" className={input} /></label>
                    </div>
                    <div className="grid gap-7 sm:grid-cols-2">
                      <label className={lab}>Phone or email *<input required value={f.reach} onChange={(e) => setF({ ...f, reach: e.target.value })} placeholder="98765 43210" className={input} /></label>
                      <label className={lab}>City<input value={f.city} onChange={(e) => setF({ ...f, city: e.target.value })} placeholder="Hyderabad" className={input} /></label>
                    </div>
                    <fieldset>
                      <legend className="mb-3 text-[10.5px] font-semibold uppercase tracking-[.04em] text-[var(--s-mut)]">I&apos;m interested in</legend>
                      <div className="flex flex-wrap gap-2">
                        {NEEDS.map((n) => {
                          const on = need.includes(n);
                          return (
                            <button type="button" key={n} aria-pressed={on} onClick={() => setNeed(on ? need.filter((x) => x !== n) : [...need, n])}
                              className={`inline-flex items-center gap-1.5 rounded-[3px] px-3.5 py-2.5 text-[11px] font-semibold uppercase tracking-[.04em] transition duration-300 ${on ? "bg-[var(--s-fg)] text-[var(--s-bg)]" : "shadow-[inset_0_0_0_1px_var(--s-line2)] hover:shadow-[inset_0_0_0_1px_#ff6608] hover:text-[#ff6608]"}`} style={{ fontFamily: D }}>
                              {on && <Check className="size-3" strokeWidth={3} />}{n}
                            </button>
                          );
                        })}
                      </div>
                    </fieldset>
                    <label className={lab}>Message<textarea rows={3} value={f.message} onChange={(e) => setF({ ...f, message: e.target.value })} placeholder="What do you sell, and what would you like to make first?" className={`${input} resize-none`} /></label>
                    <div className="flex flex-wrap items-center gap-2.5">
                      <button type="submit" disabled={!ready || status === "sending"}
                        className="group/btn inline-flex items-center gap-4 rounded-[3px] bg-[var(--s-fg)] px-4 py-3 text-[11px] font-semibold uppercase tracking-[.06em] text-[var(--s-bg)] transition duration-300 hover:-translate-y-0.5 hover:bg-[#ff6608] hover:text-white disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:translate-y-0" style={{ fontFamily: D }}>
                        {status === "sending" ? <><span className="size-3.5 animate-spin rounded-full border-2 border-current border-t-transparent" />Sending…</> : <>Send message<ArrowUpRight className="size-3.5 transition-transform duration-500 group-hover/btn:rotate-45" /></>}
                      </button>
                      <a href={ready ? `https://wa.me/${CONTACT.whatsapp}?text=${encodeURIComponent(brief)}` : undefined} target="_blank" rel="noreferrer" aria-disabled={!ready}
                        className={`inline-flex items-center gap-4 rounded-[3px] px-4 py-3 text-[11px] font-semibold uppercase tracking-[.06em] text-white transition duration-300 ${ready ? "hover:-translate-y-0.5" : "pointer-events-none opacity-40"}`} style={{ fontFamily: D, background: "#16a34a" }}>
                        Send on WhatsApp<ArrowUpRight className="size-3.5" />
                      </a>
                    </div>
                    {!ready && <p className="-mt-3 text-[12.5px] text-[var(--s-mut)]">Add your name and a phone or email to send.</p>}
                    {status === "error" && (
                      <p className="border-l-2 border-[#dc2626] pl-4 text-[13.5px] text-[#dc2626]">
                        Sorry, the message couldn&apos;t be sent just now. Please try again, send it on WhatsApp, or email us at{" "}
                        <a className="underline" href={`mailto:${CONTACT.email}?subject=${encodeURIComponent(`Enquiry from ${f.business || f.name}`)}&body=${encodeURIComponent(brief)}`}>{CONTACT.email}</a>.
                      </p>
                    )}
                  </form>
                )}
              </div>
            </section>

            <section className="mt-28 border-t border-[var(--s-line)] md:mt-40">
              <div className={`${COL} flex flex-wrap items-end justify-between gap-6 py-14`}>
                <div><Label>Not sure yet?</Label><p className="mt-3 max-w-[520px] text-[clamp(22px,2.4vw,36px)] font-semibold leading-[1.1] tracking-[-.03em]" style={{ fontFamily: D }}>Look through the sample websites and AI videos first.</p></div>
                <div className="flex flex-wrap gap-2.5"><Btn href="/#work">Sample websites</Btn><Btn href="/#demo" dark>Demo work</Btn></div>
              </div>
            </section>
            <Footer home={false} />
          </div>
        </main>
      </div>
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
      className="group fixed left-7 top-7 z-50 flex items-center gap-2.5 rounded-[3px] bg-white py-1.5 pl-1.5 pr-3.5 text-[11px] font-semibold uppercase tracking-[.05em] text-[#161616] shadow-[0_10px_30px_-12px_rgba(0,0,0,.35),0_0_0_1px_rgba(0,0,0,.08)] transition hover:-translate-x-0.5 sm:left-10 sm:top-9" style={{ fontFamily: D }}>
      <span className="grid size-7 place-items-center rounded-[2px] bg-[#161616] text-white transition group-hover:bg-[#ff6608]"><ArrowLeft className="size-3.5" /></span>
      <span className="max-w-[46vw] truncate sm:max-w-none"><span className="sm:hidden">Back</span><span className="hidden sm:inline">{label}</span></span>
    </button>
  );
}
