"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowRight, AudioLines, Bot, CalendarDays, Coins, CreditCard, Lightbulb, Mic, PlayCircle, Plus, Sparkles, Store } from "lucide-react";
import { useMe } from "@/components/shell";
import { useApi, type AssetView } from "@/lib/client";
import { BigStat, GlassRow, GradientCard, InfoTile, PaperCard } from "@/components/glass";
import { Card } from "@/components/ui";
import { useAgent } from "@/components/agent";
import { useEngines } from "@/components/engine-picker";

type Campaign = { id: string; title: string; status: string; created_at: string; asset_count: number; approved_count: number };
type Analytics = { stats: { campaigns: number; posters: number; videos: number; approved: number; scheduled: number; published: number }; daily: { day: string; type: string; c: number }[]; recommendations: string[] };


export default function HomePage() {
  const { me } = useMe();
  const agent = useAgent();
  const [now] = useState(() => Date.now());
  const campaigns = useApi<{ campaigns: Campaign[] }>("/api/campaigns");
  const assets = useApi<{ assets: AssetView[] }>("/api/assets?kind=poster,video,image,clip");
  const analytics = useApi<Analytics>("/api/analytics");

  const list = campaigns.data?.campaigns || [];
  const by = (...s: string[]) => list.filter((c) => s.includes(c.status)).length;
  const total = Math.max(1, list.length);
  const delivered = by("delivered"), approved = by("approved"), review = by("review"), drafts = by("draft", "confirmed", "in_production");
  const all = assets.data?.assets || [];
  const latest = all[0];
  const waiting = all.filter((a) => ["review", "draft"].includes(a.status) && ["poster", "video"].includes(a.kind)).length;
  const s = analytics.data?.stats;

  const days = Array.from({ length: 7 }).map((_, i) => {
    const d = new Date(now - (6 - i) * 864e5);
    const key = d.toISOString().slice(0, 10);
    const c = (analytics.data?.daily || []).filter((x) => x.day === key && x.type !== "campaign.created").reduce((t, x) => t + x.c, 0);
    return { label: d.toLocaleDateString("en", { weekday: "short" }).slice(0, 2), c };
  });
  const maxDay = Math.max(1, ...days.map((d) => d.c));
  const hour = new Date(now).getHours();
  const hi = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";

  return (
    <div className="mx-auto grid h-full min-h-[520px] max-w-[1500px] gap-5 xl:grid-cols-[minmax(540px,620px)_minmax(0,1fr)]">
      {/* ---------------- Left ---------------- */}
      <div className="flex min-h-0 flex-col">
        <div className="mb-3 flex items-end justify-between gap-4">
          <div className="min-w-0">
            <p className="text-[13px] text-muted">{hi}{me.user.name ? `, ${me.user.name.split(" ")[0]}` : ""} 👋</p>
            <h1 className="font-light-display truncate text-[32px] leading-tight">{me.business.name || "Your business"}</h1>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <Link href="/billing" className="flex h-10 items-center gap-1.5 rounded-2xl border border-white bg-white px-3.5 text-[13px] shadow-sm dark:border-white/10 dark:bg-white/5" title="Credits"><Coins className="size-4 text-amber-500" />{me.user.credits} credits</Link>
            <button onClick={agent.startTour} className="flex h-10 items-center gap-1.5 rounded-2xl border border-white bg-white px-3.5 text-[13px] shadow-sm hover:bg-[#f6f8fe] dark:border-white/10 dark:bg-white/5"><PlayCircle className="size-4 text-[#5b8def]" />Tour</button>
            <Link href="/campaigns?new=1" className="btn-blue flex h-10 items-center gap-1.5 rounded-2xl px-4 text-[13.5px]"><Plus className="size-4" /> New campaign</Link>
          </div>
        </div>

        <div className="grid min-h-0 flex-1 grid-cols-2 grid-rows-[minmax(0,1fr)_auto] gap-4">
          <GradientCard tone="ocean" title="Campaigns" href="/campaigns" tour="home-campaigns" className="min-h-0 overflow-hidden !p-4">
            <BigStat className="relative mt-1" value={list.length} label="campaigns" />
            <div className="relative mt-2.5 space-y-1.5">
              <GlassRow n={delivered} label="Delivered" sub="Live and shared" pct={(delivered / total) * 100} color="#5b8def" />
              <GlassRow n={approved} label="Approved" sub="Ready to publish" pct={(approved / total) * 100} color="#7ee0a8" />
              <GlassRow n={review} label="In review" sub="Need your approval" pct={(review / total) * 100} color="#f7c15a" />
              <GlassRow n={drafts} label="In production" sub="Your AI team is working" pct={(drafts / total) * 100} color="#ffffff" />
            </div>
          </GradientCard>

          <div className="flex min-h-0 flex-col gap-4">
            <Card data-tour="home-latest" className="relative min-h-0 flex-1 p-4">
              <Link href="/library" className="absolute right-4 top-4 rounded-full bg-[#151a26] px-3.5 py-1.5 text-[12px] text-white shadow-lg dark:bg-white dark:text-[#151a26]">Library</Link>
              <p className="text-[11.5px] text-muted">Latest creation</p>
              <div className="mt-1 flex items-center gap-3 pr-20">
                <span className="grid size-12 shrink-0 place-items-center overflow-hidden rounded-xl bg-[#eef2fd] dark:bg-white/10">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  {latest && latest.mime.startsWith("image/") ? <img src={latest.url} alt="" className="size-full object-cover" /> : <Sparkles className="size-5 text-[#5b8def]" />}
                </span>
                <div className="min-w-0">
                  <p className="truncate text-[15px]">{latest?.title || "Nothing yet"}</p>
                  <span className="mt-0.5 inline-block rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300">{latest ? `${latest.status} · ${latest.kind}` : "Create your first poster"}</span>
                </div>
              </div>
              <p className="mt-3 text-[11px] text-muted">Creations in the last 7 days</p>
              <div className="mt-1.5 flex items-end justify-between gap-1.5">
                {days.map((d, i) => (
                  <div key={i} className="flex flex-1 flex-col items-center gap-1">
                    <span className={i === 6 ? "w-full rounded-md bg-[#5b8def]" : "w-full rounded-md bg-[#e3e7f2] dark:bg-white/10"} style={{ height: 8 + (d.c / maxDay) * 26 }} title={`${d.c} created`} />
                    <span className={i === 6 ? "text-[10px] font-medium" : "text-[10px] text-muted"}>{d.label}</span>
                  </div>
                ))}
              </div>
            </Card>

            <GradientCard tone="violet" title="Waiting for approval" href="/library" tour="home-approval" className="!p-4">
              <div className="relative mt-1 flex items-end justify-between gap-3">
                <BigStat value={waiting} label="creations" />
                <span className="g-row rounded-full px-3 py-1 text-[11px]">{waiting ? "Approval pending" : "All approved"}</span>
              </div>
              <p className="relative mt-2 text-[12px] leading-snug text-white/85">{waiting ? "Check them before they are published." : "New posters and videos will appear here."}</p>
            </GradientCard>
          </div>

          <div data-tour="home-quick" className="col-span-2 grid grid-cols-3 gap-4">
            {([
              ["indigo", "Posters", s?.posters ?? 0, "in library", "/create/poster", "Create"],
              ["rose", "Videos", s?.videos ?? 0, "to share", "/create/video", "Create"],
              ["sky", "Scheduled", s?.scheduled ?? 0, "posts", "/calendar", "Manage"],
            ] as const).map(([tone, title, n, label, href, cta]) => (
              <GradientCard key={title} tone={tone} title={title} className="!p-4">
                <div className="mt-2 flex items-end justify-between gap-2">
                  <BigStat value={n} label={label} className="[&>span:first-child]:text-[38px]" />
                  <Link href={href} className="g-btn inline-flex shrink-0 items-center gap-1.5 rounded-xl px-3 py-1.5 text-[12.5px]">{cta} <ArrowRight className="size-3.5" /></Link>
                </div>
              </GradientCard>
            ))}
          </div>
        </div>
      </div>

      {/* ---------------- Right: Mitra ---------------- */}
      <AgentPanel recommendation={analytics.data?.recommendations[0]} posters={s?.posters ?? 0} videos={s?.videos ?? 0} campaigns={list.length} lastCampaign={list[0]?.title} />
    </div>
  );
}

