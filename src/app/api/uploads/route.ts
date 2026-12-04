import { authed, HttpError } from "@/lib/api";
import { get } from "@/lib/db";
import { ALLOWED_UPLOAD, MAX_UPLOAD_BYTES, createAsset, saveFile, assetView } from "@/lib/storage";
import { track } from "@/lib/db";

const KINDS = new Set(["upload", "logo", "product", "poster", "video", "image", "audio", "clip"]);

/** Multipart upload used for owner photos/logos AND for posters/videos rendered in the browser. */
export const POST = authed(async ({ business, req }) => {
  const form = await req.formData();
  const file = form.get("file");
  if (!(file instanceof File)) throw new HttpError(400, "No file uploaded");
  const mime = file.type.split(";")[0];
  if (!ALLOWED_UPLOAD.has(mime)) throw new HttpError(415, `Unsupported file type ${file.type || "(unknown)"}`);
  if (file.size > MAX_UPLOAD_BYTES) throw new HttpError(413, "File is too large (max 60 MB)");
  const kind = String(form.get("kind") || "upload");
  if (!KINDS.has(kind)) throw new HttpError(400, "Invalid kind");
  const campaignId = form.get("campaignId") ? String(form.get("campaignId")) : null;
  if (campaignId && !get("SELECT id FROM campaigns WHERE id = ? AND business_id = ?", campaignId, business.id)) throw new HttpError(404, "Campaign not found");
  let meta: unknown = {};
  try { meta = JSON.parse(String(form.get("meta") || "{}")); } catch { /* ignore */ }
  const rel = saveFile(business.id, Buffer.from(await file.arrayBuffer()), mime, ["poster", "video"].includes(kind) ? "deliverables" : "uploads");
  const num = (k: string) => (form.get(k) ? Number(form.get(k)) : null);
  const asset = createAsset({
    businessId: business.id, kind, path: rel, mime, campaignId, title: String(form.get("title") || file.name || kind).slice(0, 120),
    width: num("width"), height: num("height"), duration: num("duration"), meta, status: ["poster", "video"].includes(kind) ? "review" : "draft",
  });
  if (["poster", "video"].includes(kind)) track(business.id, `${kind}.created`, { assetId: asset.id, campaignId });
  return { asset: assetView(asset) };
});
