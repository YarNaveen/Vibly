import fs from "node:fs";
import { open, param, HttpError } from "@/lib/api";
import { userFromRequest, verifyFileSignature } from "@/lib/auth";
import { get } from "@/lib/db";
import { absPath, MIME_BY_EXT } from "@/lib/storage";

/** Serves stored media. Access: the owning business, a valid signed link (for AI providers),
 *  or an asset the owner published to Explore. Supports Range requests for video seeking. */
export const GET = open(async (req, params) => {
  const rel = param(params, "path");
  const abs = absPath(rel);
  if (!abs || !fs.existsSync(abs)) throw new HttpError(404, "Not found");
  const businessId = rel.split("/")[0];
  const url = new URL(req.url);
  let allowed = verifyFileSignature(rel, url.searchParams.get("exp"), url.searchParams.get("sig"));
  if (!allowed) {
    const user = userFromRequest(req);
    if (user) allowed = Boolean(get("SELECT id FROM businesses WHERE id = ? AND user_id = ?", businessId, user.id)) || user.role === "admin";
  }
  if (!allowed) allowed = Boolean(get("SELECT id FROM assets WHERE path = ? AND is_public = 1", rel));
  if (!allowed) throw new HttpError(403, "Forbidden");

  const ext = rel.split(".").pop()!.toLowerCase();
  const mime = MIME_BY_EXT[ext] || "application/octet-stream";
  const size = fs.statSync(abs).size;
  const range = req.headers.get("range");
  const headers: Record<string, string> = { "Content-Type": mime, "Accept-Ranges": "bytes", "Cache-Control": "private, max-age=3600" };
  if (range) {
    const m = /bytes=(\d*)-(\d*)/.exec(range);
    const start = m && m[1] ? Number(m[1]) : 0;
    const end = m && m[2] ? Math.min(Number(m[2]), size - 1) : size - 1;
    const buf = Buffer.alloc(end - start + 1);
    const fd = fs.openSync(abs, "r");
    fs.readSync(fd, buf, 0, buf.length, start);
    fs.closeSync(fd);
    return new Response(buf, { status: 206, headers: { ...headers, "Content-Range": `bytes ${start}-${end}/${size}`, "Content-Length": String(buf.length) } });
  }
  return new Response(fs.readFileSync(abs), { headers: { ...headers, "Content-Length": String(size) } });
});
