"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  Search, MessageSquareText, Image as ImageIcon, Clapperboard, Mic, Palette, Megaphone, CalendarDays, Wand2, LayoutGrid, ChevronRight, Plus,
  ArrowUpRight, X, Smartphone, MessageCircle, Globe, Lightbulb, Sparkles,
} from "lucide-react";
import { useMe } from "@/components/shell";
import { useApi, timeAgo, type AssetView } from "@/lib/client";
import { AssetThumb } from "@/components/assets";
import { StatusBadge, Card } from "@/components/ui";

const TILES = [
  { href: "/assistant", label: "Assistant", icon: MessageSquareText, bg: "bg-violet-100 text-violet-600 dark:bg-violet-500/15" },
  { href: "/create/image", label: "Image", icon: ImageIcon, bg: "bg-indigo-100 text-indigo-600 dark:bg-indigo-500/15" },
  { href: "/create/video", label: "Video", icon: Clapperboard, bg: "bg-emerald-100 text-emerald-600 dark:bg-emerald-500/15" },
  { href: "/create/voiceover", label: "Audio", icon: Mic, bg: "bg-teal-100 text-teal-600 dark:bg-teal-500/15" },
  { href: "/create/poster", label: "Poster", icon: Palette, bg: "bg-rose-100 text-rose-600 dark:bg-rose-500/15" },
  { href: "/campaigns?new=1", label: "Campaign", icon: Megaphone, bg: "bg-green-100 text-green-600 dark:bg-green-500/15", tag: "New" },
  { href: "/calendar", label: "Calendar", icon: CalendarDays, bg: "bg-orange-100 text-orange-600 dark:bg-orange-500/15" },
  { href: "/brand", label: "Brand", icon: Wand2, bg: "bg-zinc-200 text-zinc-700 dark:bg-white/10 dark:text-white" },
  { href: "/tools", label: "All tools", icon: LayoutGrid, bg: "" },
];

type Campaign = { id: string; title: string; status: string; created_at: string; asset_count: number };

