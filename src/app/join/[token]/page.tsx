"use client";
import Link from "next/link";
import { use, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowUpRight, Eye, EyeOff, Loader2, Plus, X } from "lucide-react";
import { api, useApi } from "@/lib/client";
import { INDUSTRIES } from "@/lib/playbooks";

type PublicLead = { lead: { name: string; category: string; industry: string; area: string; address: string; phone: string; email: string; status: string; demo: boolean }; company: string };
type Product = { name: string; price: string; description: string };

const inputCls = "h-[50px] w-full rounded-2xl border border-[var(--l-line)] bg-white px-4 text-[15px] outline-none transition placeholder:text-[#9a9e9b] focus:border-[var(--l-ink)] focus:ring-4 focus:ring-black/5";
const STEPS = ["Your business", "What you sell", "Your account"];

export default function JoinPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = use(params);
  const d = useApi<PublicLead>(`/api/public/lead/${token}`);
  const l = d.data?.lead;
  if (d.error) return <Frame><p className="py-24 text-center text-lg">This link is no longer valid.</p></Frame>;
  if (!l) return <Frame><div className="grid h-[60vh] place-items-center"><Loader2 className="size-6 animate-spin" /></div></Frame>;
  if (l.status === "onboarded") return <Frame><div className="py-24 text-center"><p className="text-2xl font-medium">You&apos;re already set up 🎉</p><Link href="/login" className="mt-4 inline-block font-medium underline">Sign in</Link></div></Frame>;
  return <JoinForm token={token} lead={l} company={d.data?.company || "NFC Marketing Mitra"} />;
}

