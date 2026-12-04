import { authed } from "@/lib/api";
import { all } from "@/lib/db";
import { env } from "@/lib/config";

export const GET = authed(({ business }) => ({
  accounts: all("SELECT id, platform, account_name, external_id, status, created_at FROM social_accounts WHERE business_id = ? ORDER BY created_at DESC", business.id),
  metaConfigured: Boolean(env.metaAppId && env.metaAppSecret),
  publicBaseUrl: Boolean(env.publicBaseUrl),
}));
