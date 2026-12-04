import { NextResponse } from "next/server";
import { authed, param, HttpError } from "@/lib/api";
import { env } from "@/lib/config";
import { createSessionToken } from "@/lib/auth";
import { META_SCOPES } from "@/lib/social";

/** Starts the official Meta OAuth flow (covers Facebook Pages + Instagram professional accounts). */
export const GET = authed(({ params, user, req }) => {
  const platform = param(params, "platform");
  if (!["facebook", "instagram"].includes(platform)) throw new HttpError(400, `${platform} connection is coming soon`);
  if (!env.metaAppId || !env.metaAppSecret) throw new HttpError(400, "Meta app is not configured. Set META_APP_ID and META_APP_SECRET.");
  const redirect = new URL("/api/social/callback", env.publicBaseUrl || new URL(req.url).origin).toString();
  const url = new URL("https://www.facebook.com/v21.0/dialog/oauth");
  url.searchParams.set("client_id", env.metaAppId);
  url.searchParams.set("redirect_uri", redirect);
  url.searchParams.set("scope", META_SCOPES.join(","));
  url.searchParams.set("state", createSessionToken(user.id)); // signed, expiring state
  return NextResponse.redirect(url);
});
