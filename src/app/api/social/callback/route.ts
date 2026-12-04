import { NextResponse } from "next/server";
import { open } from "@/lib/api";
import { env } from "@/lib/config";
import { readSessionToken, businessForUser } from "@/lib/auth";
import { GRAPH } from "@/lib/social";
import { insert, now, uid, audit } from "@/lib/db";

export const GET = open(async (req) => {
  const url = new URL(req.url);
  const origin = env.publicBaseUrl || url.origin;
  const userId = readSessionToken(url.searchParams.get("state"));
  const code = url.searchParams.get("code");
  if (!userId || !code) return NextResponse.redirect(new URL("/social?error=oauth", origin));
  const redirect = new URL("/api/social/callback", origin).toString();
  const tokenRes = await fetch(`${GRAPH}/oauth/access_token?${new URLSearchParams({ client_id: env.metaAppId, client_secret: env.metaAppSecret, redirect_uri: redirect, code })}`);
  const token = await tokenRes.json();
  if (!token.access_token) return NextResponse.redirect(new URL("/social?error=token", origin));
  const pages = await (await fetch(`${GRAPH}/me/accounts?${new URLSearchParams({ fields: "id,name,access_token,instagram_business_account{id,username}", access_token: token.access_token })}`)).json();
  const business = businessForUser(userId);
  let count = 0;
  for (const p of pages.data || []) {
    insert("social_accounts", { id: uid("soc_"), business_id: business.id, platform: "facebook", account_name: p.name, external_id: p.id, access_token: p.access_token, created_at: now() });
    count++;
    if (p.instagram_business_account?.id) {
      insert("social_accounts", { id: uid("soc_"), business_id: business.id, platform: "instagram", account_name: p.instagram_business_account.username || p.name, external_id: p.instagram_business_account.id, access_token: p.access_token, created_at: now() });
      count++;
    }
  }
  audit("user", "social.connect", userId, business.id, { count });
  return NextResponse.redirect(new URL(`/social?connected=${count}`, origin));
});
