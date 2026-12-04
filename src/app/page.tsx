import Link from "next/link";
import { Clapperboard, Palette, MessageSquareText, CalendarDays, Check, ArrowRight, Sparkles, ShieldCheck, Languages, MessageCircle } from "lucide-react";
import { Showcase } from "./showcase";

const SPECIALISTS = [
  { icon: Clapperboard, title: "AI Video Creator", text: "Promotional and product videos built from your real photos." },
  { icon: Palette, title: "AI Poster Designer", text: "Campaign, offer and festival posters in every social size." },
  { icon: MessageSquareText, title: "AI Business Consultant", text: "Understands your business and plans the right campaign." },
  { icon: CalendarDays, title: "AI Social Media Manager", text: "Plans, schedules and publishes approved posts." },
];
const STEPS = [
  "AI introduces itself", "Learns your business", "Collects campaign needs", "Proposes a strategy",
  "Generates the content", "You review & approve", "Download final files", "Schedule & publish",
];
const PLANS = [
  { name: "Starter Campaign", price: "₹499", per: "per campaign", items: ["2 promotional posters", "1 short video", "2 captions", "1 revision round"] },
  { name: "Business Growth", price: "₹1,499", per: "per month", items: ["8 posters", "2 short videos", "Captions & hashtags", "Monthly content calendar", "2 revision rounds"], popular: true },
  { name: "Marketing Pro", price: "₹3,999", per: "per month", items: ["12 posters", "4 videos", "Stories & captions", "Monthly strategy", "Priority revisions"] },
];

export default function Landing() {
  return (
    <div className="min-h-screen bg-[#07060b] text-white">
      <header className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">
        <div className="flex items-center gap-2">
          <div className="grid size-8 place-items-center rounded-xl bg-gradient-to-br from-pink-500 via-fuchsia-500 to-violet-600"><Sparkles className="size-4" /></div>
          <span className="font-display text-lg font-extrabold">MarketMitra</span>
        </div>
        <nav className="hidden gap-8 text-sm text-white/70 md:flex">
          <a href="#how">How it works</a><a href="#work">Showcase</a><a href="#pricing">Pricing</a>
        </nav>
        <div className="flex items-center gap-2">
          <Link href="/login" className="rounded-xl px-4 py-2 text-sm text-white/80 hover:text-white">Sign in</Link>
          <Link href="/signup" className="rounded-xl bg-pink-500 px-4 py-2 text-sm font-semibold hover:brightness-110">Get started</Link>
        </div>
      </header>

      <section className="relative mx-auto max-w-7xl px-6 pb-20 pt-16 text-center">
        <div className="pointer-events-none absolute inset-0 -z-0 bg-[radial-gradient(circle_at_50%_0%,#ec489933,transparent_55%)]" />
        <p className="relative mx-auto mb-6 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-1.5 text-xs text-white/80">
          <Sparkles className="size-3.5 text-pink-400" /> AI Marketing-as-a-Service for small businesses
        </p>
        <h1 className="relative mx-auto max-w-4xl font-display text-5xl font-extrabold leading-[1.05] tracking-tight md:text-7xl">
          Your business.<br /><span className="bg-gradient-to-r from-pink-400 via-fuchsia-400 to-amber-300 bg-clip-text text-transparent">Your AI marketing team.</span>
        </h1>
        <p className="relative mx-auto mt-6 max-w-2xl text-lg text-white/70">
          One platform, multiple AI marketing specialists. Tell us about your shop — we plan the campaign and deliver finished videos, posters, captions and a posting calendar.
        </p>
        <div className="relative mt-10 flex flex-wrap justify-center gap-3">
          <Link href="/signup" className="inline-flex items-center gap-2 rounded-2xl bg-pink-500 px-7 py-4 text-base font-semibold shadow-xl shadow-pink-500/30 hover:brightness-110">Start My AI Marketing <ArrowRight className="size-5" /></Link>
          <a href="#work" className="rounded-2xl border border-white/15 px-7 py-4 text-base font-medium text-white/90 hover:bg-white/5">See sample campaigns</a>
        </div>
        <div className="relative mx-auto mt-16 grid max-w-5xl gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {SPECIALISTS.map((s) => (
            <div key={s.title} className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 text-left">
              <s.icon className="size-6 text-pink-400" />
              <p className="mt-4 font-semibold">{s.title}</p>
              <p className="mt-1 text-sm text-white/60">{s.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="work" className="mx-auto max-w-7xl px-6 py-16">
        <h2 className="font-display text-3xl font-bold">Made for jewellers, restaurants, boutiques, salons & more</h2>
        <p className="mt-2 text-white/60">Industry playbooks make every campaign look right for your business — with your real products and exact offers.</p>
        <Showcase />
      </section>

      <section id="how" className="mx-auto max-w-7xl px-6 py-16">
        <h2 className="font-display text-3xl font-bold">How it works</h2>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((s, i) => (
            <div key={s} className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
              <span className="text-sm font-bold text-pink-400">Step {i + 1}</span>
              <p className="mt-2 font-semibold">{s}</p>
            </div>
          ))}
        </div>
        <div className="mt-10 grid gap-4 md:grid-cols-3">
          {[{ i: ShieldCheck, t: "Never invents your prices", d: "Offers, prices and contact details come only from what you confirm." }, { i: MessageCircle, t: "WhatsApp-first", d: "Send photos and voice notes to your assistant on WhatsApp." }, { i: Languages, t: "Your language", d: "English, Hindi, Telugu, Tamil and more — for chat and for your ads." }].map((f) => (
            <div key={f.t} className="flex gap-4 rounded-2xl border border-white/10 p-5"><f.i className="size-6 shrink-0 text-amber-300" /><div><p className="font-semibold">{f.t}</p><p className="mt-1 text-sm text-white/60">{f.d}</p></div></div>
          ))}
        </div>
      </section>

      <section id="pricing" className="mx-auto max-w-7xl px-6 py-16">
        <h2 className="font-display text-3xl font-bold">Simple, predictable packages</h2>
        <div className="mt-8 grid gap-5 md:grid-cols-3">
          {PLANS.map((p) => (
            <div key={p.name} className={`rounded-3xl border p-7 ${p.popular ? "border-pink-500 bg-pink-500/10" : "border-white/10 bg-white/[0.03]"}`}>
              {p.popular && <span className="rounded-full bg-pink-500 px-3 py-1 text-xs font-bold">Most popular</span>}
              <p className="mt-4 font-semibold">{p.name}</p>
              <p className="mt-2 font-display text-4xl font-extrabold">{p.price}<span className="ml-1 text-sm font-normal text-white/60">{p.per}</span></p>
              <ul className="mt-6 space-y-2 text-sm text-white/80">{p.items.map((i) => <li key={i} className="flex gap-2"><Check className="size-4 text-pink-400" />{i}</li>)}</ul>
              <Link href="/signup" className="mt-8 block rounded-xl bg-white py-3 text-center text-sm font-semibold text-black">Choose plan</Link>
            </div>
          ))}
        </div>
      </section>
      <footer className="border-t border-white/10 py-10 text-center text-sm text-white/50">© {new Date().getFullYear()} MarketMitra AI · AI-generated content is reviewed and approved by you before publishing.</footer>
    </div>
  );
}
