import { ok } from "@/lib/api";
import { clearCookie } from "@/lib/auth";

export async function POST() {
  return ok({ ok: true }, { headers: { "Set-Cookie": clearCookie } });
}
