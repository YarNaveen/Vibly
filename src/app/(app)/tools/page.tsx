"use client";
import Link from "next/link";
import { ArrowUpRight, Sparkles, MessageSquareText, Palette, Clapperboard, Image as ImageIcon, Mic, Megaphone, CalendarDays, Wand2, Share2, BarChart3, Compass, Library, MessageCircle, ShieldCheck, Globe, CreditCard } from "lucide-react";
import { AgentHero } from "@/components/agent";

const GROUPS = [
  { id: "tools-create", title: "Create", hint: "Make posters, videos, images and voice-overs", items: [
    { href: "/assistant", icon: MessageSquareText, name: "AI Marketing Assistant", desc: "Chat to plan full campaigns", tone: "from-[#5b8def] to-[#7ea8f8]" },
    { href: "/studio", icon: Sparkles, name: "AI Studio", desc: "Seedance, Veo, Kling, Nano Banana & more", tone: "from-[#8e6fee] to-[#b79cff]" },
    { href: "/create/poster", icon: Palette, name: "Poster Designer", desc: "Posters in every social size", tone: "from-[#f0718f] to-[#ffa3b7]" },
    { href: "/create/video", icon: Clapperboard, name: "Video Generator", desc: "Script → storyboard → ad", tone: "from-[#ff8a5c] to-[#ffc078]" },
    { href: "/create/image", icon: ImageIcon, name: "Image Generator", desc: "Backgrounds & lifestyle scenes", tone: "from-[#36b3c9] to-[#7fdcec]" },
    { href: "/create/voiceover", icon: Mic, name: "Voiceover", desc: "Natural AI narration", tone: "from-[#2fae86] to-[#7fe0b8]" },
  ] },
  { id: "tools-manage", title: "Manage", hint: "Plan, publish and measure", items: [
    { href: "/campaigns", icon: Megaphone, name: "Campaigns", desc: "Briefs, deliverables, approvals", tone: "from-[#5b8def] to-[#7ea8f8]" },
    { href: "/calendar", icon: CalendarDays, name: "Content Calendar", desc: "AI monthly plan & scheduling", tone: "from-[#8e6fee] to-[#b79cff]" },
    { href: "/social", icon: Share2, name: "Social Accounts", desc: "Instagram & Facebook publishing", tone: "from-[#f0718f] to-[#ffa3b7]" },
    { href: "/analytics", icon: BarChart3, name: "Analytics", desc: "Output, approvals & recommendations", tone: "from-[#36b3c9] to-[#7fdcec]" },
    { href: "/billing", icon: CreditCard, name: "Plans & Billing", desc: "Subscription and credits", tone: "from-[#ff8a5c] to-[#ffc078]" },
  ] },
  { id: "tools-brand", title: "Brand & assets", hint: "Everything about your business, in one place", items: [
    { href: "/brand", icon: Wand2, name: "Brand Studio", desc: "Business memory, logo, colours", tone: "from-[#5b8def] to-[#7ea8f8]" },
    { href: "/website", icon: Globe, name: "Website Builder", desc: "One-page site, written by AI", tone: "from-[#8e6fee] to-[#b79cff]" },
    { href: "/library", icon: Library, name: "Library", desc: "All your media", tone: "from-[#36b3c9] to-[#7fdcec]" },
    { href: "/explore", icon: Compass, name: "Explore", desc: "Templates & inspiration", tone: "from-[#f0718f] to-[#ffa3b7]" },
    { href: "/brand#whatsapp", icon: MessageCircle, name: "WhatsApp Assistant", desc: "Talk to your AI on WhatsApp", tone: "from-[#2fae86] to-[#7fe0b8]" },
    { href: "/create/poster", icon: ShieldCheck, name: "Quality Control", desc: "Checks offers, prices & contacts", tone: "from-[#ff8a5c] to-[#ffc078]" },
  ] },
];

export default function ToolsPage() {
  return (
    <div className="mx-auto max-w-[1300px]">
      <AgentHero tour="tools-hero" title="All tools" subtitle="Everything NFC Marketing Mitra can do for your business"
        tips={["Not sure where to start? Open the AI Marketing Assistant and tell me about your offer.", "Every tool has a guided tour. Click me inside any tool.", "Brand Studio is the most important first step: your logo and colours appear on everything."]} />
      {GROUPS.map((g) => (
        <section key={g.title} data-tour={g.id} className="mb-7">
          <p className="mb-3"><span className="text-[17px]">{g.title}</span> <span className="text-[13px] text-muted">· {g.hint}</span></p>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {g.items.map((i) => (
              <Link key={i.name} href={i.href} className="glass group flex items-center gap-4 rounded-[24px] p-4 transition duration-300 hover:-translate-y-1 hover:shadow-[0_22px_45px_-24px_rgba(56,72,130,.6)]">
                <span className={`grid size-12 shrink-0 place-items-center rounded-2xl bg-gradient-to-br ${i.tone} text-white shadow-[0_10px_20px_-10px_rgba(56,72,130,.6)]`}><i.icon className="size-5" /></span>
                <span className="min-w-0 flex-1"><span className="block text-[15px]">{i.name}</span><span className="block truncate text-[12.5px] text-muted">{i.desc}</span></span>
                <ArrowUpRight className="size-4 text-muted transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[#4c74d9]" />
              </Link>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
