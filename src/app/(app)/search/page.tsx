"use client";
import Link from "next/link";
import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Search } from "lucide-react";
import { useApi, type AssetView } from "@/lib/client";
import { AssetThumb } from "@/components/assets";
import { Card, StatusBadge } from "@/components/ui";
import { AgentSpot } from "@/components/agent";

function SearchInner() {
  const params = useSearchParams();
  const [q, setQ] = useState(params.get("q") || "");
  const r = useApi<{ campaigns: { id: string; title: string; status: string }[]; assets: AssetView[]; conversations: { id: string; title: string }[] }>(q.trim().length > 1 ? `/api/search?q=${encodeURIComponent(q)}` : null);
  return (
    <div className="mx-auto max-w-4xl">
      <div className="flex min-w-0 items-center gap-3">
        <AgentSpot size={76} className="-my-2" />
        <div className="min-w-0">
          <h1 className="font-light-display text-[40px] leading-tight">Search</h1>
          <p className="mt-0.5 text-[14px] text-muted">Find campaigns, designs and conversations.</p>
        </div>
      </div>
      <div className="mt-5 flex items-center gap-3 rounded-2xl border border-line bg-panel px-5 py-4 focus-within:border-brand">
        <Search className="size-5 text-muted" />
        <input autoFocus type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search campaigns, designs and conversations" className="min-w-0 flex-1 bg-transparent outline-none placeholder:text-muted" />
      </div>
      {r.data && (
        <div className="mt-6 space-y-6">
          <section><h2 className="mb-2 text-sm font-semibold">Campaigns</h2>{r.data.campaigns.length ? r.data.campaigns.map((c) => <Link key={c.id} href={`/campaigns/${c.id}`}><Card className="mb-2 flex items-center justify-between gap-3 p-3 text-sm"><span className="min-w-0 truncate">{c.title}</span><StatusBadge status={c.status} /></Card></Link>) : <p className="text-sm text-muted">No matches</p>}</section>
          <section><h2 className="mb-2 text-sm font-semibold">Designs & media</h2>{!r.data.assets.length && <p className="text-sm text-muted">No matches</p>}<div className="grid grid-cols-3 gap-3 md:grid-cols-6">{r.data.assets.map((a) => <div key={a.id} className="aspect-square overflow-hidden rounded-xl"><AssetThumb asset={a} /></div>)}</div></section>
          <section><h2 className="mb-2 text-sm font-semibold">Conversations</h2>{r.data.conversations.length ? r.data.conversations.map((c) => <Link key={c.id} href={`/assistant?c=${c.id}`}><Card className="mb-2 truncate p-3 text-sm">{c.title}</Card></Link>) : <p className="text-sm text-muted">No matches</p>}</section>
        </div>
      )}
    </div>
  );
}

export default function SearchPage() {
  return <Suspense><SearchInner /></Suspense>;
}
