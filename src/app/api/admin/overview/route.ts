import { authed } from "@/lib/api";
import { all, get, parseJson } from "@/lib/db";
import { kieBalance } from "@/lib/providers/kie";
import { providerStatus } from "@/lib/config";

const n = (sql: string) => get<{ c: number }>(sql)?.c ?? 0;
const USD_TO_INR = Number(process.env.USD_TO_INR || 84);

export const GET = authed(async () => {
  const revenueInr = get<{ s: number }>("SELECT COALESCE(SUM(amount_inr),0) s FROM subscriptions WHERE status = 'active' AND provider != 'demo'")?.s ?? 0;
  const demoRevenueInr = get<{ s: number }>("SELECT COALESCE(SUM(amount_inr),0) s FROM subscriptions WHERE status = 'active' AND provider = 'demo'")?.s ?? 0;
  const mediaCostUsd = get<{ s: number }>("SELECT COALESCE(SUM(cost_usd),0) s FROM generation_jobs WHERE status = 'succeeded'")?.s ?? 0;
  const llmCostUsd = all<{ data: string }>("SELECT data FROM analytics_events WHERE type = 'llm.usage'").reduce((s, r) => s + Number(parseJson<{ cost_usd?: number }>(r.data, {}).cost_usd || 0), 0);
  const costInr = (mediaCostUsd + llmCostUsd) * USD_TO_INR;
  return {
    totals: {
      users: n("SELECT COUNT(*) c FROM users"), businesses: n("SELECT COUNT(*) c FROM businesses WHERE name != ''"),
      campaigns: n("SELECT COUNT(*) c FROM campaigns"), posters: n("SELECT COUNT(*) c FROM assets WHERE kind = 'poster'"),
      videos: n("SELECT COUNT(*) c FROM assets WHERE kind = 'video'"), jobsRunning: n("SELECT COUNT(*) c FROM generation_jobs WHERE status IN ('queued','running')"),
      jobsFailed: n("SELECT COUNT(*) c FROM generation_jobs WHERE status = 'failed'"), pendingReviews: n("SELECT COUNT(*) c FROM assets WHERE status = 'review'"),
    },
    money: { revenueInr, demoRevenueInr, mediaCostUsd, llmCostUsd, costInr: Math.round(costInr), marginInr: Math.round(revenueInr - costInr), usdToInr: USD_TO_INR },
    costByProvider: all("SELECT provider, model, type, COUNT(*) jobs, SUM(cost_usd) cost_usd, SUM(credits_charged) credits, SUM(CASE WHEN status='failed' THEN 1 ELSE 0 END) failed FROM generation_jobs GROUP BY provider, model, type ORDER BY cost_usd DESC"),
    providers: providerStatus(), kieBalance: await kieBalance(),
  };
}, { admin: true });
