import { AsyncLocalStorage } from "node:async_hooks";
import { env } from "./config";
import { DEFAULT_ORDER, ENGINES, ENGINE_HEADER, engineById, type Engine, type EngineKind } from "./engines";

/**
 * Which AI engine handles each kind of work for the current request. The browser sends the
 * business's choices in the x-ai-engines header; authed() runs every API handler inside
 * withEngines(), so any agent or job deep in the call stack can ask pickEngine("text").
 */
type Choices = Partial<Record<EngineKind, string>>;
const store = new AsyncLocalStorage<Choices>();

export function choicesFromRequest(req: Request): Choices {
  try {
    const raw = req.headers.get(ENGINE_HEADER);
    if (!raw) return {};
    const o = JSON.parse(raw) as Record<string, unknown>;
    const out: Choices = {};
    for (const k of ["text", "image", "video", "voice"] as EngineKind[]) if (typeof o[k] === "string") out[k] = String(o[k]).slice(0, 40);
    return out;
  } catch {
    return {};
  }
}

export const withEngines = <T>(choices: Choices, fn: () => T) => store.run(choices, fn);

const KEYS: Record<string, () => boolean> = {
  ANTHROPIC_API_KEY: () => env.hasAnthropic,
  GEMINI_API_KEY: () => Boolean(env.geminiKey),
  GROQ_API_KEY: () => Boolean(env.groqKey),
  OPENROUTER_API_KEY: () => Boolean(env.openrouterKey),
  KIE_API_KEY: () => Boolean(env.kieKey),
};

export const engineReady = (e: Engine) => !e.needs || Boolean(KEYS[e.needs]?.());

/** The engine to use: an explicit request, else the business's choice, else the best available. */
export function pickEngine(kind: EngineKind, requested?: string | null): Engine {
  for (const id of [requested, store.getStore()?.[kind]]) {
    const e = engineById(id);
    if (e && e.kind === kind && engineReady(e)) return e;
  }
  for (const id of DEFAULT_ORDER[kind]) {
    const e = engineById(id)!;
    if (engineReady(e)) return e;
  }
  return ENGINES.find((e) => e.kind === kind && e.provider === "demo")!;
}

/** Catalogue with availability, for the pickers. */
export function engineCatalogue() {
  return {
    engines: ENGINES.map((e) => ({ ...e, ready: engineReady(e) })),
    defaults: Object.fromEntries((["text", "image", "video", "voice"] as EngineKind[]).map((k) => [k, pickEngine(k).id])),
  };
}
