import { authed, body, param, str, HttpError } from "@/lib/api";
import { get, run, audit } from "@/lib/db";
import { grant } from "@/lib/billing";

export const PATCH = authed(async ({ params, req, user }) => {
  const id = param(params, "id");
  if (!get("SELECT id FROM users WHERE id = ?", id)) throw new HttpError(404, "User not found");
  const b = await body(req);
  if (typeof b.creditsDelta === "number" && b.creditsDelta !== 0) grant(id, Math.round(b.creditsDelta), str(b.reason, 200) || "Admin adjustment", `admin:${user.id}`);
  if (b.role === "admin" || b.role === "owner") run("UPDATE users SET role = ? WHERE id = ?", b.role, id);
  if (b.status === "active" || b.status === "suspended") run("UPDATE users SET status = ? WHERE id = ?", b.status, id);
  audit("admin", "user.update", user.id, id, b);
  return { ok: true };
}, { admin: true });
