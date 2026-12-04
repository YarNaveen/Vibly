import { authed } from "@/lib/api";
import { all, get } from "@/lib/db";
import { recommendNext } from "@/lib/agents";

const n = (sql: string, ...a: string[]) => get<{ c: number }>(sql, ...a)?.c ?? 0;

export const GET = authed(({ business, user }) => {
  const id = business.id;
  const stats = {
    campaigns: n("SELECT COUNT(*) c FROM campaigns WHERE business_id = ?", id),
    posters: n("SELECT COUNT(*) c FROM assets WHERE business_id = ? AND kind = 'poster'", id),
    videos: n("SELECT COUNT(*) c FROM assets WHERE business_id = ? AND kind = 'video'", id),
    approved: n("SELECT COUNT(*) c FROM assets WHERE business_id = ? AND status = 'approved'", id),
    scheduled: n("SELECT COUNT(*) c FROM scheduled_posts WHERE business_id = ? AND status IN ('scheduled','published')", id),
    published: n("SELECT COUNT(*) c FROM scheduled_posts WHERE business_id = ? AND status = 'published'", id),
    revisions: n("SELECT COUNT(*) c FROM approvals a JOIN campaigns c ON c.id = a.campaign_id WHERE c.business_id = ? AND a.decision = 'revision'", id),
    creditsSpent: -(get<{ s: number }>("SELECT COALESCE(SUM(amount),0) s FROM credit_transactions WHERE user_id = ? AND amount < 0", user.id)?.s ?? 0),
  };
  const daily = all<{ day: string; type: string; c: number }>(
    "SELECT substr(created_at,1,10) day, type, COUNT(*) c FROM analytics_events WHERE business_id = ? AND created_at >= ? AND type IN ('poster.created','video.created','campaign.created','post.published') GROUP BY day, type ORDER BY day",
    id, new Date(Date.now() - 30 * 864e5).toISOString());
  const jobs = all("SELECT type, status, COUNT(*) c FROM generation_jobs WHERE business_id = ? GROUP BY type, status", id);
  return { stats, daily, jobs, recommendations: recommendNext(business, stats) };
});
