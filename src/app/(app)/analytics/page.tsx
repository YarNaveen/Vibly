"use client";
import { BarChart3, Lightbulb } from "lucide-react";
import { useApi } from "@/lib/client";
import { Card, PageHeader, Spinner } from "@/components/ui";

type A = { stats: Record<string, number>; daily: { day: string; type: string; c: number }[]; recommendations: string[] };
const LABELS: Record<string, string> = { campaigns: "Campaigns", posters: "Posters", videos: "Videos", approved: "Approved designs", scheduled: "Scheduled posts", published: "Published", revisions: "Revision requests", creditsSpent: "Credits used" };

export default function AnalyticsPage() {
  const d = useApi<A>("/api/analytics");
  if (!d.data) return <div className="grid h-64 place-items-center"><Spinner /></div>;
  const days = Array.from({ length: 30 }, (_, i) => new Date(Date.now() - (29 - i) * 864e5).toISOString().slice(0, 10));
  const per = days.map((day) => d.data!.daily.filter((x) => x.day === day).reduce((a, x) => a + x.c, 0));
  const max = Math.max(1, ...per);
  return (
    <div className="mx-auto max-w-6xl">
      <PageHeader title="Analytics" subtitle="What your AI marketing team produced, and what to do next" icon={<BarChart3 className="size-5" />} />
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {Object.entries(d.data.stats).map(([k, v]) => (
          <Card key={k} className="p-4"><p className="text-xs text-muted">{LABELS[k] || k}</p><p className="mt-1 font-display text-3xl font-bold tabular-nums">{v}</p></Card>
        ))}
      </div>
      <Card className="mt-5 p-5">
        <p className="mb-4 text-sm font-semibold">Content produced · last 30 days</p>
        <div className="flex h-40 items-end gap-1">
          {per.map((v, i) => (
            <div key={i} className="group relative flex-1">
              <div className="w-full rounded-t-md bg-brand/80 transition group-hover:bg-brand" style={{ height: `${(v / max) * 150}px`, minHeight: v ? 4 : 1 }} />
              <span className="pointer-events-none absolute -top-7 left-1/2 hidden -translate-x-1/2 whitespace-nowrap rounded bg-ink px-1.5 py-0.5 text-[10px] text-panel group-hover:block">{days[i].slice(5)}: {v}</span>
            </div>
          ))}
        </div>
        <p className="mt-3 text-xs text-muted">Reach and engagement appear here once Instagram/Facebook insights are connected in Social Accounts.</p>
      </Card>
      <Card className="mt-5 p-5">
        <p className="mb-3 flex items-center gap-2 text-sm font-semibold"><Lightbulb className="size-4 text-amber-500" /> Performance analyst recommendations</p>
        <ul className="space-y-2">{d.data.recommendations.map((r) => <li key={r} className="rounded-xl bg-panel-2 px-3 py-2.5 text-sm">{r}</li>)}</ul>
      </Card>
    </div>
  );
}
