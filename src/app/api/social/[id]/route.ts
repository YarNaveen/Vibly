import { authed, param } from "@/lib/api";
import { run, audit } from "@/lib/db";

export const DELETE = authed(({ business, params, user }) => {
  run("DELETE FROM social_accounts WHERE id = ? AND business_id = ?", param(params, "id"), business.id);
  audit("user", "social.disconnect", user.id, param(params, "id"));
  return { ok: true };
});
