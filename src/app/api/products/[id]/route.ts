import { authed, param } from "@/lib/api";
import { run } from "@/lib/db";

export const DELETE = authed(({ business, params }) => {
  run("DELETE FROM products WHERE id = ? AND business_id = ?", param(params, "id"), business.id);
  return { ok: true };
});