function JoinForm({ token, lead: l, company }: { token: string; lead: PublicLead["lead"]; company: string }) {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  // Prefilled from what we found publicly; the owner can change everything.
  const [f, setF] = useState({
    businessName: l.name, industry: l.industry || "general", description: "", location: l.area, address: l.address, phone: l.phone, whatsapp: l.phone, language: "English",
    offer: "", hours: "", special: "", audience: "", ownerName: "", email: l.email, password: "", consent: false,
  });
  const [products, setProducts] = useState<Product[]>([{ name: "", price: "", description: "" }]);
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => setF({ ...f, [k]: e.target.value });

  const next = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (step < 2) return setStep(step + 1);
    void submit();
  };
  const submit = async () => {
    setBusy(true);
    try {
      const r = await api<{ next: string }>(`/api/join/${token}`, { body: { ...f, products: products.filter((p) => p.name.trim()) } });
      router.push(r.next);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
      setBusy(false);
    }
  };

  return (
    <Frame>
      <div className="mx-auto max-w-[640px] px-5 pb-20">
        <p className="text-sm font-medium text-[var(--l-body)]">Step {step + 1} of 3 · {STEPS[step]}</p>
        <div className="mt-3 flex gap-1.5">{STEPS.map((_, i) => <span key={i} className={`h-1.5 flex-1 rounded-full transition ${i <= step ? "bg-[var(--l-ink)]" : "bg-[var(--l-line)]"}`} />)}</div>
        <h1 className="mt-8 text-[36px] font-medium leading-[1.08] tracking-[-0.03em] sm:text-[44px]">
          {step === 0 ? "Tell us about your business" : step === 1 ? "What do you sell?" : "Create your account"}
        </h1>
        <p className="mt-3 text-[16px] text-[var(--l-body)]">
          {step === 0 ? "We use this on your posters, videos and website." : step === 1 ? "Add your main products or services. Only what you write here is used: we never make up prices or offers." : "You'll use this to see, edit and approve everything we make."}
        </p>

        <form onSubmit={next} className="mt-8 space-y-4">
          {step === 0 && (
            <>
              <L t="Business name"><input className={inputCls} required value={f.businessName} onChange={set("businessName")} /></L>
              <L t="Type of business">
                <select className={inputCls} value={f.industry} onChange={set("industry")}>{INDUSTRIES.map((i) => <option key={i.id} value={i.id}>{i.label}</option>)}</select>
              </L>
              <L t="Describe your business in a few lines"><textarea className={`${inputCls} h-28 py-3`} required value={f.description} onChange={set("description")} placeholder="e.g. Family-run sweet shop since 1998, famous for ghee mysore pak and fresh snacks." /></L>
              <div className="grid gap-4 sm:grid-cols-2">
                <L t="Area / city"><input className={inputCls} required value={f.location} onChange={set("location")} /></L>
                <L t="Language for your posters">
                  <select className={inputCls} value={f.language} onChange={set("language")}>{["English", "Telugu", "Hindi", "Tamil", "Kannada", "Malayalam", "Marathi", "Bengali"].map((x) => <option key={x}>{x}</option>)}</select>
                </L>
              </div>
              <L t="Full address"><input className={inputCls} value={f.address} onChange={set("address")} /></L>
              <div className="grid gap-4 sm:grid-cols-2">
                <L t="Phone"><input className={inputCls} value={f.phone} onChange={set("phone")} /></L>
                <L t="WhatsApp number"><input className={inputCls} value={f.whatsapp} onChange={set("whatsapp")} /></L>
              </div>
            </>
          )}

          {step === 1 && (
            <>
              <div className="space-y-2">
                {products.map((p, i) => (
                  <div key={i} className="rounded-2xl bg-white p-3">
                    <div className="flex gap-2">
                      <input className={`${inputCls} h-11`} placeholder="Product or service" value={p.name} onChange={(e) => setProducts(products.map((x, k) => (k === i ? { ...x, name: e.target.value } : x)))} />
                      <input className={`${inputCls} h-11 w-32`} placeholder="Price (opt.)" value={p.price} onChange={(e) => setProducts(products.map((x, k) => (k === i ? { ...x, price: e.target.value } : x)))} />
                      {products.length > 1 && <button type="button" onClick={() => setProducts(products.filter((_, k) => k !== i))} className="grid size-11 shrink-0 place-items-center rounded-2xl hover:bg-[var(--l-bg)]" aria-label="Remove"><X className="size-4" /></button>}
                    </div>
                    <input className={`${inputCls} mt-2 h-10 text-[14px]`} placeholder="Short description (optional)" value={p.description} onChange={(e) => setProducts(products.map((x, k) => (k === i ? { ...x, description: e.target.value } : x)))} />
                  </div>
                ))}
                {products.length < 30 && <button type="button" onClick={() => setProducts([...products, { name: "", price: "", description: "" }])} className="flex items-center gap-1.5 rounded-full bg-white px-4 py-2 text-[14px] font-medium"><Plus className="size-4" />Add another</button>}
              </div>
              <L t="Any current offer? (optional)"><input className={inputCls} value={f.offer} onChange={set("offer")} placeholder="e.g. 10% off on orders above ₹999 this month" /></L>
              <div className="grid gap-4 sm:grid-cols-2">
                <L t="Opening hours (optional)"><input className={inputCls} value={f.hours} onChange={set("hours")} placeholder="Mon–Sat, 10am–9pm" /></L>
                <L t="Your customers (optional)"><input className={inputCls} value={f.audience} onChange={set("audience")} placeholder="Families, students…" /></L>
              </div>
              <L t="What makes you special? (optional)"><textarea className={`${inputCls} h-24 py-3`} value={f.special} onChange={set("special")} /></L>
            </>
          )}

          {step === 2 && (
            <>
              <L t="Your name"><input className={inputCls} required autoComplete="name" value={f.ownerName} onChange={set("ownerName")} /></L>
              <L t="Email"><input className={inputCls} required type="email" autoComplete="email" value={f.email} onChange={set("email")} /></L>
              <L t="Password (at least 8 characters)">
                <span className="relative block">
                  <input className={`${inputCls} pr-12`} required minLength={8} type={show ? "text" : "password"} autoComplete="new-password" value={f.password} onChange={set("password")} />
                  <button type="button" onClick={() => setShow(!show)} className="absolute right-2 top-1/2 grid size-9 -translate-y-1/2 place-items-center rounded-full" aria-label={show ? "Hide password" : "Show password"}>{show ? <EyeOff className="size-4" /> : <Eye className="size-4" />}</button>
                </span>
              </L>
              <label className="flex items-start gap-3 rounded-2xl bg-white p-4 text-[14px] leading-relaxed">
                <input type="checkbox" className="mt-1 size-4 accent-[#232825]" checked={f.consent} onChange={(e) => setF({ ...f, consent: e.target.checked })} required />
                <span>I agree to the terms and allow {company} to create marketing content for my business using the details and media I provide. Nothing is published without my approval.</span>
              </label>
            </>
          )}

          {error && <p className="rounded-2xl bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}{/sign in/i.test(error) && <> <Link href="/login" className="font-semibold underline">Sign in</Link></>}</p>}

          <div className="flex items-center gap-3 pt-2">
            {step > 0 && <button type="button" onClick={() => setStep(step - 1)} className="grid size-[56px] shrink-0 place-items-center rounded-full bg-white" aria-label="Back"><ArrowLeft className="size-5" /></button>}
            <button type="submit" disabled={busy} className="group flex h-[56px] flex-1 items-center justify-between rounded-full bg-[var(--l-accent)] pl-7 pr-2 text-[16px] font-medium text-white transition hover:-translate-y-0.5 disabled:opacity-60">
              {step < 2 ? "Continue" : "Create my workspace"}
              <span className="grid size-10 place-items-center rounded-full bg-white/25 transition duration-300 group-hover:rotate-45">{busy ? <Loader2 className="size-5 animate-spin" /> : <ArrowUpRight className="size-5" />}</span>
            </button>
          </div>
        </form>
      </div>
    </Frame>
  );
}

function L({ t, children }: { t: string; children: React.ReactNode }) {
  return <label className="block"><span className="mb-1.5 block pl-1 text-[13px] font-medium">{t}</span>{children}</label>;
}

function Frame({ children }: { children: React.ReactNode }) {
  return (
    <div className="landing min-h-screen">
      <header className="mx-auto flex max-w-[640px] items-center justify-between px-5 py-6">
        <Link href="/" className="text-[26px] font-semibold tracking-[-0.04em]">NFC Marketing Mitra</Link>
        <Link href="/login" className="rounded-full bg-[var(--l-soft)] px-4 py-2 text-[14px] font-medium">Sign in</Link>
      </header>
      {children}
    </div>
  );
}
