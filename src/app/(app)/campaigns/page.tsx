"use client";
import Link from "next/link";
import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { FolderKanban, Plus, MessageSquareText, Trash2, Megaphone, Info, Sparkles } from "lucide-react";
import { BigStat, GradientCard } from "@/components/glass";
import { useMe } from "@/components/shell";
import { api, useApi, type Brief } from "@/lib/client";
import { Button, Card, Field, Input, Modal, Select, StatusBadge, Textarea, Empty, Spinner, useToast } from "@/components/ui";
import { AgentSpot } from "@/components/agent";

type C = { id: string; title: string; status: string; created_at: string; asset_count: number; approved_count: number; estimated_credits: number; brief: Brief };
type D = Brief["deliverables"][number];

function CampaignsInner() {
  const { me } = useMe();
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

  const cs = list.data?.campaigns || [];
  const awaiting = cs.filter((c) => c.status === "review").length;
  const planned = cs.reduce((t, c) => t + c.brief.deliverables.reduce((x, d) => x + d.count, 0), 0);
  const made = cs.reduce((t, c) => t + c.asset_count, 0);
  const latest = cs[0];
  return (
    <div className="mx-auto max-w-[1500px]">
      <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div className="flex min-w-0 items-center gap-3">
          <AgentSpot size={76} className="-my-2" />
          <div className="min-w-0">
            <h1 className="font-light-display text-[40px] leading-tight">Campaigns</h1>
            <p className="mt-0.5 text-[14px] text-muted">Plan campaigns for {me.business.name || "your business"} and track every poster, video and caption your AI team makes.</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <Link href="/assistant" className="glass flex items-center gap-2 rounded-2xl px-4 py-2.5 text-[14px]"><MessageSquareText className="size-4" /> Plan with AI</Link>
          <button onClick={() => setOpen(true)} className="btn-blue flex items-center gap-2 rounded-2xl px-5 py-2.5 text-[14.5px]"><Plus className="size-4" /> New campaign</button>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <GradientCard tone="rose" title="Awaiting approval" href="/campaigns" deco="wave" className="h-[210px]">
          <BigStat className="mt-5" value={awaiting} label="campaigns" />
        </GradientCard>
        <GradientCard tone="violet" title="Deliverables planned" deco="wave" className="h-[210px]">
          <BigStat className="mt-5" value={planned} />
          <p className="text-[12.5px] text-white/80">{made} made so far across {cs.length} campaigns</p>
        </GradientCard>
        <Card className="relative h-[210px] p-4">
          <span className="absolute right-4 top-4 rounded-full bg-[#151a26] px-3 py-1 text-[11.5px] text-white shadow-lg">New</span>
          <div className="flex items-center gap-2"><span className="grid size-14 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-[#5b8def] to-[#9b7bf3] text-white shadow-[0_12px_24px_-12px_rgba(91,141,239,.8)]"><Sparkles className="size-6" /></span><div className="min-w-0 pr-14"><p className="text-[11.5px] text-muted">New campaign</p><p className="text-[17px] leading-tight">Plan a festival or offer</p></div></div>
          <p className="mt-1 text-[11.5px] text-muted">Brief · deliverables · approval</p>
          <button onClick={() => setOpen(true)} className="btn-blue mt-3 flex w-full items-center justify-center gap-2 rounded-2xl py-2.5 text-[14px]"><Plus className="size-4" /> Create a brief</button>
        </Card>
        <GradientCard tone="sky" title="Latest campaign" subtitle={latest?.title || "None yet"} href={latest ? `/campaigns/${latest.id}` : undefined} deco="bars" className="h-[210px]">
          <BigStat className="mt-5" value={latest?.asset_count ?? 0} label="creations" />
        </GradientCard>
      </div>

      <div className="glass mt-4 flex items-center gap-3 rounded-2xl px-4 py-3 text-[13.5px]">
        <span className="btn-blue grid size-7 shrink-0 place-items-center rounded-lg"><Info className="size-4" /></span>
        {awaiting ? `${awaiting} campaign${awaiting === 1 ? " is" : "s are"} waiting for your approval. Nothing is published until you approve it.` : "Your AI team only uses the prices and offers you confirm. You approve everything before it is published."}
      </div>

      {list.loading && !list.data ? <div className="grid h-40 place-items-center"><Spinner /></div> : !cs.length ? (
        <div className="mt-4"><Empty icon={<FolderKanban className="size-8" />} title="No campaigns yet" text="Chat with your AI assistant to plan one, or create a brief yourself." action={<Link href="/assistant"><Button>Start with AI assistant</Button></Link>} /></div>
      ) : (
        <Card className="mt-4 p-3">
          <div className="hidden grid-cols-[2.2fr_2fr_1fr_1fr_1fr_1.3fr_48px] gap-3 px-5 py-2 text-[12px] text-muted lg:grid">
            <span>Campaign</span><span>Deliverables</span><span>Created</span><span>Made</span><span>Approved</span><span>Status</span><span />
          </div>
          <div className="space-y-2">
            {cs.map((c, i) => (
              <div key={c.id} className="group relative grid items-center gap-3 rounded-2xl border border-white bg-white/75 px-3 py-3 dark:border-white/10 dark:bg-white/5 lg:grid-cols-[2.2fr_2fr_1fr_1fr_1fr_1.3fr_48px]">
                <Link href={`/campaigns/${c.id}`} className="flex min-w-0 items-center gap-3">
                  <span className={i === 0 ? "btn-blue grid size-9 shrink-0 place-items-center rounded-xl" : "grid size-9 shrink-0 place-items-center rounded-xl border border-white bg-white shadow-sm dark:border-white/10 dark:bg-white/10"}><Megaphone className="size-4" /></span>
                  <span className="min-w-0"><span className="block truncate text-[15.5px]">{c.title}</span><span className="block truncate text-[12px] text-muted">{c.brief.goal || c.brief.occasion || "—"}</span></span>
                </Link>
                <span className="flex flex-wrap gap-1.5 text-[12px]">{c.brief.deliverables.map((d, j) => <span key={j} className="rounded-lg bg-[#eef1f8] px-2 py-0.5 dark:bg-white/10">{d.count}× {d.type}</span>)}</span>
                <span className="text-[13.5px]">{new Date(c.created_at).toLocaleDateString()}</span>
                <span className="text-[13.5px]">{c.asset_count}</span>
                <span className="text-[13.5px]">{c.approved_count}</span>
                <span><StatusBadge status={c.status} /></span>
                <button onClick={() => void archive(c.id)} className="grid size-9 place-items-center rounded-xl bg-white text-red-500 shadow-sm hover:bg-red-50 dark:bg-white/10" title="Archive"><Trash2 className="size-4" /></button>
              </div>
            ))}
          </div>
        </Card>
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
