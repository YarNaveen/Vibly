import { open, body, str, HttpError, ok } from "@/lib/api";
import { createUser, createSessionToken, sessionCookie } from "@/lib/auth";
import { get } from "@/lib/db";

export const POST = open(async (req) => {
  const b = await body(req);
  const email = str(b.email, 200).toLowerCase();
  const name = str(b.name, 100) || email.split("@")[0];
  const password = typeof b.password === "string" ? b.password : "";
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) throw new HttpError(400, "Please enter a valid email");
  if (password.length < 8) throw new HttpError(400, "Password must be at least 8 characters");
  if (get("SELECT id FROM users WHERE email = ?", email)) throw new HttpError(409, "An account with this email already exists");
  const user = createUser(email, name, password);
  return ok({ user }, { headers: { "Set-Cookie": sessionCookie(createSessionToken(user.id)) } });
});
