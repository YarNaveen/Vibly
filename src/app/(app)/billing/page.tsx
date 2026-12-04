"use client";
import Script from "next/script";
import { useState } from "react";
import { CreditCard, Check, Coins } from "lucide-react";
import { api, useApi, timeAgo } from "@/lib/client";
import { useMe } from "@/components/shell";
import { Button, Card, PageHeader, Badge, cx, useToast } from "@/components/ui";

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
        key: r.keyId, amount: r.order!.amount, currency: r.order!.currency, order_id: r.order!.id, name: "MarketMitra AI", description: p.name,
        prefill: { name: r.user?.name, email: r.user?.email }, theme: { color: "#ec4899" },
        handler: async (resp: Record<string, string>) => { await api("/api/billing/verify", { body: resp }); toast("Payment successful — credits added"); void d.reload(); void refresh(); },
      }).open();
    } catch (e) { toast(e instanceof Error ? e.message : "Checkout failed", "error"); }
    finally { setBusy(null); }
  };
  return (
    <div className="mx-auto max-w-6xl">
      <Script src="https://checkout.razorpay.com/v1/checkout.js" strategy="lazyOnload" />
      <PageHeader title="Billing & credits" subtitle="Predictable packages — every generation shows its credit cost upfront" icon={<CreditCard className="size-5" />}
        actions={d.data && <><Badge tone="amber"><Coins className="size-3" /> {d.data.balance} credits</Badge><Badge tone="violet">Plan: {d.data.plan}</Badge>{d.data.mode === "demo" && <Badge tone="red">Demo payments</Badge>}</>} />
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {d.data?.packages.map((p) => (
          <Card key={p.id} className={cx("flex flex-col p-5", p.popular && "border-brand ring-2 ring-brand/20")}>
            <div className="flex items-center justify-between"><p className="font-semibold">{p.name}</p>{p.popular && <Badge tone="pink">Popular</Badge>}</div>
            <p className="mt-3 font-display text-3xl font-extrabold">{p.priceInr ? `₹${p.priceInr.toLocaleString("en-IN")}` : "Custom"}</p>
            <p className="text-xs text-muted">{p.period}{p.credits ? ` · ${p.credits} credits` : ""}</p>
            <ul className="mt-4 flex-1 space-y-1.5 text-sm">{p.features.map((f) => <li key={f} className="flex gap-2"><Check className="mt-0.5 size-4 shrink-0 text-emerald-500" />{f}</li>)}</ul>
            <Button className="mt-5" variant={p.popular ? "primary" : "secondary"} loading={busy === p.id} onClick={() => void buy(p)}>{p.priceInr ? (d.data?.plan === p.id ? "Buy again" : "Choose") : "Contact us"}</Button>
          </Card>
        ))}
      </div>
      <div className="mt-6 grid gap-5 lg:grid-cols-[1fr_1.4fr]">
        <Card className="p-5">
          <p className="mb-3 text-sm font-semibold">Credit costs</p>
          {d.data && Object.values(d.data.actionCosts).map((a) => <p key={a.label} className="flex justify-between border-b border-line py-1.5 text-sm last:border-0"><span>{a.label}</span><span className="font-medium">{a.credits}</span></p>)}
          <p className="mt-2 text-xs text-muted">Poster layout, editing and video rendering are free. Failed generations are refunded automatically.</p>
        </Card>
        <Card className="p-5">
          <p className="mb-3 text-sm font-semibold">Credit history</p>
          <div className="max-h-80 overflow-y-auto scrollbar-thin">
            {d.data?.transactions.map((t) => (
              <p key={t.id} className="flex justify-between border-b border-line py-1.5 text-sm last:border-0"><span>{t.reason} <span className="text-xs text-muted">· {timeAgo(t.created_at)}</span></span><span className={t.amount > 0 ? "text-emerald-600" : "text-muted"}>{t.amount > 0 ? "+" : ""}{t.amount}</span></p>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
