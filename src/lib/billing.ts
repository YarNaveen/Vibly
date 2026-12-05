import { get, insert, now, run, tx, uid, audit } from "./db";
import { HttpError } from "./api";

/** Packages from the business plan. Prices are test prices to validate with real customers. */
export const PACKAGES = [
  {
    id: "starter", name: "Starter Campaign", priceInr: 499, period: "per campaign", credits: 120, revisions: 1,
    features: ["2 promotional posters", "1 short promotional video", "2 captions", "1 revision round"],
  },
  {
    id: "growth", name: "Business Growth", priceInr: 1499, period: "per month", credits: 420, revisions: 2, popular: true,
    features: ["8 promotional posters", "2 short promotional videos", "Captions and hashtags", "Monthly content calendar", "2 revision rounds per campaign"],
  },
  {
    id: "pro", name: "Marketing Pro", priceInr: 3999, period: "per month", credits: 1100, revisions: 3,
    features: ["12 promotional posters", "4 promotional videos", "Stories and captions", "Monthly marketing strategy", "Content calendar", "Priority revisions"],
  },
  {
    id: "managed", name: "Managed Marketing", priceInr: 0, period: "custom", credits: 0, revisions: 5,
    features: ["Complete content production", "Social media scheduling", "Publishing and monitoring", "Performance reports", "Monthly recommendations"],
  },
] as const;

/** Credit price of each action, and an internal USD cost estimate used for margin tracking
 *  until the provider reports the real figure. Tune these after measuring real costs. */
export const ACTION_COSTS = {
  copy: { credits: 1, usd: 0.01, label: "AI copywriting" },
  strategy: { credits: 2, usd: 0.03, label: "Campaign strategy" },
  script: { credits: 2, usd: 0.03, label: "Video script & storyboard" },
  image: { credits: 4, usd: 0.02, label: "AI image / background" },
  video_clip: { credits: 20, usd: 0.5, label: "AI video clip (5s)" },
  video_clip_long: { credits: 36, usd: 1.0, label: "AI video clip (10s)" },
  text_video: { credits: 24, usd: 0.6, label: "AI text-to-video clip" },
  tts: { credits: 2, usd: 0.02, label: "AI voice-over" },
  calendar: { credits: 3, usd: 0.04, label: "Monthly content calendar" },
} as const;
export type ActionKey = keyof typeof ACTION_COSTS;

export function balance(userId: string): number {
  return get<{ credits: number }>("SELECT credits FROM users WHERE id = ?", userId)?.credits ?? 0;
}

export function charge(userId: string, action: ActionKey, ref: string | null, multiplier = 1): number {
  const amount = ACTION_COSTS[action].credits * multiplier;
  return tx(() => {
    const cur = balance(userId);
    if (cur < amount) throw new HttpError(402, `Not enough credits: ${ACTION_COSTS[action].label} needs ${amount}, you have ${cur}.`, { needed: amount, balance: cur });
    const next = cur - amount;
    run("UPDATE users SET credits = ? WHERE id = ?", next, userId);
    insert("credit_transactions", { id: uid("ct_"), user_id: userId, amount: -amount, reason: ACTION_COSTS[action].label, ref, balance_after: next, created_at: now() });
    return amount;
  });
}

/** Charge an arbitrary amount (used by AI Studio, where cost depends on model and settings). */
export function chargeCredits(userId: string, amount: number, label: string, ref: string | null): number {
  return tx(() => {
    const cur = balance(userId);
    if (cur < amount) throw new HttpError(402, `Not enough credits: ${label} needs ${amount}, you have ${cur}.`, { needed: amount, balance: cur });
    const next = cur - amount;
    run("UPDATE users SET credits = ? WHERE id = ?", next, userId);
    insert("credit_transactions", { id: uid("ct_"), user_id: userId, amount: -amount, reason: label, ref, balance_after: next, created_at: now() });
    return amount;
  });
}

export function grant(userId: string, amount: number, reason: string, ref: string | null = null) {
  return tx(() => {
    const next = balance(userId) + amount;
    run("UPDATE users SET credits = ? WHERE id = ?", next, userId);
    insert("credit_transactions", { id: uid("ct_"), user_id: userId, amount, reason, ref, balance_after: next, created_at: now() });
    return next;
  });
}

export function activatePackage(userId: string, packageId: string, provider: string, providerRef: string | null) {
  const pkg = PACKAGES.find((p) => p.id === packageId);
  if (!pkg || pkg.priceInr <= 0) throw new HttpError(400, "Unknown package");
  const periodEnd = pkg.period === "per month" ? new Date(Date.now() + 30 * 864e5).toISOString() : null;
  insert("subscriptions", { id: uid("sub_"), user_id: userId, package_id: pkg.id, amount_inr: pkg.priceInr, status: "active", provider, provider_ref: providerRef, period_end: periodEnd, created_at: now() });
  run("UPDATE users SET plan = ? WHERE id = ?", pkg.id, userId);
  grant(userId, pkg.credits, `${pkg.name} package`, providerRef);
  audit("user", "package.activated", userId, pkg.id, { provider, providerRef });
  return pkg;
}
