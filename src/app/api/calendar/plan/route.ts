import { authed, body, str } from "@/lib/api";
import { charge } from "@/lib/billing";
import { planCalendar } from "@/lib/agents";
import { insert, now, uid } from "@/lib/db";

export const POST = authed(async ({ business, user, req }) => {
  const b = await body(req);
  const month = /^\d{4}-\d{2}$/.test(str(b.month, 7)) ? str(b.month, 7) : new Date().toISOString().slice(0, 7);
  const count = Math.max(4, Math.min(30, Number(b.posts) || 12));
  charge(user.id, "calendar", null);
  const plan = await planCalendar(business, month, count);
  const allowed = ["instagram", "facebook", "youtube", "whatsapp", "linkedin"];
  for (const item of plan.items) {
    const platform = allowed.find((p) => item.platform.toLowerCase().includes(p)) || "instagram";
    const day = String(Math.max(1, Math.min(28, item.day))).padStart(2, "0");
    insert("scheduled_posts", { id: uid("post_"), business_id: business.id, platform, caption: `[${item.format.toUpperCase()}] ${item.theme}\n\n${item.caption}`, scheduled_at: new Date(`${month}-${day}T11:00:00+05:30`).toISOString(), status: "draft", created_at: now() });
  }
  return { strategy: plan.strategy, created: plan.items.length };
});
