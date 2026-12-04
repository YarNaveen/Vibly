import Link from "next/link";
import { MessageSquareText, Palette, Clapperboard, Image as ImageIcon, Mic, Megaphone, CalendarDays, Wand2, Share2, BarChart3, Compass, Library, MessageCircle, ShieldCheck } from "lucide-react";

const GROUPS = [
  { title: "Create", items: [
    { href: "/assistant", icon: MessageSquareText, name: "AI Marketing Assistant", desc: "Chat to plan full campaigns" },
    { href: "/create/poster", icon: Palette, name: "Poster Designer", desc: "Posters in every social size" },
    { href: "/create/video", icon: Clapperboard, name: "Video Generator", desc: "Script → storyboard → ad" },
    { href: "/create/image", icon: ImageIcon, name: "Image Generator", desc: "Backgrounds & lifestyle scenes" },
    { href: "/create/voiceover", icon: Mic, name: "Voiceover Generator", desc: "AI narration" },
  ] },
  { title: "Manage", items: [
    { href: "/campaigns", icon: Megaphone, name: "Campaigns", desc: "Briefs, deliverables, approvals" },
    { href: "/calendar", icon: CalendarDays, name: "Content Calendar", desc: "AI monthly plan & scheduling" },
    { href: "/social", icon: Share2, name: "Social Accounts", desc: "Instagram & Facebook publishing" },
    { href: "/analytics", icon: BarChart3, name: "Analytics", desc: "Output, approvals & recommendations" },
  ] },
  { title: "Brand & assets", items: [
    { href: "/brand", icon: Wand2, name: "Brand Studio", desc: "Business memory, logo, colours" },
    { href: "/library", icon: Library, name: "Library", desc: "All your media" },
    { href: "/explore", icon: Compass, name: "Explore", desc: "Templates & inspiration" },
    { href: "/brand#whatsapp", icon: MessageCircle, name: "WhatsApp Assistant", desc: "Talk to your AI on WhatsApp" },
    { href: "/create/poster", icon: ShieldCheck, name: "Quality Control", desc: "Checks offers, prices & contacts" },
  ] },
];

export default function ToolsPage() {
  return (
    <div className="mx-auto max-w-6xl">
      <h1 className="mb-6 font-display text-2xl font-bold">All tools</h1>
      {GROUPS.map((g) => (
        <section key={g.title} className="mb-8">
          <h2 className="mb-3 text-sm font-semibold text-muted">{g.title}</h2>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {g.items.map((i) => (
              <Link key={i.name} href={i.href} className="flex items-center gap-4 rounded-2xl border border-line bg-panel p-4 transition hover:-translate-y-0.5 hover:shadow-md">
                <span className="grid size-12 place-items-center rounded-2xl bg-panel-2"><i.icon className="size-5" /></span>
                <span><span className="block font-medium">{i.name}</span><span className="text-sm text-muted">{i.desc}</span></span>
              </Link>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
