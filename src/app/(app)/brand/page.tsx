"use client";
import { useEffect, useState } from "react";
import { Wand2, Upload, Plus, Trash2, Save, Brain, MessageCircle, ShieldCheck, Package } from "lucide-react";
import { api, useApi, uploadFile } from "@/lib/client";
import { useMe } from "@/components/shell";
import { AssetPicker } from "@/components/assets";
import { FONT_OPTIONS } from "@/components/poster/engine";
import { Button, Card, Field, Input, Select, Textarea, PageHeader, Badge, Spinner, useToast } from "@/components/ui";

type Profile = {
  name: string; industry: string; description: string; location: string; address: string; phone: string; whatsapp: string; website: string;
  target_audience: string; language: string; tone: string; platforms: string[]; colors: { primary: string; secondary: string; accent: string };
  fonts: { heading: string; body: string }; logo_url: string | null; onboarding_complete: number;
};
type Product = { id: string; name: string; category: string; price: string; description: string; image_url: string | null };
type Memory = { id: string; kind: string; key: string; value: string; source: string; verified: number };
const PLATFORMS = ["Instagram", "Facebook", "WhatsApp", "YouTube", "LinkedIn", "Google Business"];

export default function BrandPage() {
  const { refresh, me } = useMe();
  const toast = useToast();
  const d = useApi<{ business: Profile; products: Product[]; memory: Memory[]; industries: { id: string; label: string }[] }>("/api/business");
  const [p, setP] = useState<Profile | null>(null);
  const [saving, setSaving] = useState(false);
  const [prod, setProd] = useState({ name: "", category: "", price: "", description: "", image_asset_id: "" as string, image_url: "" });
  const [mem, setMem] = useState({ kind: "fact", key: "", value: "" });
  const [picker, setPicker] = useState(false);
  useEffect(() => { if (d.data) setP(d.data.business); }, [d.data]);
  if (!p || !d.data) return <div className="grid h-64 place-items-center"><Spinner /></div>;
  const set = <K extends keyof Profile>(k: K, v: Profile[K]) => setP({ ...p, [k]: v });

  const save = async () => {
    setSaving(true);
    try {
      await api("/api/business", { method: "PUT", body: { ...p, onboarding_complete: Boolean(p.name && p.description && p.location) } });
      await refresh();
      toast("Business profile saved — every agent now uses it");
    } catch (e) { toast(e instanceof Error ? e.message : "Save failed", "error"); }
    finally { setSaving(false); }
  };
  const uploadLogo = async (f: File | undefined) => {
    if (!f) return;
    const { asset } = await uploadFile(f, { kind: "logo", title: "Logo" });
    await api("/api/business", { method: "PUT", body: { logo_asset_id: asset.id } });
    set("logo_url", asset.url);
    void refresh();
  };
  const addProduct = async () => {
    if (!prod.name) return;
    await api("/api/products", { body: { ...prod, image_asset_id: prod.image_asset_id || null } });
    setProd({ name: "", category: "", price: "", description: "", image_asset_id: "", image_url: "" });
    void d.reload();
  };
  const addMemory = async () => {
    if (!mem.key || !mem.value) return;
    await api("/api/business", { method: "PUT", body: { memory: mem } });
    setMem({ kind: "fact", key: "", value: "" });
    void d.reload();
  };

  return (
    <div className="mx-auto max-w-6xl">
      <PageHeader title="Brand Studio" subtitle="Your permanent business memory — the AI never asks twice" icon={<Wand2 className="size-5" />}
        actions={<><Badge tone={p.onboarding_complete ? "green" : "amber"}>{p.onboarding_complete ? "Profile active" : "Profile incomplete"}</Badge><Button icon={<Save className="size-4" />} loading={saving} onClick={() => void save()}>Save</Button></>} />
      <div className="grid gap-5 lg:grid-cols-[1fr_360px]">
        <div className="space-y-5">
          <Card className="grid gap-3 p-5 md:grid-cols-2">
            <p className="font-semibold md:col-span-2">Business profile</p>
            <Field label="Business name"><Input value={p.name} onChange={(e) => set("name", e.target.value)} /></Field>
            <Field label="Industry"><Select value={p.industry} onChange={(e) => set("industry", e.target.value)}>{d.data.industries.map((i) => <option key={i.id} value={i.id}>{i.label}</option>)}</Select></Field>
            <Field label="What do you sell?" className="md:col-span-2"><Textarea value={p.description} onChange={(e) => set("description", e.target.value)} /></Field>
            <Field label="Area / city"><Input value={p.location} onChange={(e) => set("location", e.target.value)} /></Field>
            <Field label="Full address"><Input value={p.address} onChange={(e) => set("address", e.target.value)} /></Field>
            <Field label="Phone"><Input value={p.phone} onChange={(e) => set("phone", e.target.value)} /></Field>
            <Field label="Website"><Input value={p.website} onChange={(e) => set("website", e.target.value)} /></Field>
            <Field label="Target customers" className="md:col-span-2"><Input value={p.target_audience} onChange={(e) => set("target_audience", e.target.value)} /></Field>
            <Field label="Marketing language"><Input value={p.language} onChange={(e) => set("language", e.target.value)} placeholder="English, Hindi, Telugu…" /></Field>
            <Field label="Brand tone"><Select value={p.tone} onChange={(e) => set("tone", e.target.value)}>{["friendly", "luxury & premium", "traditional", "energetic", "professional", "playful"].map((t) => <option key={t}>{t}</option>)}</Select></Field>
            <Field label="Social platforms" className="md:col-span-2">
              <div className="flex flex-wrap gap-2">{PLATFORMS.map((pl) => (
                <button key={pl} onClick={() => set("platforms", p.platforms.includes(pl) ? p.platforms.filter((x) => x !== pl) : [...p.platforms, pl])} className={`rounded-full border px-3 py-1 text-sm ${p.platforms.includes(pl) ? "border-[#232825] bg-[#232825] text-white dark:border-white dark:bg-white dark:text-[#232825]" : "border-line text-muted hover:border-ink/30"}`}>{pl}</button>
              ))}</div>
            </Field>
          </Card>

          <Card className="p-5">
            <p className="mb-3 flex items-center gap-2 font-semibold"><Package className="size-4" /> Products & photography</p>
            <div className="grid gap-2 md:grid-cols-[80px_1fr_1fr_120px_auto]">
              <button onClick={() => setPicker(true)} className="grid h-10 place-items-center overflow-hidden rounded-xl border border-dashed border-line text-muted">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                {prod.image_url ? <img src={prod.image_url} alt="" className="h-full w-full object-cover" /> : <Upload className="size-4" />}
              </button>
              <Input placeholder="Product name" value={prod.name} onChange={(e) => setProd({ ...prod, name: e.target.value })} />
              <Input placeholder="Category" value={prod.category} onChange={(e) => setProd({ ...prod, category: e.target.value })} />
              <Input placeholder="Price (optional)" value={prod.price} onChange={(e) => setProd({ ...prod, price: e.target.value })} />
              <Button icon={<Plus className="size-4" />} onClick={() => void addProduct()}>Add</Button>
            </div>
            <div className="mt-4 grid gap-3 sm:grid-cols-2 md:grid-cols-3">
              {d.data.products.map((x) => (
                <div key={x.id} className="group flex items-center gap-3 rounded-xl border border-line p-2">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <div className="size-12 shrink-0 overflow-hidden rounded-lg bg-panel-2">{x.image_url && <img src={x.image_url} alt="" className="h-full w-full object-cover" />}</div>
                  <div className="min-w-0 flex-1"><p className="truncate text-sm font-medium">{x.name}</p><p className="truncate text-xs text-muted">{[x.category, x.price].filter(Boolean).join(" · ")}</p></div>
                  <button onClick={async () => { await api(`/api/products/${x.id}`, { method: "DELETE" }); void d.reload(); }} className="hidden text-muted hover:text-red-500 group-hover:block"><Trash2 className="size-4" /></button>
                </div>
              ))}
            </div>
          </Card>

          <Card className="p-5">
            <p className="mb-1 flex items-center gap-2 font-semibold"><Brain className="size-4" /> Business memory</p>
            <p className="mb-3 text-sm text-muted">Verified facts your AI team may use: standing offers, policies, timings, USPs. The AI never invents prices or offers that aren&apos;t here or confirmed in chat.</p>
            <div className="grid gap-2 md:grid-cols-[140px_1fr_2fr_auto]">
              <Select value={mem.kind} onChange={(e) => setMem({ ...mem, kind: e.target.value })}>{["fact", "offer", "policy", "timing", "usp", "preference"].map((k) => <option key={k}>{k}</option>)}</Select>
              <Input placeholder="Label (e.g. Store timings)" value={mem.key} onChange={(e) => setMem({ ...mem, key: e.target.value })} />
              <Input placeholder="Value (e.g. 10am–9pm, closed Tuesday)" value={mem.value} onChange={(e) => setMem({ ...mem, value: e.target.value })} />
              <Button icon={<Plus className="size-4" />} onClick={() => void addMemory()}>Add</Button>
            </div>
            <ul className="mt-4 divide-y divide-line">
              {d.data.memory.map((m) => (
                <li key={m.id} className="group flex items-center justify-between gap-3 py-2 text-sm">
                  <span><Badge tone="violet">{m.kind}</Badge> <b>{m.key}:</b> {m.value} {m.verified ? <ShieldCheck className="inline size-3.5 text-emerald-500" /> : null}<span className="ml-2 text-xs text-muted">from {m.source}</span></span>
                  <button onClick={async () => { await api("/api/business", { method: "PUT", body: { memory: { delete: m.id } } }); void d.reload(); }} className="hidden text-muted hover:text-red-500 group-hover:block"><Trash2 className="size-4" /></button>
                </li>
              ))}
            </ul>
          </Card>
        </div>

        <div className="space-y-5">
          <Card className="p-5">
            <p className="mb-3 font-semibold">Logo</p>
            <label className="grid h-32 cursor-pointer place-items-center overflow-hidden rounded-xl border border-dashed border-line bg-panel-2">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              {p.logo_url ? <img src={p.logo_url} alt="logo" className="max-h-28 object-contain" /> : <span className="flex flex-col items-center gap-1 text-sm text-muted"><Upload className="size-5" /> Upload logo (PNG with transparency)</span>}
              <input type="file" accept="image/*" className="hidden" onChange={(e) => void uploadLogo(e.target.files?.[0])} />
            </label>
          </Card>
          <Card className="space-y-3 p-5">
            <p className="font-semibold">Brand colours & fonts</p>
            {(["primary", "secondary", "accent"] as const).map((k) => (
              <label key={k} className="flex items-center justify-between rounded-xl border border-line px-3 py-2 text-sm capitalize">{k}
                <span className="flex items-center gap-2"><span className="font-mono text-xs text-muted">{p.colors[k]}</span><input type="color" value={p.colors[k]} onChange={(e) => set("colors", { ...p.colors, [k]: e.target.value })} className="size-7 cursor-pointer rounded border-0 bg-transparent" /></span>
              </label>
            ))}
            <Field label="Heading font"><Select value={p.fonts.heading} onChange={(e) => set("fonts", { ...p.fonts, heading: e.target.value })}>{FONT_OPTIONS.map((f) => <option key={f}>{f}</option>)}</Select></Field>
            <Field label="Body font"><Select value={p.fonts.body} onChange={(e) => set("fonts", { ...p.fonts, body: e.target.value })}>{FONT_OPTIONS.map((f) => <option key={f}>{f}</option>)}</Select></Field>
            <div className="rounded-xl p-4 text-white" style={{ background: `linear-gradient(135deg, ${p.colors.secondary}, ${p.colors.primary})` }}>
              <p style={{ fontFamily: `var(--font-${p.fonts.heading === "Playfair Display" ? "playfair" : p.fonts.heading.split(" ")[0].toLowerCase()})` }} className="text-xl font-bold">{p.name || "Your Brand"}</p>
              <p className="text-sm opacity-80">Preview</p>
              <span className="mt-2 inline-block rounded-full px-3 py-1 text-xs font-bold text-black" style={{ background: p.colors.accent }}>Offer badge</span>
            </div>
          </Card>
          <Card id="whatsapp" className="space-y-3 p-5">
            <p className="flex items-center gap-2 font-semibold"><MessageCircle className="size-4 text-emerald-500" /> WhatsApp assistant</p>
            <p className="text-sm text-muted">Send product photos, offers and instructions to your AI on WhatsApp. Add the number you&apos;ll message from:</p>
            <Input placeholder="+91 98480 00000" value={p.whatsapp} onChange={(e) => set("whatsapp", e.target.value)} />
            <Badge tone={me.providers.whatsapp === "cloud-api" ? "green" : "amber"}>{me.providers.whatsapp === "cloud-api" ? "WhatsApp Cloud API connected" : "Platform WhatsApp number not configured yet"}</Badge>
          </Card>
        </div>
      </div>
      <AssetPicker open={picker} onClose={() => setPicker(false)} title="Product photo" onPick={(a) => a[0] && setProd({ ...prod, image_asset_id: a[0].id, image_url: a[0].url })} />
    </div>
  );
}