function AgentPanel({ recommendation, posters, videos, campaigns, lastCampaign }: { recommendation?: string; posters: number; videos: number; campaigns: number; lastCampaign?: string }) {
  const { me } = useMe();
  const router = useRouter();
  const { react, suggestions } = useAgent();
  const [q, setQ] = useState("");
  const demo = me.providers.llm === "demo";
  const textEngine = useEngines().current("text");
  const ask = (e: React.FormEvent) => {
    e.preventDefault();
    router.push(q.trim() ? `/assistant?q=${encodeURIComponent(q.trim())}` : "/assistant");
  };
  const tip = suggestions[0];

  return (
    <div data-tour="home-agent" className="flex min-h-0 flex-col">
      <h2 className="font-light-display text-[32px] leading-tight">Marketing Assistant</h2>
      <p className="text-[13.5px] text-muted">AI Marketing Team · {me.business.name || "Your business"}{demo ? " · demo mode" : ""}</p>

      <div className="relative grid min-h-0 flex-1 grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2">
        <div className="space-y-10">
          <InfoTile icon={<Store className="size-[18px]" />} label="Business" value={me.business.name || "Not set"} />
          <InfoTile icon={<Bot className="size-[18px]" />} label="AI model" value={textEngine?.name || (demo ? "Demo mode" : "Claude")} />
        </div>
        {/* Mitra's home on the Overview: the one agent lives here and returns here after tours. */}
        <div data-agent-home className="h-full max-h-[300px] min-h-[200px] w-[250px]" />
        <div className="space-y-10">
          <InfoTile icon={<CreditCard className="size-[18px]" />} label="Plan" value={`${me.user.plan[0].toUpperCase()}${me.user.plan.slice(1)} · ${me.user.credits} credits`} />
          <InfoTile icon={<CalendarDays className="size-[18px]" />} label="Last campaign" value={lastCampaign || "None yet"} />
        </div>
      </div>

      <div className="pointer-events-none relative z-0 -mt-6 flex justify-center gap-3">
        <PaperCard label="Posters" title={`${posters} designs`} rotate={-5} lines={2} />
        <PaperCard label="Videos" title={`${videos} videos`} rotate={0} delay={0.6} lines={2} className="-mt-2" />
        <PaperCard label="Campaigns" title={`${campaigns} active`} rotate={-4} delay={1.2} lines={2} />
      </div>

      <Card data-tour="home-chat" className="mt-3 p-3.5">
        <form onSubmit={ask}>
          <input value={q} onChange={(e) => setQ(e.target.value)} onFocus={() => react("happy", 1500)} placeholder="Ask AI about your marketing…" className="w-full bg-transparent px-2 py-1.5 text-[15px] outline-none placeholder:text-ink/70" />
          <div className="mt-2 flex items-center gap-2">
            <Link href="/library" className="grid size-10 place-items-center rounded-full border border-white bg-white/80 shadow-sm hover:bg-white dark:border-white/10 dark:bg-white/5" title="Attach from library"><Plus className="size-4" /></Link>
            <button type="button" onClick={() => { setQ(recommendation || "Plan a festival offer campaign for this month"); react("wow", 1800); }} className="flex items-center gap-2 rounded-full border border-white bg-white/80 px-4 py-2 text-[13.5px] shadow-sm hover:bg-white dark:border-white/10 dark:bg-white/5"><Lightbulb className="size-4" /> Smart Assist</button>
            {tip && <Link href={tip.href} className="hidden min-w-0 flex-1 truncate text-[12px] text-muted hover:text-[#4c74d9] 2xl:block" title={tip.text}>💡 {tip.text}</Link>}
            <span className="flex-1 2xl:hidden" />
            <Link href="/assistant" className="grid size-10 place-items-center rounded-full border border-white bg-white/80 shadow-sm hover:bg-white dark:border-white/10 dark:bg-white/5" title="Speak"><Mic className="size-4" /></Link>
            <button type="submit" className="grid size-10 place-items-center rounded-full border border-white bg-white/80 shadow-sm hover:bg-white dark:border-white/10 dark:bg-white/5" title="Ask"><AudioLines className="size-4" /></button>
          </div>
        </form>
      </Card>
    </div>
  );
}
