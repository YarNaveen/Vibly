"use client";
import Script from "next/script";
import { useState } from "react";
import { Check, Coins } from "lucide-react";
import { BigStat, GradientCard } from "@/components/glass";
import { api, useApi, timeAgo } from "@/lib/client";
import { useMe } from "@/components/shell";
import { Card, cx, useToast } from "@/components/ui";
import { AgentSpot } from "@/components/agent";

type Pkg = { id: string; name: string; priceInr: number; period: string; credits: number; features: readonly string[]; popular?: boolean };
type B = { packages: Pkg[]; actionCosts: Record<string, { credits: number; label: string }>; balance: number; plan: string; mode: string; transactions: { id: string; amount: number; reason: string; balance_after: number; created_at: string }[] };
type RzpCtor = new (o: Record<string, unknown>) => { open(): void };

export default function BillingPage() {
  const { refresh } = useMe();
  const toast = useToast();
  const d = useApi<B>("/api/billing");
  const [busy, setBusy] = useState<string | null>(null);
  const buy = async (p: Pkg) => {
    if (p.priceInr <= 0) return toast("Our team will contact you about Managed Marketing.", "info");
    setBusy(p.id);
    try {
      const r = await api<{ mode: string; keyId?: string; order?: { id: string; amount: number; currency: string }; user?: { name: string; email: string } }>("/api/billing/checkout", { body: { packageId: p.id } });
      if (r.mode === "demo") { toast(`${p.name} activated (demo payment)`); void d.reload(); void refresh(); return; }
      const Rzp = (window as unknown as { Razorpay?: RzpCtor }).Razorpay;
      if (!Rzp) throw new Error("Payment window failed to load");
      new Rzp({
        key: r.keyId, amount: r.order!.amount, currency: r.order!.currency, order_id: r.order!.id, name: "NFC Marketing Mitra", description: p.name,
        prefill: { name: r.user?.name, email: r.user?.email }, theme: { color: "#5b8def" },
        handler: async (resp: Record<string, string>) => { await api("/api/billing/verify", { body: resp }); toast("Payment successful — credits added"); void d.reload(); void refresh(); },
      }).open();
    } catch (e) { toast(e instanceof Error ? e.message : "Checkout failed", "error"); }
    finally { setBusy(null); }
  };
  return (
    <div className="mx-auto max-w-[1500px]">
      <Script src="https://checkout.razorpay.com/v1/checkout.js" strategy="lazyOnload" />
      <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div className="flex min-w-0 items-center gap-3">
          <AgentSpot size={76} className="-my-2" />
          <div className="min-w-0">
            <h1 className="font-light-display text-[40px] leading-tight">Plans & Billing</h1>
            <p className="mt-0.5 text-[14px] text-muted">Pick a plan for your business. Every generation shows its credit cost before you create it.</p>
          </div>
        </div>
        {d.data && (
          <div className="glass flex items-center gap-1 rounded-2xl p-1.5 text-[14px]">
            <span className="btn-blue flex items-center gap-2 rounded-xl px-4 py-2"><Coins className="size-4" /> {d.data.balance} credits</span>
            <span className="px-4 py-2 capitalize">Plan: {d.data.plan}</span>
            {d.data.mode === "demo" && <span className="rounded-xl bg-amber-50 px-3 py-2 text-[12px] text-amber-700">Demo payments</span>}
          </div>
        )}
      </div>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {d.data?.packages.map((p, i) => (
          <GradientCard key={p.id} tone={(["sky", "violet", "rose", "indigo"] as const)[i % 4]} title={p.name} subtitle={p.period} className={cx("flex flex-col", p.popular && "ring-4 ring-white/70")}>
            {p.popular && <span className="g-row absolute right-5 top-5 rounded-full px-3 py-1 text-[11px]">Most popular</span>}
            <BigStat className="mt-6" value={p.priceInr ? `₹${p.priceInr.toLocaleString("en-IN")}` : "Custom"} label={p.credits ? `${p.credits} credits` : undefined} />
            <ul className="mt-5 flex-1 space-y-2 text-[13.5px]">{p.features.map((f) => <li key={f} className="g-row flex gap-2 rounded-xl px-3 py-2"><Check className="mt-0.5 size-4 shrink-0" />{f}</li>)}</ul>
            <button onClick={() => void buy(p)} disabled={busy === p.id} className="mt-5 flex items-center justify-center gap-2 rounded-2xl bg-white py-3 text-[14.5px] text-[#1c2230] shadow-lg transition hover:-translate-y-0.5 disabled:opacity-60">
              {busy === p.id ? "Opening…" : p.priceInr ? (d.data?.plan === p.id ? "Buy again" : p.period.includes("month") ? "Subscribe" : "Get started") : "Talk to us"}
            </button>
          </GradientCard>
        ))}
      </div>
      <div className="mt-6 grid gap-5 lg:grid-cols-[1fr_1.4fr]">
        <Card className="p-5">
          <p className="mb-3 text-sm font-semibold">Credit costs</p>
          {d.data && Object.values(d.data.actionCosts).map((a) => <p key={a.label} className="mb-2 flex justify-between rounded-2xl border border-white bg-white/75 px-4 py-2.5 text-sm dark:border-white/10 dark:bg-white/5"><span>{a.label}</span><span className="font-medium">{a.credits}</span></p>)}
          <p className="mt-2 text-xs text-muted">Poster layout, editing and video rendering are free. Failed generations are refunded automatically.</p>
        </Card>
        <Card className="p-5">
          <p className="mb-3 text-sm font-semibold">Credit history</p>
          <div className="max-h-80 overflow-y-auto scrollbar-thin">
            {d.data?.transactions.map((t) => (
              <p key={t.id} className="mb-2 flex justify-between rounded-2xl border border-white bg-white/75 px-4 py-2.5 text-sm dark:border-white/10 dark:bg-white/5"><span>{t.reason} <span className="text-xs text-muted">· {timeAgo(t.created_at)}</span></span><span className={t.amount > 0 ? "text-emerald-600" : "text-muted"}>{t.amount > 0 ? "+" : ""}{t.amount}</span></p>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
