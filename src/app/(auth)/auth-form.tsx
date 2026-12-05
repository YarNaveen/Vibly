"use client";
import Link from "next/link";
import { useState, type CSSProperties } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowUpRight, Eye, EyeOff, Loader2, ShieldCheck, Sparkles, Languages } from "lucide-react";
import { api } from "@/lib/client";
import { Poster } from "../landing";

const inputCls = "h-[52px] w-full rounded-full border border-[var(--l-line)] bg-white px-5 text-[15px] text-[var(--l-ink)] outline-none transition placeholder:text-[#9a9e9b] hover:border-[#bdbbb6] focus:border-[var(--l-ink)] focus:ring-4 focus:ring-black/5";

export function AuthForm({ mode }: { mode: "login" | "signup" }) {
  const router = useRouter();
  const params = useSearchParams();
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [show, setShow] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const login = mode === "login";

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      await api(`/api/auth/${mode}`, { body: form });
      router.push(login ? params.get("next") || "/home" : "/assistant?welcome=1");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
      setLoading(false);
    }
  };

  return (
    <div className="landing grid min-h-screen gap-3 p-3 lg:grid-cols-[1fr_1.05fr]">
      {/* ---------------- Form ---------------- */}
      <div className="flex flex-col px-5 py-6 sm:px-12 lg:px-16">
        <div className="flex items-center justify-between">
          <Link href="/" className="text-[28px] font-semibold tracking-[-0.04em]">NFC Marketing Mitra</Link>
          <Link href={login ? "/signup" : "/login"} className="rounded-full bg-[var(--l-soft)] px-4 py-2 text-[14px] font-medium transition hover:bg-[var(--l-line)]">
            {login ? "Create account" : "Sign in"}
          </Link>
        </div>

        <div className="my-auto w-full max-w-[440px] py-12">
          <p className="page-in flex items-center gap-3 text-sm font-medium text-[var(--l-body)]"><span className="h-px w-10 bg-[var(--l-body)]" />{login ? "Welcome back" : "Get started free"}</p>
          <h1 className="page-in mt-5 text-[44px] font-medium leading-[1.05] tracking-[-0.03em] md:text-[56px]" style={{ animationDelay: "60ms" }}>
            {login ? <>Sign in to your<br />workspace</> : <>Start your AI<br />marketing</>}
          </h1>
          <p className="page-in mt-4 text-[17px] leading-relaxed text-[var(--l-body)]" style={{ animationDelay: "120ms" }}>
            {login ? "Pick up where you left off with your campaigns, posters and videos." : "Create your account and get 50 free credits to make your first campaign."}
          </p>

          <form onSubmit={submit} className="page-in mt-9 space-y-3" style={{ animationDelay: "180ms" }}>
            {!login && (
              <label className="block">
                <span className="mb-1.5 block pl-5 text-[13px] font-medium">Your name</span>
                <input className={inputCls} required autoComplete="name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Priya Sharma" />
              </label>
            )}
            <label className="block">
              <span className="mb-1.5 block pl-5 text-[13px] font-medium">Email</span>
              <input className={inputCls} required type="email" autoComplete="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="you@business.com" />
            </label>
            <label className="block">
              <span className="mb-1.5 flex justify-between px-5 text-[13px] font-medium">Password{!login && <span className="font-normal text-[var(--l-body)]">At least 8 characters</span>}</span>
              <span className="relative block">
                <input className={`${inputCls} pr-14`} required type={show ? "text" : "password"} autoComplete={login ? "current-password" : "new-password"} minLength={login ? 1 : 8} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} placeholder="••••••••" />
                <button type="button" onClick={() => setShow((v) => !v)} className="absolute right-2 top-1/2 grid size-10 -translate-y-1/2 place-items-center rounded-full text-[var(--l-body)] hover:bg-[var(--l-bg)]" aria-label={show ? "Hide password" : "Show password"}>
                  {show ? <EyeOff className="size-[18px]" /> : <Eye className="size-[18px]" />}
                </button>
              </span>
            </label>
            {error && <p className="rounded-2xl bg-rose-50 px-5 py-3 text-sm text-rose-700">{error}</p>}
            <button type="submit" disabled={loading} className="group mt-3 flex h-[56px] w-full items-center justify-between rounded-full bg-[var(--l-accent)] pl-7 pr-2 text-[16px] font-medium text-white transition hover:-translate-y-0.5 hover:shadow-lg hover:shadow-rose-600/25 disabled:opacity-70">
              {login ? "Sign in" : "Create account"}
              <span className="grid size-10 place-items-center rounded-full bg-white/25 transition duration-300 group-hover:rotate-45">
                {loading ? <Loader2 className="size-5 animate-spin" /> : <ArrowUpRight className="size-5" />}
              </span>
            </button>
          </form>

          <p className="mt-7 text-center text-[15px] text-[var(--l-body)]">
            {login ? <>New to NFC Marketing Mitra? <Link className="font-semibold text-[var(--l-ink)] underline-offset-4 hover:underline" href="/signup">Create an account</Link></> : <>Already have an account? <Link className="font-semibold text-[var(--l-ink)] underline-offset-4 hover:underline" href="/login">Sign in</Link></>}
          </p>
        </div>

        <p className="text-[13px] text-[var(--l-body)]">AI-generated content is always reviewed and approved by you before publishing.</p>
      </div>

      {/* ---------------- Visual ---------------- */}
      <div className="relative hidden overflow-hidden rounded-3xl bg-[#232825] text-white lg:block">
        <div className="absolute inset-0 flex gap-3 p-3 opacity-90">
          {[0, 1, 2].map((col) => (
            <div key={col} className="flex-1 overflow-hidden rounded-2xl">
              <div className="flex flex-col gap-3" style={{ animation: `marquee-y ${36 + col * 9}s linear infinite ${col === 1 ? "reverse" : ""}` }}>
                {[0, 1, 2, 3, 0, 1, 2, 3].map((k, i) => <Poster key={i} i={k * 2 + col} format={(k + col) % 2 ? "4:5" : "9:16"} video={(k + col) % 3 === 0} />)}
              </div>
            </div>
          ))}
        </div>
        <div className="absolute inset-0 bg-gradient-to-t from-[#232825] via-[#232825]/55 to-[#232825]/10" />
        <div className="absolute inset-x-0 bottom-0 p-10 xl:p-14">
          <p className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-1.5 text-[13px] backdrop-blur">
            <span className="pulse-dot size-2 rounded-full bg-[var(--l-green)]" /> Your AI marketing team is online
          </p>
          <p className="mt-5 max-w-[520px] text-[40px] font-medium leading-[1.08] tracking-[-0.03em] xl:text-[48px]">Posters & videos that bring customers to your shop</p>
          <div className="mt-8 grid max-w-[560px] grid-cols-3 gap-2">
            {[{ i: Sparkles, t: "8 AI specialists" }, { i: ShieldCheck, t: "Never invents prices" }, { i: Languages, t: "Your language" }].map((f, k) => (
              <div key={f.t} className="page-in rounded-2xl bg-white/10 p-4 backdrop-blur" style={{ animationDelay: `${300 + k * 100}ms` } as CSSProperties}>
                <f.i className="size-5 text-white/80" />
                <p className="mt-3 text-[14px] font-medium leading-tight">{f.t}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
