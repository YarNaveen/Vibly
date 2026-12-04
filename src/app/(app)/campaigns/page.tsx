"use client";
import Link from "next/link";
import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { FolderKanban, Plus, MessageSquareText, Trash2 } from "lucide-react";
import { api, useApi, timeAgo, type Brief } from "@/lib/client";
import { Button, Card, Field, Input, Modal, PageHeader, Select, StatusBadge, Textarea, Empty, Spinner, useToast } from "@/components/ui";

type C = { id: string; title: string; status: string; created_at: string; asset_count: number; approved_count: number; estimated_credits: number; brief: Brief };
type D = Brief["deliverables"][number];

function CampaignsInner() {
  const list = useApi<{ campaigns: C[] }>("/api/campaigns");
  const params = useSearchParams();
  const router = useRouter();
  const toast = useToast();
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ title: "", goal: "", occasion: "", products: "", offer: "", offer_terms: "", style: "" });
  const [deliverables, setDeliverables] = useState<D[]>([{ type: "poster", count: 2, format: "4:5", duration: 0 }, { type: "video", count: 1, format: "9:16", duration: 20 }, { type: "caption", count: 2, format: "1:1", duration: 0 }]);
  useEffect(() => { if (params.get("new")) setOpen(true); }, [params]);

  const create = async () => {
    setSaving(true);
    try {
      const r = await api<{ id: string }>("/api/campaigns", { body: { brief: { ...form, deliverables, platforms: [] } } });
      router.push(`/campaigns/${r.id}?produce=1`);
    } catch (e) {
      toast(e instanceof Error ? e.message : "Failed", "error");
      setSaving(false);
    }
  };
  const archive = async (id: string) => {
    await api(`/api/campaigns/${id}`, { method: "PATCH", body: { status: "archived" } });
    void list.reload();
  };

  return (
    <div className="mx-auto max-w-6xl">
      <PageHeader title="Campaigns" subtitle="Every campaign brief, its deliverables and approvals" icon={<FolderKanban className="size-5" />}
        actions={<><Link href="/assistant"><Button variant="secondary" icon={<MessageSquareText className="size-4" />}>Plan with AI</Button></Link><Button icon={<Plus className="size-4" />} onClick={() => setOpen(true)}>New campaign</Button></>} />
      {list.loading && !list.data ? <div className="grid h-40 place-items-center"><Spinner /></div> : !list.data?.campaigns.length ? (
        <Empty icon={<FolderKanban className="size-8" />} title="No campaigns yet" text="Chat with your AI assistant to plan one, or create a brief yourself." action={<Link href="/assistant"><Button>Start with AI assistant</Button></Link>} />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {list.data.campaigns.map((c) => (
            <Card key={c.id} className="group relative p-5 transition hover:shadow-md">
              <Link href={`/campaigns/${c.id}`} className="absolute inset-0" aria-label={c.title} />
              <div className="flex items-start justify-between gap-2"><p className="font-display text-lg font-semibold leading-tight">{c.title}</p><StatusBadge status={c.status} /></div>
              <p className="mt-1 line-clamp-2 text-sm text-muted">{c.brief.goal || c.brief.occasion || "—"}</p>
              <div className="mt-4 flex flex-wrap gap-1.5 text-xs">{c.brief.deliverables.map((d, i) => <span key={i} className="rounded-lg bg-panel-2 px-2 py-1">{d.count}× {d.type}</span>)}</div>
              <div className="mt-4 flex items-center justify-between text-xs text-muted">
                <span>{c.asset_count} created · {c.approved_count} approved · {timeAgo(c.created_at)}</span>
                <button onClick={() => void archive(c.id)} className="relative z-10 hidden text-muted hover:text-red-500 group-hover:block" title="Archive"><Trash2 className="size-4" /></button>
              </div>
            </Card>
          ))}
        </div>
      )}
      <Modal open={open} onClose={() => setOpen(false)} title="New campaign brief" wide>
        <div className="grid gap-3 md:grid-cols-2">
          <Field label="Campaign title"><Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Wedding Season Bridal Campaign" /></Field>
          <Field label="Occasion"><Input value={form.occasion} onChange={(e) => setForm({ ...form, occasion: e.target.value })} placeholder="Wedding season / Diwali" /></Field>
          <Field label="Goal" className="md:col-span-2"><Textarea value={form.goal} onChange={(e) => setForm({ ...form, goal: e.target.value })} placeholder="Promote our new bridal necklace collection" /></Field>
          <Field label="Products"><Input value={form.products} onChange={(e) => setForm({ ...form, products: e.target.value })} /></Field>
          <Field label="Style"><Input value={form.style} onChange={(e) => setForm({ ...form, style: e.target.value })} placeholder="Luxury cinematic" /></Field>
          <Field label="Offer (exact, vendor-confirmed)"><Input value={form.offer} onChange={(e) => setForm({ ...form, offer: e.target.value })} placeholder="15% off making charges" /></Field>
          <Field label="Offer terms"><Input value={form.offer_terms} onChange={(e) => setForm({ ...form, offer_terms: e.target.value })} placeholder="Valid till 30 Nov" /></Field>
        </div>
        <p className="mb-2 mt-5 text-sm font-semibold">Deliverables</p>
        <div className="space-y-2">
          {deliverables.map((d, i) => (
            <div key={i} className="flex flex-wrap items-center gap-2">
              <Select className="w-32" value={d.type} onChange={(e) => setDeliverables((x) => x.map((y, j) => j === i ? { ...y, type: e.target.value as D["type"] } : y))}>{["poster", "story", "video", "caption"].map((t) => <option key={t}>{t}</option>)}</Select>
              <Input className="w-20" type="number" min={1} max={12} value={d.count} onChange={(e) => setDeliverables((x) => x.map((y, j) => j === i ? { ...y, count: Number(e.target.value) } : y))} />
              <Select className="w-28" value={d.format} onChange={(e) => setDeliverables((x) => x.map((y, j) => j === i ? { ...y, format: e.target.value } : y))}>{["1:1", "4:5", "9:16", "16:9"].map((t) => <option key={t}>{t}</option>)}</Select>
              {d.type === "video" && <Input className="w-24" type="number" min={6} max={60} value={d.duration} onChange={(e) => setDeliverables((x) => x.map((y, j) => j === i ? { ...y, duration: Number(e.target.value) } : y))} />}
              <button onClick={() => setDeliverables((x) => x.filter((_, j) => j !== i))} className="text-muted hover:text-red-500"><Trash2 className="size-4" /></button>
            </div>
          ))}
          <Button variant="ghost" size="sm" icon={<Plus className="size-3.5" />} onClick={() => setDeliverables((x) => [...x, { type: "poster", count: 1, format: "1:1", duration: 0 }])}>Add deliverable</Button>
        </div>
        <div className="mt-6 flex justify-end gap-2"><Button variant="ghost" onClick={() => setOpen(false)}>Cancel</Button><Button loading={saving} onClick={() => void create()}>Create campaign</Button></div>
      </Modal>
    </div>
  );
}
export default function CampaignsPage() {
  return <Suspense><CampaignsInner /></Suspense>;
}
