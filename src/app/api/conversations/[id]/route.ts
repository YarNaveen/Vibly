import { authed, param, HttpError } from "@/lib/api";
import { all, get, run } from "@/lib/db";
import { messageView, type Message } from "@/lib/assistant";
import { assetView, type Asset } from "@/lib/storage";

export const GET = authed(({ business, params }) => {
  const id = param(params, "id");
  const conv = get("SELECT * FROM conversations WHERE id = ? AND business_id = ?", id, business.id);
  if (!conv) throw new HttpError(404, "Conversation not found");
  const messages = all<Message>("SELECT * FROM messages WHERE conversation_id = ? ORDER BY created_at", id).map(messageView);
  const ids = [...new Set(messages.flatMap((m) => (m.meta.attachments as string[] | undefined) || []))];
  const attachments = ids.length ? all<Asset>(`SELECT * FROM assets WHERE business_id = ? AND id IN (${ids.map(() => "?").join(",")})`, business.id, ...ids).map(assetView) : [];
  return { conversation: conv, messages, attachments };
});

export const DELETE = authed(({ business, params }) => {
  const id = param(params, "id");
  if (!get("SELECT id FROM conversations WHERE id = ? AND business_id = ?", id, business.id)) throw new HttpError(404, "Not found");
  run("DELETE FROM messages WHERE conversation_id = ?", id);
  run("DELETE FROM conversations WHERE id = ?", id);
  return { ok: true };
});
