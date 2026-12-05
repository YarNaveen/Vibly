import { all, get, insert, now, parseJson, uid, update, track, audit } from "./db";
import type { Business } from "./auth";
import { masterAgentTurn, type AgentTurn, type ProfileUpdates } from "./agents";
import { llmAvailable, llmCostUsd } from "./providers/llm";
import { freeChat } from "./providers/free";
import { HttpError } from "./api";

export type Message = { id: string; conversation_id: string; role: "user" | "assistant"; content: string; meta: string; created_at: string };

export function messageView(m: Message) {
  return { ...m, meta: parseJson<Record<string, unknown>>(m.meta, {}) };
}

/** Does this message ask for marketing work (or answer the planner's question)? */
function wantsMarketingFlow(text: string, lastAsked: string) {
  // Answering one of the planner's questions (name, location, offer…) continues that flow.
  if (lastAsked && lastAsked !== "confirm") return true;
  return /\b(campaigns?|posters?|banners?|flyers?|videos?|reels?|ads?|advert\w*|promot\w*|offers?|discounts?|festive|festival|diwali|launch|marketing for|instagram post|whatsapp status|my (business|shop|store|products?))\b/i.test(text);
}

export async function handleUserMessage(business: Business, userId: string, opts: { conversationId?: string | null; text: string; attachments?: string[]; channel?: string }) {
  let conversationId = opts.conversationId || null;
  if (conversationId) {
    if (!get("SELECT id FROM conversations WHERE id = ? AND business_id = ?", conversationId, business.id)) throw new HttpError(404, "Conversation not found");
  } else {
    conversationId = uid("cv_");
    insert("conversations", { id: conversationId, business_id: business.id, channel: opts.channel || "web", title: (opts.text.length > 60 ? opts.text.slice(0, 57).trimEnd() + "…" : opts.text) || "New conversation", created_at: now(), updated_at: now() });
  }
  const attachments = (opts.attachments || []).filter((id) => get("SELECT id FROM assets WHERE id = ? AND business_id = ?", id, business.id));
  insert("messages", { id: uid("msg_"), conversation_id: conversationId, role: "user", content: opts.text, meta: { attachments }, created_at: now() });

  const rows = all<Message>("SELECT * FROM messages WHERE conversation_id = ? ORDER BY created_at DESC LIMIT 30", conversationId).reverse();
  const history = rows.map((m) => {
    const meta = parseJson<{ attachments?: string[] }>(m.meta, {});
    const note = meta.attachments?.length ? `\n[Owner attached ${meta.attachments.length} photo(s) — saved to their library]` : "";
    return { role: m.role, content: (m.content || "(no text)") + note };
  });
  // The API requires the conversation to start with a user turn.
  while (history.length && history[0].role !== "user") history.shift();
  const lastAssistant = [...rows].reverse().find((m) => m.role === "assistant");
  const lastAsked = String(parseJson<{ asked?: string }>(lastAssistant?.meta, {}).asked || "");

  let turn: AgentTurn;
  // No paid writing model: open questions go to the free AI chat; marketing requests use the built-in planner.
  if (!llmAvailable() && !wantsMarketingFlow(opts.text, lastAsked)) {
    try {
      const reply = await freeChat(`You are Mitra, a friendly, capable AI assistant inside NFC Marketing Mitra (a marketing app for small businesses in India). Answer any question fully and accurately like ChatGPT or Claude, formatted in Markdown when helpful. Reply in the language the user writes in. Never mention which AI model you are. The user's business: ${business.name || "not set"}${business.description ? ` — ${business.description}` : ""}${business.location ? `, ${business.location}` : ""}. If they ask for posters, videos or a campaign, tell them you can plan it and ask what they want to promote.`, history);
      const msgId = uid("msg_");
      insert("messages", { id: msgId, conversation_id: conversationId, role: "assistant", content: reply, meta: { quick_replies: [], asked: "" }, created_at: now() });
      update("conversations", conversationId, { updated_at: now() });
      return { conversationId, message: messageView(get<Message>("SELECT * FROM messages WHERE id = ?", msgId)!) };
    } catch (e) {
      console.error("[assistant] free chat", e);
    }
  }
  try {
    const r = await masterAgentTurn(business, history, lastAsked);
    turn = r;
    if (r.usage) track(business.id, "llm.usage", { agent: "master", cost_usd: llmCostUsd(r.usage), ...r.usage });
  } catch (e) {
    console.error("[assistant]", e);
    turn = { reply: "Sorry, I had trouble thinking that through. Could you say it again?", profile_updates: {} as ProfileUpdates, brief_ready: false, brief: {} as AgentTurn["brief"], quick_replies: [], asked: lastAsked };
  }

  applyProfileUpdates(business, userId, turn.profile_updates);

  const meta = { brief_ready: turn.brief_ready, brief: turn.brief_ready ? turn.brief : null, quick_replies: turn.quick_replies || [], asked: turn.asked || "" };
  const msgId = uid("msg_");
  insert("messages", { id: msgId, conversation_id: conversationId, role: "assistant", content: turn.reply, meta, created_at: now() });
  update("conversations", conversationId, { updated_at: now() });
  return { conversationId, message: messageView(get<Message>("SELECT * FROM messages WHERE id = ?", msgId)!) };
}

function applyProfileUpdates(business: Business, userId: string, p: ProfileUpdates | undefined) {
  if (!p) return;
  const patch: Record<string, unknown> = {};
  for (const k of ["name", "industry", "description", "location", "address", "phone", "target_audience", "language", "tone"] as const) {
    const v = p[k];
    if (typeof v === "string" && v.trim()) patch[k] = v.trim().slice(0, 500);
  }
  if (Array.isArray(p.platforms) && p.platforms.length) patch.platforms = p.platforms.slice(0, 10);
  if (!Object.keys(patch).length) return;
  const merged = { ...business, ...patch } as Record<string, unknown>;
  const platforms = Array.isArray(merged.platforms) ? merged.platforms : parseJson<string[]>(String(merged.platforms), []);
  if (merged.name && merged.description && merged.location && platforms.length) patch.onboarding_complete = true;
  patch.updated_at = now();
  update("businesses", business.id, patch);
  Object.assign(business, { ...patch, platforms: JSON.stringify(platforms) });
  audit("agent", "business.profile_update", userId, business.id, Object.keys(patch));
}
