import { open, HttpError } from "@/lib/api";
import { userFromRequest } from "@/lib/auth";
import { refreshAllRunning } from "@/lib/jobs";

/** Worker tick: call from a cron (Authorization: Bearer $CRON_SECRET) or as an admin, so jobs
 *  complete even when nobody has the page open. */
export const POST = open(async (req) => {
  const secret = process.env.CRON_SECRET;
  const authorized = (secret && req.headers.get("authorization") === `Bearer ${secret}`) || userFromRequest(req)?.role === "admin";
  if (!authorized) throw new HttpError(401, "Unauthorized");
  return { refreshed: await refreshAllRunning() };
});
