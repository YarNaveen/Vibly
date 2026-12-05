"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Lightbulb, MessageCircle, Sparkles } from "lucide-react";
import { useApi } from "@/lib/client";
import { BigStat, GradientCard } from "@/components/glass";
import { Card, Spinner } from "@/components/ui";
import { AgentSpot } from "@/components/agent";

type A = { stats: Record<string, number>; daily: { day: string; type: string; c: number }[]; recommendations: string[] };
const LABELS: Record<string, string> = { campaigns: "Campaigns", posters: "Posters", videos: "Videos", approved: "Approved designs", scheduled: "Scheduled posts", published: "Published", revisions: "Revision requests", creditsSpent: "Credits used" };

export default function AnalyticsPage() {
  const d = useApi<A>("/api/analytics");
  const router = useRouter();
  const [q, setQ] = useState("");
  const [now] = useState(() => Date.now());
  if (!d.data) return <div className="grid h-64 place-items-center"><Spinner /></div>;
  const s = d.data.stats;
  const days = Array.from({ length: 30 }, (_, i) => new Date(now - (29 - i) * 864e5).toISOString().slice(0, 10));
  const per = days.map((day) => d.data!.daily.filter((x) => x.day === day).reduce((a, x) => a + x.c, 0));
  const max = Math.max(1, ...per);
  return (
    <div className="mx-auto max-w-[1500px]">
      <div className="mb-6 flex items-center gap-3">
        <AgentSpot size={76} className="-my-2" />
        <div className="min-w-0">
          <h1 className="font-light-display text-[40px] leading-tight">Analytics</h1>
          <p className="mt-0.5 text-[14px] text-muted">What your AI marketing team produced, and what to do next.</p>
        </div>
      </div>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <GradientCard tone="ocean" title="All campaigns" href="/campaigns" deco="arc" className="h-[220px]">
          <BigStat className="mt-6" value={s.campaigns} />
          <p className="mt-1 text-[12.5px] text-white/80">for your business</p>
        </GradientCard>
        <GradientCard tone="sky" title="Content created" deco="ticks" className="h-[220px]">
          <BigStat className="mt-6" value={s.posters + s.videos} />
          <p className="mt-1 text-[12.5px] text-white/80">{s.posters} posters · {s.videos} videos</p>
        </GradientCard>
        <GradientCard tone="violet" title="Published" deco="wave" className="h-[220px]">
          <BigStat className="mt-6" value={s.published} label="posts" />
          <p className="mt-1 text-[12.5px] text-white/80">{s.scheduled} scheduled · {s.approved} approved designs</p>
        </GradientCard>
        <Card className="relative h-[220px] p-4">
          <div className="flex items-center gap-2"><span className="grid size-14 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-[#5b8def] to-[#9b7bf3] text-white shadow-[0_12px_24px_-12px_rgba(91,141,239,.8)]"><Sparkles className="size-6" /></span><div><p className="text-[11.5px] text-muted">Smart Assist</p><p className="text-[17px] leading-tight">Ask AI how to grow</p></div></div>
          <form onSubmit={(e) => { e.preventDefault(); router.push(`/assistant?q=${encodeURIComponent(q || "How can I get more customers this month?")}`); }} className="mt-3 flex items-center gap-2 rounded-2xl border border-white bg-white/85 px-4 py-2.5 shadow-sm dark:border-white/10 dark:bg-white/5">
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Ask about your marketing…" className="min-w-0 flex-1 bg-transparent text-[13.5px] outline-none placeholder:text-muted" />
            <button type="submit" aria-label="Ask"><MessageCircle className="size-4" /></button>
          </form>
        </Card>
      </div>

      <div className="mt-5 grid gap-5 xl:grid-cols-[1.4fr_1fr]">
        <Card className="p-6">
          <p className="mb-5 text-[17px]">Content produced · last 30 days</p>
          <div className="flex h-44 items-end gap-1.5">
            {per.map((v, i) => (
              <div key={i} className="group relative flex-1">
                <div className={i === per.length - 1 ? "w-full rounded-lg bg-[#5b8def]" : "w-full rounded-lg bg-[#dfe5f5] transition group-hover:bg-[#9cb9f5] dark:bg-white/10"} style={{ height: `${Math.max(6, (v / max) * 170)}px` }} />
                <span className="pointer-events-none absolute -top-7 left-1/2 hidden -translate-x-1/2 whitespace-nowrap rounded-lg bg-[#151a26] px-2 py-0.5 text-[10px] text-white group-hover:block">{days[i].slice(5)}: {v}</span>
              </div>
            ))}
          </div>
          <p className="mt-4 text-xs text-muted">Reach and engagement appear here once Instagram/Facebook insights are connected in Social Accounts.</p>
        </Card>
        <Card className="p-6">
          <p className="mb-4 flex items-center gap-2 text-[17px]"><Lightbulb className="size-4 text-amber-500" /> Recommendations</p>
          <ul className="space-y-2.5">{d.data.recommendations.map((r) => <li key={r} className="flex gap-3 rounded-2xl border border-white bg-white/80 px-4 py-3 text-[14px] dark:border-white/10 dark:bg-white/5"><span className="mt-2 size-1.5 shrink-0 rounded-full bg-[#5b8def]" />{r}</li>)}</ul>
        </Card>
      </div>

      <Card className="mt-5 p-3">
        <div className="grid grid-cols-2 gap-2 md:grid-cols-4">
          {Object.entries(s).map(([k, v]) => (
            <div key={k} className="rounded-2xl border border-white bg-white/75 px-5 py-4 dark:border-white/10 dark:bg-white/5"><p className="text-[12px] text-muted">{LABELS[k] || k}</p><p className="font-light-display mt-1 text-[30px] tabular-nums">{v}</p></div>
          ))}
        </div>
      </Card>
    </div>
  );
}
