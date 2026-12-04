import { authed, body, str, HttpError } from "@/lib/api";
import { handleUserMessage } from "@/lib/assistant";

export const POST = authed(async ({ business, user, req }) => {
  const b = await body(req);
  const text = str(b.message, 4000);
  const attachments = Array.isArray(b.attachments) ? b.attachments.filter((x): x is string => typeof x === "string").slice(0, 10) : [];
  if (!text && !attachments.length) throw new HttpError(400, "Message is empty");
  return handleUserMessage(business, user.id, { conversationId: typeof b.conversationId === "string" ? b.conversationId : null, text: text || "(sent photos)", attachments, channel: "web" });
});
