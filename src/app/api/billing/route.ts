import { authed } from "@/lib/api";
import { all } from "@/lib/db";
import { PACKAGES, ACTION_COSTS, balance } from "@/lib/billing";
import { env } from "@/lib/config";

export const GET = authed(({ user }) => ({
  packages: PACKAGES, actionCosts: ACTION_COSTS, balance: balance(user.id), plan: user.plan,
  mode: env.razorpayKeyId ? "razorpay" : "demo", razorpayKeyId: env.razorpayKeyId || null,
  transactions: all("SELECT * FROM credit_transactions WHERE user_id = ? ORDER BY created_at DESC LIMIT 100", user.id),
  subscriptions: all("SELECT * FROM subscriptions WHERE user_id = ? ORDER BY created_at DESC LIMIT 20", user.id),
}));
