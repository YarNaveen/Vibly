import crypto from "node:crypto";
import { authed, body, str, HttpError } from "@/lib/api";
import { activatePackage } from "@/lib/billing";
import { env } from "@/lib/config";
import { get, run } from "@/lib/db";

/** Verifies Razorpay's payment signature before granting credits. */
export const POST = authed(async ({ user, req }) => {
  const b = await body(req);
  const orderId = str(b.razorpay_order_id, 100);
  const paymentId = str(b.razorpay_payment_id, 100);
  const signature = str(b.razorpay_signature, 200);
  const pending = get<{ id: string; package_id: string }>("SELECT id, package_id FROM subscriptions WHERE user_id = ? AND provider_ref = ? AND status = 'pending'", user.id, orderId);
  if (!pending) throw new HttpError(404, "Order not found");
  const expected = crypto.createHmac("sha256", env.razorpayKeySecret).update(`${orderId}|${paymentId}`).digest("hex");
  if (expected.length !== signature.length || !crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(signature))) throw new HttpError(400, "Payment verification failed");
  run("DELETE FROM subscriptions WHERE id = ?", pending.id);
  activatePackage(user.id, pending.package_id, "razorpay", paymentId);
  return { ok: true };
});
