"use client";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Check, ChevronDown, Cpu, KeyRound, Sparkles } from "lucide-react";
import { api, ENGINE_PREFS_KEY } from "@/lib/client";
import type { Engine, EngineKind } from "@/lib/engines";
import { cx } from "@/components/ui";

/**
 * Model picker shown in every creation tool. The choice is saved in this browser and sent with
 * every request (x-ai-engines), so the assistant, campaigns and tools all use the same engine.
 */
type Catalogue = { engines: (Engine & { ready: boolean })[]; defaults: Record<EngineKind, string> };

let cache: Catalogue | null = null;
let loading: Promise<void> | null = null;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

function load(force = false) {
  if (loading && !force) return loading;
  loading = api<Catalogue>("/api/engines").then((c) => { cache = c; emit(); }).catch(() => undefined);
  return loading;
}

function subscribe(l: () => void) {
  listeners.add(l);
  if (!cache) void load();
  return () => listeners.delete(l);
}

export function useEngines() {
  const catalogue = useSyncExternalStore(subscribe, () => cache, () => null);
  const choose = (kind: EngineKind, id: string) => {
    let prefs: Record<string, string> = {};
    try { prefs = JSON.parse(localStorage.getItem(ENGINE_PREFS_KEY) || "{}"); } catch { /* ignore */ }
    prefs[kind] = id;
    localStorage.setItem(ENGINE_PREFS_KEY, JSON.stringify(prefs));
    if (cache) { cache = { ...cache, defaults: { ...cache.defaults, [kind]: id } }; emit(); }
    void load(true);
  };
  const current = (kind: EngineKind) => catalogue?.engines.find((e) => e.id === catalogue.defaults[kind]) ?? null;
  return { catalogue, choose, current };
}

const KIND_LABEL: Record<EngineKind, string> = { text: "Writing AI", image: "Image model", video: "Video model", voice: "Voice model" };

export function EnginePicker({ kind, className, compact, block }: { kind: EngineKind; className?: string; compact?: boolean; block?: boolean }) {
  const { catalogue, choose, current } = useEngines();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const cur = current(kind);

  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent) => { if (!ref.current?.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, [open]);

  const list = catalogue?.engines.filter((e) => e.kind === kind) ?? [];
  return (
    <div ref={ref} className={cx("relative", className)}>
      <button type="button" onClick={() => setOpen((o) => !o)} title={`Choose the ${KIND_LABEL[kind].toLowerCase()}`}
        className={cx("flex max-w-full items-center gap-2 rounded-full border border-[#e4e7f1] bg-white py-1.5 pl-1.5 pr-3 text-left text-[13px] shadow-sm transition hover:border-[#b9cbf7] dark:border-white/10 dark:bg-white/5", block && "w-full")}>
        <span className="grid size-7 shrink-0 place-items-center rounded-full bg-gradient-to-br from-[#5b8def] to-[#9b7bf3] text-white"><Cpu className="size-3.5" /></span>
        <span className={cx("min-w-0", block && "flex-1")}>
          {!compact && <span className="block text-[10.5px] leading-tight text-muted">{KIND_LABEL[kind]}</span>}
          <span className="block truncate leading-tight">{cur ? cur.name : "Loading…"}</span>
        </span>
        {cur?.free && <span className="rounded-full bg-emerald-50 px-1.5 py-0.5 text-[10px] font-medium text-emerald-700 ring-1 ring-emerald-200">Free</span>}
        <ChevronDown className={cx("size-3.5 shrink-0 text-muted transition", open && "rotate-180")} />
      </button>
      {open && (
        <div className="solid-pop absolute left-0 top-[calc(100%+6px)] z-50 w-[340px] max-w-[85vw] rounded-2xl p-1.5">
          <p className="px-2.5 pb-1 pt-1.5 text-[11px] font-medium uppercase tracking-wide text-muted">{KIND_LABEL[kind]}</p>
          {list.map((e) => {
            const active = cur?.id === e.id;
            return (
              <button key={e.id} type="button" disabled={!e.ready} onClick={() => { choose(kind, e.id); setOpen(false); }}
                className={cx("flex w-full items-start gap-2.5 rounded-xl px-2.5 py-2 text-left transition", active ? "bg-[#eef3ff] dark:bg-white/10" : e.ready ? "hover:bg-[#f5f7fc] dark:hover:bg-white/5" : "cursor-not-allowed opacity-55")}>
                <span className={cx("mt-0.5 grid size-8 shrink-0 place-items-center rounded-xl text-[12px] font-semibold", e.free ? "bg-emerald-50 text-emerald-700" : "bg-[#eef3ff] text-[#3d63c9]")}>{e.maker[0]}</span>
                <span className="min-w-0 flex-1">
                  <span className="flex flex-wrap items-center gap-1.5 text-[13.5px]">
                    {e.name}
                    {e.badge && <span className={cx("rounded-full px-1.5 py-0.5 text-[9.5px] font-semibold uppercase tracking-wide", e.free ? "bg-emerald-50 text-emerald-700" : "bg-[#f4efff] text-[#7c5ce0]")}>{e.badge}</span>}
                  </span>
                  <span className="block text-[11.5px] leading-snug text-muted">{e.maker} · {e.blurb}</span>
                  {!e.ready && e.needs && <span className="mt-1 flex items-center gap-1 text-[11px] text-amber-700"><KeyRound className="size-3" />Add {e.needs} to web/.env.local</span>}
                </span>
                {active ? <Check className="mt-1 size-4 shrink-0 text-[#4c74d9]" /> : e.free && e.ready ? <Sparkles className="mt-1 size-3.5 shrink-0 text-emerald-500" /> : null}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
