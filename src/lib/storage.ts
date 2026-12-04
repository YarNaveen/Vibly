import fs from "node:fs";
import path from "node:path";
import { STORAGE_DIR } from "./config";
import { get, insert, now, uid } from "./db";

/** Tenant-scoped media storage. Files live under storage/<businessId>/ and are served only
 *  through /api/files, which checks the requester owns that business (or the asset is public).
 *  Swap for S3/Supabase Storage by reimplementing saveFile/readFile. */

const EXT: Record<string, string> = {
  "image/png": "png", "image/jpeg": "jpg", "image/webp": "webp", "image/svg+xml": "svg", "image/gif": "gif",
  "video/mp4": "mp4", "video/webm": "webm", "audio/mpeg": "mp3", "audio/wav": "wav", "audio/webm": "webm", "audio/mp4": "m4a",
};
export const MIME_BY_EXT: Record<string, string> = Object.fromEntries(Object.entries(EXT).map(([m, e]) => [e, m]));
MIME_BY_EXT.jpeg = "image/jpeg";

export const ALLOWED_UPLOAD = new Set(Object.keys(EXT));
export const MAX_UPLOAD_BYTES = 60 * 1024 * 1024;

export function saveFile(businessId: string, data: Buffer, mime: string, folder = "uploads"): string {
  const ext = EXT[mime] || "bin";
  const rel = `${businessId}/${folder}/${uid()}.${ext}`;
  const abs = path.join(STORAGE_DIR, rel);
  fs.mkdirSync(path.dirname(abs), { recursive: true });
  fs.writeFileSync(abs, data);
  return rel;
}

export function absPath(rel: string): string | null {
  const abs = path.resolve(STORAGE_DIR, rel);
  if (!abs.startsWith(path.resolve(STORAGE_DIR) + path.sep)) return null; // path traversal guard
  return abs;
}

export const fileUrl = (rel: string) => `/api/files/${rel}`;

export type Asset = {
  id: string; business_id: string; campaign_id: string | null; kind: string; title: string; path: string; mime: string;
  width: number | null; height: number | null; duration: number | null; meta: string; status: string; is_public: number; created_at: string;
};

export function createAsset(a: {
  businessId: string; kind: string; path: string; mime: string; title?: string; campaignId?: string | null;
  width?: number | null; height?: number | null; duration?: number | null; meta?: unknown; status?: string;
}): Asset {
  const id = uid("as_");
  insert("assets", {
    id, business_id: a.businessId, campaign_id: a.campaignId ?? null, kind: a.kind, title: a.title ?? "", path: a.path, mime: a.mime,
    width: a.width ?? null, height: a.height ?? null, duration: a.duration ?? null, meta: a.meta ?? {}, status: a.status ?? "draft", created_at: now(),
  });
  return get<Asset>("SELECT * FROM assets WHERE id = ?", id)!;
}

export function assetView(a: Asset) {
  return { ...a, url: fileUrl(a.path), meta: safeJson(a.meta) };
}
function safeJson(s: string) {
  try { return JSON.parse(s); } catch { return {}; }
}

/** Provider outputs are temporary (kie.ai keeps files 14 days), so always copy them to our storage. */
export async function downloadToStorage(businessId: string, url: string, folder = "generated"): Promise<{ path: string; mime: string }> {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Download failed (${res.status})`);
  let mime = (res.headers.get("content-type") || "").split(";")[0].trim();
  if (!EXT[mime]) {
    const ext = url.split("?")[0].split(".").pop()?.toLowerCase() || "";
    mime = MIME_BY_EXT[ext] || "application/octet-stream";
  }
  const buf = Buffer.from(await res.arrayBuffer());
  return { path: saveFile(businessId, buf, mime, folder), mime };
}
