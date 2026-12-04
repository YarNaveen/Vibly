import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { DATA_DIR, env } from "./config";
import { all, get, insert, now, uid, audit } from "./db";

export const SESSION_COOKIE = "mm_session";
const SESSION_DAYS = 30;

export type User = {
  id: string; email: string; name: string; role: "owner" | "admin"; credits: number; plan: string; status: string; created_at: string;
};
export type Business = {
  id: string; user_id: string; name: string; industry: string; description: string; location: string; address: string;
  phone: string; whatsapp: string; website: string; target_audience: string; language: string; tone: string;
  platforms: string; logo_asset_id: string | null; colors: string; fonts: string; onboarding_complete: number;
  created_at: string; updated_at: string;
};

let cachedSecret: string | null = null;
function secret(): string {
  if (cachedSecret) return cachedSecret;
  if (process.env.SESSION_SECRET) return (cachedSecret = process.env.SESSION_SECRET);
  // Local development: generate once and persist so sessions survive restarts.
  const file = path.join(DATA_DIR, ".session-secret");
  fs.mkdirSync(DATA_DIR, { recursive: true });
  if (!fs.existsSync(file)) fs.writeFileSync(file, crypto.randomBytes(32).toString("hex"));
  return (cachedSecret = fs.readFileSync(file, "utf8").trim());
}

export function hashPassword(pw: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.scryptSync(pw, salt, 64).toString("hex");
  return `${salt}:${hash}`;
}
export function verifyPassword(pw: string, stored: string): boolean {
  const [salt, hash] = stored.split(":");
  if (!salt || !hash) return false;
  const test = crypto.scryptSync(pw, salt, 64);
  const known = Buffer.from(hash, "hex");
  return known.length === test.length && crypto.timingSafeEqual(known, test);
}

function sign(data: string) {
  return crypto.createHmac("sha256", secret()).update(data).digest("base64url");
}
/** Signed, expiring link to a stored file (used to hand media to external AI providers). */
export function signFilePath(rel: string, ttlSeconds = 6 * 3600) {
  const exp = Math.floor(Date.now() / 1000) + ttlSeconds;
  return `exp=${exp}&sig=${sign(`${rel}|${exp}`)}`;
}
export function verifyFileSignature(rel: string, exp: string | null, sig: string | null) {
  if (!exp || !sig || Number(exp) < Date.now() / 1000) return false;
  const expected = sign(`${rel}|${exp}`);
  return expected.length === sig.length && crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(sig));
}
export function createSessionToken(userId: string): string {
  const payload = Buffer.from(JSON.stringify({ uid: userId, exp: Date.now() + SESSION_DAYS * 864e5 })).toString("base64url");
  return `${payload}.${sign(payload)}`;
}
export function readSessionToken(token: string | undefined | null): string | null {
  if (!token) return null;
  const [payload, sig] = token.split(".");
  if (!payload || !sig) return null;
  const expected = sign(payload);
  if (expected.length !== sig.length || !crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(sig))) return null;
  try {
    const { uid: id, exp } = JSON.parse(Buffer.from(payload, "base64url").toString());
    return typeof id === "string" && exp > Date.now() ? id : null;
  } catch {
    return null;
  }
}
export function sessionCookie(token: string) {
  return `${SESSION_COOKIE}=${token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${SESSION_DAYS * 86400}${process.env.NODE_ENV === "production" ? "; Secure" : ""}`;
}
export const clearCookie = `${SESSION_COOKIE}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0`;

export function readCookie(req: Request, name: string): string | null {
  const header = req.headers.get("cookie") || "";
  for (const part of header.split(";")) {
    const [k, ...v] = part.trim().split("=");
    if (k === name) return decodeURIComponent(v.join("="));
  }
  return null;
}

export function userFromRequest(req: Request): User | null {
  const id = readSessionToken(readCookie(req, SESSION_COOKIE));
  if (!id) return null;
  const u = get<User>("SELECT id,email,name,role,credits,plan,status,created_at FROM users WHERE id = ?", id);
  return u && u.status === "active" ? u : null;
}

export function businessForUser(userId: string): Business {
  let b = get<Business>("SELECT * FROM businesses WHERE user_id = ? ORDER BY created_at LIMIT 1", userId);
  if (!b) {
    const t = now();
    insert("businesses", { id: uid("biz_"), user_id: userId, created_at: t, updated_at: t });
    b = get<Business>("SELECT * FROM businesses WHERE user_id = ? ORDER BY created_at LIMIT 1", userId)!;
  }
  return b;
}

export function createUser(email: string, name: string, password: string): User {
  const isFirst = all("SELECT id FROM users LIMIT 1").length === 0;
  const role = isFirst || env.adminEmails.includes(email.toLowerCase()) ? "admin" : "owner";
  const id = uid("usr_");
  const t = now();
  insert("users", { id, email: email.toLowerCase(), name, password_hash: hashPassword(password), role, credits: env.signupBonusCredits, created_at: t });
  insert("credit_transactions", { id: uid("ct_"), user_id: id, amount: env.signupBonusCredits, reason: "Welcome bonus", ref: null, balance_after: env.signupBonusCredits, created_at: t });
  businessForUser(id);
  audit("user", "signup", id, id, { role });
  return get<User>("SELECT id,email,name,role,credits,plan,status,created_at FROM users WHERE id = ?", id)!;
}
