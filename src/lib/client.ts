"use client";
import { useCallback, useEffect, useRef, useState } from "react";

/** Browser-side API helper. Throws ApiError with the server's message. */
export class ApiError extends Error {
  constructor(public status: number, message: string, public data?: unknown) {
    super(message);
  }
}

/** AI engine choices (writing, images, video, voice) saved in this browser and sent with every request. */
export const ENGINE_PREFS_KEY = "ai:engines";
function engineHeader(): Record<string, string> {
  if (typeof window === "undefined") return {};
  const v = localStorage.getItem(ENGINE_PREFS_KEY);
  return v ? { "x-ai-engines": v } : {};
}

export async function api<T = unknown>(path: string, opts: { method?: string; body?: unknown; form?: FormData } = {}): Promise<T> {
  if (process.env.NEXT_PUBLIC_STATIC_DEMO === "1") {
    // Static web preview (GitHub Pages): no server, so an in-browser demo backend answers.
    const { demoApi, DemoError } = await import("@/demo/backend");
    try {
      return await demoApi<T>(path, opts);
    } catch (e) {
      if (e instanceof DemoError) throw new ApiError(e.status, e.message);
      throw e;
    }
  }
  const res = await fetch(path, {
    method: opts.method || (opts.body || opts.form ? "POST" : "GET"),
    headers: { ...engineHeader(), ...(opts.form ? {} : opts.body ? { "Content-Type": "application/json" } : {}) },
    body: opts.form ?? (opts.body ? JSON.stringify(opts.body) : undefined),
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) {
    if (res.status === 401 && typeof window !== "undefined" && !location.pathname.startsWith("/login")) location.href = "/login?next=" + encodeURIComponent(location.pathname);
    throw new ApiError(res.status, json.error || `Request failed (${res.status})`, json.data);
  }
  return json as T;
}

export function useApi<T>(path: string | null) {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(Boolean(path));
  const pathRef = useRef(path);
  pathRef.current = path;
  const reload = useCallback(async () => {
    if (!pathRef.current) return;
    setLoading(true);
    try {
      setData(await api<T>(pathRef.current));
      setError(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setLoading(false);
    }
  }, []);
  useEffect(() => {
    if (path) void reload();
  }, [path, reload]);
  return { data, error, loading, reload, setData };
}

export async function uploadFile(file: Blob, opts: { kind?: string; title?: string; campaignId?: string | null; meta?: unknown; width?: number; height?: number; duration?: number; filename?: string } = {}) {
  const form = new FormData();
  form.append("file", file, opts.filename || (file instanceof File ? file.name : "file"));
  form.append("kind", opts.kind || "upload");
  if (opts.title) form.append("title", opts.title);
  if (opts.campaignId) form.append("campaignId", opts.campaignId);
  if (opts.meta) form.append("meta", JSON.stringify(opts.meta));
  if (opts.width) form.append("width", String(opts.width));
  if (opts.height) form.append("height", String(opts.height));
  if (opts.duration) form.append("duration", String(opts.duration));
  return api<{ asset: AssetView }>("/api/uploads", { form });
}

/** Poll a generation job until it finishes. */
export async function waitForJob(jobId: string, onUpdate?: (j: JobView) => void, timeoutMs = 20 * 60 * 1000): Promise<JobView> {
  const start = Date.now();
  let delay = 2500;
  for (;;) {
    const { job } = await api<{ job: JobView }>(`/api/jobs/${jobId}`);
    onUpdate?.(job);
    if (job.status === "succeeded" || job.status === "failed") return job;
    if (Date.now() - start > timeoutMs) throw new Error("Generation is taking longer than expected. Check Library later.");
    await new Promise((r) => setTimeout(r, delay));
    delay = Math.min(delay * 1.4, 10000);
  }
}

export type AssetView = {
  id: string; kind: string; title: string; url: string; mime: string; width: number | null; height: number | null; duration: number | null;
  status: string; is_public: number; campaign_id: string | null; created_at: string; meta: Record<string, unknown>;
};
export type JobView = {
  id: string; type: string; provider: string; model: string; status: "queued" | "running" | "succeeded" | "failed"; error: string | null;
  credits_charged: number; cost_usd: number; input: Record<string, unknown>; output: Record<string, unknown>; asset: AssetView | null; created_at: string;
};
export type Brief = {
  title: string; goal: string; occasion: string; products: string; offer: string; offer_terms: string; price: string; audience: string; language: string;
  style: string; platforms: string[]; deliverables: { type: "poster" | "story" | "video" | "caption"; count: number; format: string; duration: number }[]; notes: string;
};
export type Me = {
  user: { id: string; email: string; name: string; role: string; credits: number; plan: string };
  appName: string;
  providers: Record<string, string>;
  business: {
    id: string; name: string; industry: string; description: string; location: string; address: string; phone: string; whatsapp: string; website: string;
    target_audience: string; language: string; tone: string; platforms: string[]; colors: { primary: string; secondary: string; accent: string };
    fonts: { heading: string; body: string }; logo_url: string | null; logo_asset_id: string | null; onboarding_complete: number;
  };
};

export const timeAgo = (iso: string) => {
  const s = (Date.now() - new Date(iso).getTime()) / 1000;
  if (s < 60) return "just now";
  if (s < 3600) return `${Math.floor(s / 60)}m ago`;
  if (s < 86400) return `${Math.floor(s / 3600)}h ago`;
  return `${Math.floor(s / 86400)}d ago`;
};

export function download(url: string, filename: string) {
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
}