export default function HomePage() {
  const { me } = useMe();
  const router = useRouter();
  const [q, setQ] = useState("");
  const [showChannels, setShowChannels] = useState(true);
  const campaigns = useApi<{ campaigns: Campaign[] }>("/api/campaigns");
  const assets = useApi<{ assets: AssetView[] }>("/api/assets?kind=poster,video,image,clip");
  const analytics = useApi<{ recommendations: string[] }>("/api/analytics");
  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!q.trim()) return;
    router.push(`/assistant?q=${encodeURIComponent(q.trim())}`);
  };

  return (
    <div className="mx-auto max-w-6xl">
      <h1 className="mt-6 text-center font-display text-3xl font-bold tracking-tight md:text-4xl">{greeting}{me.business.name ? `, ${me.business.name}` : ""}! Start creating</h1>
      <form onSubmit={submit} className="mx-auto mt-7 flex max-w-3xl items-center gap-3 rounded-2xl border border-line bg-panel px-5 py-4 shadow-sm focus-within:border-brand">
        <Search className="size-5 text-muted" />
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Ask your AI marketing assistant — e.g. “Create a Diwali offer video for my shop”" className="flex-1 bg-transparent text-[15px] outline-none placeholder:text-muted" />
        <kbd className="hidden rounded-md border border-line px-1.5 py-0.5 text-[11px] text-muted sm:block">Enter</kbd>
      </form>

      <div className="mt-8 flex flex-wrap justify-center gap-x-6 gap-y-5">
        {TILES.map((t) => (
          <Link key={t.href} href={t.href} className="group flex w-[84px] flex-col items-center gap-2">
            <span className={`grid size-14 place-items-center rounded-2xl transition group-hover:-translate-y-0.5 group-hover:shadow-md ${t.bg || "text-ink"}`}><t.icon className="size-6" /></span>
            <span className="flex items-center gap-1 text-sm font-medium">{t.label}{t.tag && <span className="rounded-md bg-pink-100 px-1.5 text-[10px] font-semibold text-pink-600 dark:bg-pink-500/15">{t.tag}</span>}</span>
          </Link>
        ))}
      </div>

      {showChannels && (
        <Card className="mt-8 flex flex-wrap items-center justify-between gap-4 px-5 py-3">
          <span className="text-sm font-medium">Talk to your AI marketing team everywhere</span>
          <div className="flex flex-wrap items-center gap-5 text-sm">
            <Link href="/assistant" className="flex items-center gap-2"><Globe className="size-4" /> Website chat <ArrowUpRight className="size-3.5" /></Link>
            <Link href="/brand#whatsapp" className="flex items-center gap-2"><MessageCircle className="size-4 text-emerald-500" /> WhatsApp <span className="rounded bg-pink-100 px-1 text-[10px] text-pink-600 dark:bg-pink-500/15">New</span></Link>
            <Link href="/assistant?voice=1" className="flex items-center gap-2"><Mic className="size-4" /> Voice <ArrowUpRight className="size-3.5" /></Link>
            <Link href="/social" className="flex items-center gap-2"><Smartphone className="size-4" /> Social accounts <ArrowUpRight className="size-3.5" /></Link>
            <button onClick={() => setShowChannels(false)} className="text-muted"><X className="size-4" /></button>
          </div>
        </Card>
      )}

      <div className="mt-5 grid gap-5 lg:grid-cols-[300px_1fr]">
        <Card className="p-5">
          <div className="mb-3 flex items-center justify-between">
            <Link href="/campaigns" className="flex items-center gap-1 text-sm font-semibold">Campaigns <ChevronRight className="size-4" /></Link>
            <Link href="/campaigns?new=1" className="grid size-7 place-items-center rounded-lg bg-panel-2 text-muted hover:text-ink"><Plus className="size-4" /></Link>
          </div>
          {campaigns.data?.campaigns.length ? (
            <ul className="space-y-1">
              {campaigns.data.campaigns.slice(0, 7).map((c) => (
                <li key={c.id}>
                  <Link href={`/campaigns/${c.id}`} className="flex items-center justify-between gap-2 rounded-xl px-2 py-2 text-sm hover:bg-panel-2">
                    <span className="flex min-w-0 items-center gap-2"><span className="size-3 shrink-0 rounded bg-amber-400" /><span className="truncate">{c.title}</span></span>
                    <StatusBadge status={c.status} />
                  </Link>
                </li>
              ))}
            </ul>
          ) : <p className="py-6 text-center text-sm text-muted">No campaigns yet.</p>}
        </Card>

        <Card className="relative overflow-hidden p-6">
          {!me.business.onboarding_complete ? (
            <div className="flex h-full flex-col items-center justify-center py-8 text-center">
              <div className="animate-floaty mb-4 grid size-16 place-items-center rounded-2xl bg-gradient-to-br from-pink-500 to-violet-600 text-white shadow-lg"><Sparkles className="size-7" /></div>
              <p className="font-display text-xl font-semibold">Let your AI assistant get to know your business</p>
              <p className="mt-1 max-w-md text-sm text-muted">A two-minute chat builds your permanent business memory, so every future campaign already knows your brand, products and contact details.</p>
              <Link href="/assistant" className="mt-5 rounded-xl bg-brand px-5 py-2.5 text-sm font-semibold text-white">Start My AI Marketing</Link>
            </div>
          ) : (
            <div>
              <div className="mb-3 flex items-center justify-between">
                <p className="text-sm font-semibold">Recent creations</p>
                <Link href="/library" className="text-xs text-muted hover:text-ink">View library</Link>
              </div>
              {assets.data?.assets.length ? (
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
                  {assets.data.assets.slice(0, 8).map((a) => (
                    <Link key={a.id} href={a.campaign_id ? `/campaigns/${a.campaign_id}` : "/library"} className="group relative aspect-[4/5] overflow-hidden rounded-xl bg-panel-2">
                      <AssetThumb asset={a} className="transition group-hover:scale-105" />
                      <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 px-2 pb-1.5 pt-6 text-[11px] text-white">{a.title} · {timeAgo(a.created_at)}</span>
                    </Link>
                  ))}
                </div>
              ) : (
                <div className="flex flex-col items-center py-10 text-center">
                  <svg width="220" height="110" viewBox="0 0 220 110" className="text-line"><rect x="10" y="20" width="70" height="40" rx="6" fill="none" stroke="currentColor" strokeWidth="2" /><rect x="130" y="40" width="80" height="55" rx="6" fill="none" stroke="currentColor" strokeWidth="2" /><path d="M80 40 C105 40 105 67 130 67" fill="none" stroke="currentColor" strokeWidth="2" /></svg>
                  <p className="mt-3 font-medium">Create your first poster or video</p>
                  <p className="text-sm text-muted">Everything you create appears here.</p>
                </div>
              )}
            </div>
          )}
        </Card>
      </div>

      {analytics.data?.recommendations?.length ? (
        <Card className="mt-5 p-5">
          <p className="mb-3 flex items-center gap-2 text-sm font-semibold"><Lightbulb className="size-4 text-amber-500" /> Your AI marketing team recommends</p>
          <ul className="grid gap-2 md:grid-cols-2">
            {analytics.data.recommendations.map((r) => <li key={r} className="rounded-xl bg-panel-2 px-3 py-2.5 text-sm">{r}</li>)}
          </ul>
        </Card>
      ) : null}
    </div>
  );
}
