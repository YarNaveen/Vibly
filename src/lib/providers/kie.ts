import { env } from "../config";

/**
 * kie.ai unified Market API (docs.kie.ai/market/quickstart).
 * - POST /api/v1/jobs/createTask { model, input, callBackUrl? } -> { code, msg, data: { taskId } }
 * - GET  /api/v1/jobs/recordInfo?taskId= -> data.state: waiting|queuing|generating|success|fail,
 *   data.resultJson is a JSON string with resultUrls, data.creditsConsumed.
 * Errors come back HTTP 200 with a non-200 body `code`.
 */
type KieEnvelope<T> = { code: number; msg: string; data: T };

async function call<T>(pathname: string, init?: RequestInit): Promise<T> {
  const res = await fetch(env.kieBase + pathname, {
    ...init,
    headers: { Authorization: `Bearer ${env.kieKey}`, "Content-Type": "application/json", ...(init?.headers || {}) },
  });
  const json = (await res.json().catch(() => null)) as KieEnvelope<T> | null;
  if (!json) throw new Error(`kie.ai returned HTTP ${res.status}`);
  if (json.code !== 200) {
    const hint: Record<number, string> = { 401: "invalid API key", 402: "insufficient kie.ai credits", 422: "invalid input", 429: "rate limited", 501: "generation failed" };
    throw new Error(`kie.ai error ${json.code}${hint[json.code] ? ` (${hint[json.code]})` : ""}: ${json.msg}`);
  }
  return json.data;
}

export async function kieCreateTask(model: string, input: Record<string, unknown>): Promise<string> {
  const data = await call<{ taskId: string }>("/api/v1/jobs/createTask", {
    method: "POST",
    body: JSON.stringify({ model, input }),
  });
  return data.taskId;
}

export type KieTask = { state: "waiting" | "queuing" | "generating" | "success" | "fail"; urls: string[]; failMsg?: string; credits?: number; progress?: number };

export async function kieGetTask(taskId: string): Promise<KieTask> {
  const d = await call<{
    state: KieTask["state"]; resultJson?: string | null; failMsg?: string | null; creditsConsumed?: number | null; progress?: number | null;
  }>(`/api/v1/jobs/recordInfo?taskId=${encodeURIComponent(taskId)}`);
  let urls: string[] = [];
  if (d.resultJson) {
    try {
      const r = JSON.parse(d.resultJson);
      urls = Array.isArray(r.resultUrls) ? r.resultUrls : [];
    } catch { /* ignore */ }
  }
  return { state: d.state, urls, failMsg: d.failMsg || undefined, credits: d.creditsConsumed ?? undefined, progress: d.progress ?? undefined };
}

export async function kieBalance(): Promise<number | null> {
  if (!env.kieKey) return null;
  try {
    return await call<number>("/api/v1/chat/credit");
  } catch {
    return null;
  }
}
