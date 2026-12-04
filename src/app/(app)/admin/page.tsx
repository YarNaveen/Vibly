"use client";
import { useState } from "react";
import { Shield, RefreshCw, RotateCcw } from "lucide-react";
import { api, useApi, timeAgo, type JobView } from "@/lib/client";
import { useMe } from "@/components/shell";
import { Button, Card, Input, PageHeader, Select, StatusBadge, Tabs, Badge, Spinner, useToast, Empty } from "@/components/ui";

type Overview = {
  totals: Record<string, number>;
  money: { revenueInr: number; demoRevenueInr: number; mediaCostUsd: number; llmCostUsd: number; costInr: number; marginInr: number; usdToInr: number };
  costByProvider: { provider: string; model: string; type: string; jobs: number; cost_usd: number; credits: number; failed: number }[];
  providers: Record<string, string>; kieBalance: number | null;
};
type U = { id: string; email: string; name: string; role: string; credits: number; plan: string; status: string; business: string | null; industry: string; campaigns: number; jobs: number; created_at: string };
type Log = { id: string; actor: string; action: string; target: string; email: string | null; created_at: string; data: string };

export default function AdminPage() {
  const { me } = useMe();
  const [tab, setTab] = useState<"overview" | "customers" | "jobs" | "audit">("overview");
  if (me.user.role !== "admin") return <Empty title="Admin access required" />;
  return (
    <div className="mx-auto max-w-7xl">
      <PageHeader title="Admin control centre" subtitle="Customers, production queue, provider costs and audit trail" icon={<Shield className="size-5" />} />
      <Tabs className="mb-5" value={tab} onChange={setTab} items={[{ value: "overview", label: "Overview" }, { value: "customers", label: "Customers" }, { value: "jobs", label: "Generation queue" }, { value: "audit", label: "Audit log" }]} />
      {tab === "overview" && <OverviewTab />}
      {tab === "customers" && <CustomersTab />}
      {tab === "jobs" && <JobsTab />}
      {tab === "audit" && <AuditTab />}
    </div>
  );
}

function OverviewTab() {
  const d = useApi<Overview>("/api/admin/overview");
  if (!d.data) return <div className="grid h-40 place-items-center"><Spinner /></div>;
  const { totals, money, costByProvider, providers, kieBalance } = d.data;
  const inr = (n: number) => `₹${Math.round(n).toLocaleString("en-IN")}`;
  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {Object.entries(totals).map(([k, v]) => <Card key={k} className="p-4"><p className="text-xs capitalize text-muted">{k.replace(/([A-Z])/g, " $1")}</p><p className="mt-1 font-display text-2xl font-bold">{v}</p></Card>)}
      </div>
      <div className="grid gap-3 md:grid-cols-4">
        <Card className="p-4"><p className="text-xs text-muted">Revenue (real payments)</p><p className="mt-1 font-display text-2xl font-bold">{inr(money.revenueInr)}</p><p className="text-xs text-muted">+ {inr(money.demoRevenueInr)} demo</p></Card>
        <Card className="p-4"><p className="text-xs text-muted">AI cost (est.)</p><p className="mt-1 font-display text-2xl font-bold">{inr(money.costInr)}</p><p className="text-xs text-muted">media ${money.mediaCostUsd.toFixed(2)} · LLM ${money.llmCostUsd.toFixed(2)}</p></Card>
        <Card className="p-4"><p className="text-xs text-muted">Contribution margin</p><p className={`mt-1 font-display text-2xl font-bold ${money.marginInr < 0 ? "text-red-500" : "text-emerald-600"}`}>{inr(money.marginInr)}</p><p className="text-xs text-muted">@ ₹{money.usdToInr}/USD</p></Card>
        <Card className="p-4"><p className="text-xs text-muted">kie.ai balance</p><p className="mt-1 font-display text-2xl font-bold">{kieBalance ?? "—"}</p><p className="text-xs text-muted">provider credits</p></Card>
      </div>
      <Card className="p-5">
        <p className="mb-3 text-sm font-semibold">Providers</p>
        <div className="flex flex-wrap gap-2">{Object.entries(providers).map(([k, v]) => <Badge key={k} tone={["demo", "browser", "not-configured"].includes(v) ? "amber" : "green"}>{k}: {v}</Badge>)}</div>
        <p className="mt-3 text-xs text-muted">Configure keys in <code>web/.env.local</code> (see <code>.env.example</code>): ANTHROPIC_API_KEY, KIE_API_KEY, RAZORPAY_KEY_ID/SECRET, META_APP_ID/SECRET, WHATSAPP_TOKEN, PUBLIC_BASE_URL.</p>
      </Card>
      <Card className="overflow-x-auto p-5">
        <p className="mb-3 text-sm font-semibold">Cost by provider & model</p>
        <table className="w-full text-sm">
          <thead className="text-left text-xs text-muted"><tr><th className="py-2">Provider</th><th>Model</th><th>Type</th><th>Jobs</th><th>Failed</th><th>Credits charged</th><th>Cost (USD)</th></tr></thead>
          <tbody>{costByProvider.map((r, i) => <tr key={i} className="border-t border-line"><td className="py-2">{r.provider}</td><td>{r.model}</td><td>{r.type}</td><td>{r.jobs}</td><td>{r.failed}</td><td>{r.credits}</td><td>${(r.cost_usd || 0).toFixed(3)}</td></tr>)}</tbody>
        </table>
      </Card>
    </div>
  );
}

