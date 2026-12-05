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
      urls = extractUrls(JSON.parse(d.resultJson));
    } catch { /* ignore */ }
  }
  return { state: d.state, urls, failMsg: d.failMsg || undefined, credits: d.creditsConsumed ?? undefined, progress: d.progress ?? undefined };
}

/** Result URLs live under different keys depending on the model family (resultUrls, result_urls, ...). */
function extractUrls(r: unknown): string[] {
  if (!r || typeof r !== "object") return [];
  const o = r as Record<string, unknown>;
  for (const k of ["resultUrls", "result_urls", "resultUrl", "resultImageUrl", "videoUrl", "video_url", "url"]) {
    const v = o[k];
    if (Array.isArray(v) && v.length && typeof v[0] === "string") return v as string[];
    if (typeof v === "string" && v.startsWith("http")) return [v];
  }
  for (const k of ["data", "info", "response"]) if (o[k]) { const u = extractUrls(o[k]); if (u.length) return u; }
  return [];
}

/**
 * Upload a file to kie.ai's temporary storage (docs: file-upload-api, base64 upload) so models can
 * read product photos without this server being public. Files are deleted by kie.ai after 24h.
 */
export async function kieUploadFile(buf: Buffer, mime: string, fileName: string): Promise<string> {
  const res = await fetch(`${env.kieUploadBase}/api/file-base64-upload`, {
    method: "POST",
    headers: { Authorization: `Bearer ${env.kieKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({ base64Data: `data:${mime};base64,${buf.toString("base64")}`, uploadPath: "marketmitra", fileName }),
  });
  const json = (await res.json().catch(() => null)) as { code?: number; success?: boolean; msg?: string; data?: { downloadUrl?: string; fileUrl?: string } } | null;
  const url = json?.data?.downloadUrl || json?.data?.fileUrl;
  if (!res.ok || !url) throw new Error(`kie.ai upload failed${json?.msg ? `: ${json.msg}` : ` (HTTP ${res.status})`}`);
  return url;
}

export async function kieBalance(): Promise<number | null> {
  if (!env.kieKey) return null;
  try {
    return await call<number>("/api/v1/chat/credit");
  } catch {
    return null;
  }
}
