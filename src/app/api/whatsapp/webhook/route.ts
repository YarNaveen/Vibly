import crypto from "node:crypto";
import { open, HttpError } from "@/lib/api";
import { env } from "@/lib/config";
import { all, get } from "@/lib/db";
import type { Business } from "@/lib/auth";
import { handleUserMessage } from "@/lib/assistant";
import { createAsset, saveFile } from "@/lib/storage";
import { GRAPH } from "@/lib/social";

/**
 * WhatsApp Business Platform (Cloud API) webhook.
 * GET  — Meta verification handshake (hub.verify_token must equal WHATSAPP_VERIFY_TOKEN).
 * POST — incoming messages. The sender is matched to a business by the WhatsApp number saved
 *        in its profile; text and photos go to the same master agent as the web chat.
 */
export const GET = open((req) => {
  const u = new URL(req.url);
  if (u.searchParams.get("hub.mode") === "subscribe" && env.whatsappVerifyToken && u.searchParams.get("hub.verify_token") === env.whatsappVerifyToken) {
    return new Response(u.searchParams.get("hub.challenge") || "", { status: 200 });
  }
  throw new HttpError(403, "Verification failed");
});

type WaMessage = { from: string; id: string; type: string; text?: { body: string }; image?: { id: string; mime_type: string; caption?: string } };

export const POST = open(async (req) => {
  const raw = await req.text();
  if (env.metaAppSecret) {
    const sig = req.headers.get("x-hub-signature-256") || "";
    const expected = "sha256=" + crypto.createHmac("sha256", env.metaAppSecret).update(raw).digest("hex");
    if (sig.length !== expected.length || !crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) throw new HttpError(401, "Bad signature");
  }
  const payload = JSON.parse(raw || "{}");
  const messages: WaMessage[] = (payload.entry || []).flatMap((e: { changes?: { value?: { messages?: WaMessage[] } }[] }) => (e.changes || []).flatMap((c) => c.value?.messages || []));
  for (const m of messages) {
    try {
      await handleIncoming(m);
    } catch (e) {
      console.error("[whatsapp]", e);
    }
  }
  return { ok: true }; // Always 200 so Meta doesn't retry endlessly.
});

function findBusiness(from: string): Business | undefined {
  const tail = from.replace(/\D/g, "").slice(-10);
  return all<Business>("SELECT * FROM businesses WHERE whatsapp != '' OR phone != ''").find((b) => [b.whatsapp, b.phone].some((n) => n.replace(/\D/g, "").slice(-10) === tail));
}

async function handleIncoming(m: WaMessage) {
  const business = findBusiness(m.from);
  if (!business) {
    await sendText(m.from, "Hello! This number isn't linked to a business yet. Please sign up on our website and add this WhatsApp number in Brand Studio.");
    return;
  }
  const attachments: string[] = [];
  let text = m.text?.body || m.image?.caption || "";
  if (m.type === "image" && m.image && env.whatsappToken) {
    const meta = await (await fetch(`${GRAPH}/${m.image.id}`, { headers: { Authorization: `Bearer ${env.whatsappToken}` } })).json();
    if (meta.url) {
      const bin = Buffer.from(await (await fetch(meta.url, { headers: { Authorization: `Bearer ${env.whatsappToken}` } })).arrayBuffer());
      const mime = (m.image.mime_type || "image/jpeg").split(";")[0];
      const asset = createAsset({ businessId: business.id, kind: "upload", path: saveFile(business.id, bin, mime), mime, title: "WhatsApp photo" });
      attachments.push(asset.id);
      if (!text) text = "(sent a photo)";
    }
  }
  if (!text) return;
  const conv = get<{ id: string }>("SELECT id FROM conversations WHERE business_id = ? AND channel = 'whatsapp' ORDER BY updated_at DESC LIMIT 1", business.id);
  const { message } = await handleUserMessage(business, business.user_id, { conversationId: conv?.id ?? null, text, attachments, channel: "whatsapp" });
  let reply = message.content;
  if (message.meta.brief_ready) reply += "\n\nReply *YES* to confirm, or open your dashboard to review the campaign brief.";
  await sendText(m.from, reply);
}

async function sendText(to: string, body: string) {
  if (!env.whatsappToken || !env.whatsappPhoneNumberId) return;
  await fetch(`${GRAPH}/${env.whatsappPhoneNumberId}/messages`, {
    method: "POST",
    headers: { Authorization: `Bearer ${env.whatsappToken}`, "Content-Type": "application/json" },
    body: JSON.stringify({ messaging_product: "whatsapp", to, type: "text", text: { body: body.slice(0, 4000) } }),
  });
}
