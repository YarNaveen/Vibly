import { open } from "@/lib/api";
import { all } from "@/lib/db";
import { fileUrl } from "@/lib/storage";

/** Public showcase of work owners chose to publish (Explore gallery). */
export const GET = open(() => {
  const rows = all<{ id: string; path: string; mime: string; kind: string; title: string; width: number | null; height: number | null; business: string; industry: string; created_at: string }>(
    `SELECT a.id, a.path, a.mime, a.kind, a.title, a.width, a.height, a.created_at, b.name AS business, b.industry
     FROM assets a JOIN businesses b ON b.id = a.business_id WHERE a.is_public = 1 ORDER BY a.created_at DESC LIMIT 200`);
  return { items: rows.map((r) => ({ ...r, url: fileUrl(r.path), path: undefined })) };
});
