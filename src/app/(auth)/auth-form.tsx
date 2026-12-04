"use client";
import Link from "next/link";
import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { api } from "@/lib/client";
import { Button, Input, Field } from "@/components/ui";
import { Logo } from "@/components/shell";

export function AuthForm({ mode }: { mode: "login" | "signup" }) {
  const router = useRouter();
  const params = useSearchParams();
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      await api(`/api/auth/${mode}`, { body: form });
      router.push(mode === "signup" ? "/assistant?welcome=1" : params.get("next") || "/home");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
      setLoading(false);
    }
  };
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="flex flex-col justify-center px-8 py-12 sm:px-16">
        <Link href="/" className="mb-10"><Logo name="MarketMitra" /></Link>
        <h1 className="font-display text-3xl font-bold tracking-tight">{mode === "login" ? "Welcome back" : "Start your AI marketing"}</h1>
        <p className="mt-2 text-muted">{mode === "login" ? "Sign in to your marketing workspace." : "Create your account — you get free credits to try your first campaign."}</p>
        <form onSubmit={submit} className="mt-8 max-w-sm space-y-4">
          {mode === "signup" && <Field label="Your name"><Input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Priya Sharma" /></Field>}
          <Field label="Email"><Input required type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="you@business.com" /></Field>
          <Field label="Password" hint={mode === "signup" ? "At least 8 characters" : undefined}><Input required type="password" minLength={mode === "signup" ? 8 : 1} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} /></Field>
          {error && <p className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-600 dark:bg-red-500/10">{error}</p>}
          <Button type="submit" loading={loading} className="w-full" size="lg">{mode === "login" ? "Sign in" : "Create account"}</Button>
        </form>
        <p className="mt-6 text-sm text-muted">
          {mode === "login" ? <>New here? <Link className="font-medium text-brand" href="/signup">Create an account</Link></> : <>Already have an account? <Link className="font-medium text-brand" href="/login">Sign in</Link></>}
        </p>
      </div>
      <div className="relative hidden overflow-hidden bg-[#0b0712] lg:block">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,#ec489955,transparent_50%),radial-gradient(circle_at_70%_80%,#7c3aed55,transparent_50%)]" />
        <div className="relative flex h-full flex-col justify-end p-14 text-white">
          <p className="font-display text-4xl font-bold leading-tight">Your business.<br />Your AI marketing team.</p>
          <p className="mt-4 max-w-md text-white/70">Videos, posters, captions and a full content calendar — planned and produced by AI specialists that know your brand.</p>
        </div>
      </div>
    </div>
  );
}