function CustomersTab() {
  const d = useApi<{ users: U[] }>("/api/admin/users");
  const toast = useToast();
  const [delta, setDelta] = useState<Record<string, string>>({});
  const patch = async (id: string, body: Record<string, unknown>) => {
    try { await api(`/api/admin/users/${id}`, { method: "PATCH", body }); void d.reload(); toast("Updated"); }
    catch (e) { toast(e instanceof Error ? e.message : "Failed", "error"); }
  };
  return (
    <Card className="overflow-x-auto p-5">
      <table className="w-full text-sm">
        <thead className="text-left text-xs text-muted"><tr><th className="py-2">Customer</th><th>Business</th><th>Plan</th><th>Credits</th><th>Campaigns</th><th>Jobs</th><th>Joined</th><th>Actions</th></tr></thead>
        <tbody>
          {d.data?.users.map((u) => (
            <tr key={u.id} className="border-t border-line align-middle">
              <td className="py-2"><p className="font-medium">{u.name}</p><p className="text-xs text-muted">{u.email}</p></td>
              <td>{u.business || "—"}<p className="text-xs text-muted">{u.industry}</p></td>
              <td><Badge>{u.plan}</Badge>{u.role === "admin" && <Badge tone="violet" className="ml-1">admin</Badge>}</td>
              <td>{u.credits}</td><td>{u.campaigns}</td><td>{u.jobs}</td><td className="text-xs text-muted">{timeAgo(u.created_at)}</td>
              <td>
                <div className="flex items-center gap-1">
                  <Input className="h-8 w-20" placeholder="±credits" value={delta[u.id] || ""} onChange={(e) => setDelta({ ...delta, [u.id]: e.target.value })} />
                  <Button size="sm" variant="secondary" onClick={() => { const n = Number(delta[u.id]); if (n) void patch(u.id, { creditsDelta: n, reason: "Admin adjustment" }); setDelta({ ...delta, [u.id]: "" }); }}>Apply</Button>
                  <Button size="sm" variant="ghost" onClick={() => void patch(u.id, { status: u.status === "active" ? "suspended" : "active" })}>{u.status === "active" ? "Suspend" : "Activate"}</Button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </Card>
  );
}

function JobsTab() {
  const [status, setStatus] = useState("");
  const d = useApi<{ jobs: (JobView & { business: string })[]; providers: Record<string, { provider: string; label: string }[]> }>(`/api/admin/jobs${status ? `?status=${status}` : ""}`);
  const toast = useToast();
  const [prov, setProv] = useState<Record<string, string>>({});
  const retry = async (j: JobView) => {
    try { await api(`/api/admin/jobs/${j.id}`, { body: { provider: prov[j.id] || j.provider } }); toast("Regenerating (free to customer)"); void d.reload(); }
    catch (e) { toast(e instanceof Error ? e.message : "Retry failed", "error"); }
  };
  const tick = async () => { const r = await api<{ refreshed: number }>("/api/jobs/refresh", { method: "POST" }); toast(`Checked ${r.refreshed} running job(s)`); void d.reload(); };
  return (
    <Card className="overflow-x-auto p-5">
      <div className="mb-4 flex items-center gap-2">
        <Select className="w-44" value={status} onChange={(e) => setStatus(e.target.value)}><option value="">All statuses</option>{["queued", "running", "succeeded", "failed"].map((s) => <option key={s}>{s}</option>)}</Select>
        <Button variant="secondary" icon={<RefreshCw className="size-4" />} onClick={() => void tick()}>Run worker tick</Button>
      </div>
      <table className="w-full text-sm">
        <thead className="text-left text-xs text-muted"><tr><th className="py-2">Job</th><th>Business</th><th>Provider / model</th><th>Status</th><th>Credits</th><th>Output</th><th>Override</th></tr></thead>
        <tbody>
          {d.data?.jobs.map((j) => (
            <tr key={j.id} className="border-t border-line align-middle">
              <td className="py-2"><p className="font-medium">{j.type}</p><p className="text-xs text-muted">{timeAgo(j.created_at)}</p></td>
              <td>{j.business || "—"}</td>
              <td><p>{j.provider}</p><p className="text-xs text-muted">{j.model}</p></td>
              <td><StatusBadge status={j.status} />{j.error && <p className="max-w-[220px] truncate text-xs text-red-500" title={j.error}>{j.error}</p>}</td>
              <td>{j.credits_charged}</td>
              <td>{j.asset ? <a href={j.asset.url} target="_blank" rel="noreferrer" className="text-brand">view</a> : "—"}</td>
              <td>
                <div className="flex items-center gap-1">
                  <Select className="h-8 w-28 text-xs" value={prov[j.id] || j.provider} onChange={(e) => setProv({ ...prov, [j.id]: e.target.value })}>{(d.data?.providers[j.type] || []).map((p) => <option key={p.provider} value={p.provider}>{p.provider}</option>)}</Select>
                  <Button size="sm" variant="secondary" icon={<RotateCcw className="size-3.5" />} onClick={() => void retry(j)}>Redo</Button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </Card>
  );
}

function AuditTab() {
  const d = useApi<{ logs: Log[]; approvals: { id: string; decision: string; note: string; campaign: string; created_at: string }[] }>("/api/admin/audit");
  return (
    <div className="grid gap-5 lg:grid-cols-[1.6fr_1fr]">
      <Card className="max-h-[70vh] overflow-y-auto p-5 scrollbar-thin">
        <p className="mb-3 text-sm font-semibold">Agent & user activity</p>
        {d.data?.logs.map((l) => (
          <div key={l.id} className="flex items-center justify-between gap-3 border-b border-line py-1.5 text-sm last:border-0">
            <span><Badge tone={l.actor === "agent" ? "violet" : l.actor === "admin" ? "red" : l.actor === "system" ? "amber" : "gray"}>{l.actor}</Badge> {l.action} <span className="text-xs text-muted">{l.email || ""}</span></span>
            <span className="shrink-0 text-xs text-muted">{timeAgo(l.created_at)}</span>
          </div>
        ))}
      </Card>
      <Card className="max-h-[70vh] overflow-y-auto p-5 scrollbar-thin">
        <p className="mb-3 text-sm font-semibold">Approvals & rejections</p>
        {d.data?.approvals.map((a) => <p key={a.id} className="border-b border-line py-1.5 text-sm last:border-0"><StatusBadge status={a.decision === "approved" ? "approved" : "rejected"} /> {a.campaign} <span className="text-xs text-muted">{a.note}</span></p>)}
      </Card>
    </div>
  );
}
