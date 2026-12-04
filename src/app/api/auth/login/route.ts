import { open, body, str, HttpError, ok } from "@/lib/api";
import { createSessionToken, sessionCookie, verifyPassword } from "@/lib/auth";
import { get, audit } from "@/lib/db";

export const POST = open(async (req) => {
  const b = await body(req);
  const email = str(b.email, 200).toLowerCase();
  const password = typeof b.password === "string" ? b.password : "";
  const u = get<{ id: string; password_hash: string; status: string }>("SELECT id, password_hash, status FROM users WHERE email = ?", email);
  if (!u || !verifyPassword(password, u.password_hash)) throw new HttpError(401, "Incorrect email or password");
  if (u.status !== "active") throw new HttpError(403, "This account is suspended");
  audit("user", "login", u.id, u.id);
  return ok({ ok: true }, { headers: { "Set-Cookie": sessionCookie(createSessionToken(u.id)) } });
});
