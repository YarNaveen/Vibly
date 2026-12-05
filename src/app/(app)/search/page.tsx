"use client";
import Link from "next/link";
import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Search } from "lucide-react";
import { useApi, type AssetView } from "@/lib/client";
import { AssetThumb } from "@/components/assets";
import { Card, StatusBadge } from "@/components/ui";

function SearchInner() {
  const params = useSearchParams();
  const [q, setQ] = useState(params.get("q") || "");
  const r = useApi<{ campaigns: { id: string; title: string; status: string }[]; assets: AssetView[]; conversations: { id: string; title: string }[] }>(q.trim().length > 1 ? `/api/search?q=${encodeURIComponent(q)}` : null);
  return (
    <div className="mx-auto max-w-4xl">
      <div className="mt-6 flex items-center gap-3 rounded-2xl border border-line bg-panel px-5 py-4 focus-within:border-brand">
        <Search className="size-5 text-muted" />
        <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search campaigns, designs and conversations" className="flex-1 bg-transparent outline-none" />
      </div>
      {r.data && (
        <div className="mt-6 space-y-6">
          <section><h2 className="mb-2 text-sm font-semibold">Campaigns</h2>{r.data.campaigns.length ? r.data.campaigns.map((c) => <Link key={c.id} href={`/campaigns/${c.id}`}><Card className="mb-2 flex justify-between p-3 text-sm">{c.title}<StatusBadge status={c.status} /></Card></Link>) : <p className="text-sm text-muted">No matches</p>}</section>
          <section><h2 className="mb-2 text-sm font-semibold">Designs & media</h2><div className="grid grid-cols-3 gap-3 md:grid-cols-6">{r.data.assets.map((a) => <div key={a.id} className="aspect-square overflow-hidden rounded-xl"><AssetThumb asset={a} /></div>)}</div></section>
          <section><h2 className="mb-2 text-sm font-semibold">Conversations</h2>{r.data.conversations.map((c) => <Link key={c.id} href="/assistant"><Card className="mb-2 p-3 text-sm">{c.title}</Card></Link>)}</section>
        </div>
      )}
    </div>
  );
}

export default function SearchPage() {
  return <Suspense><SearchInner /></Suspense>;
}
