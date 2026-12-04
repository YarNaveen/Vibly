import { authed, body, HttpError } from "@/lib/api";
import { PACKAGES, activatePackage } from "@/lib/billing";
import { env } from "@/lib/config";
import { insert, now, uid } from "@/lib/db";

export const POST = authed(async ({ user, req }) => {
  const b = await body(req);
  const pkg = PACKAGES.find((p) => p.id === b.packageId);
  if (!pkg) throw new HttpError(400, "Unknown package");
  if (pkg.priceInr <= 0) throw new HttpError(400, "Managed Marketing is custom-priced — our team will contact you.");
  if (!env.razorpayKeyId || !env.razorpayKeySecret) {
    // Demo mode: no payment provider configured, activate immediately (clearly labelled in UI).
    activatePackage(user.id, pkg.id, "demo", `demo_${Date.now()}`);
    return { mode: "demo", activated: true };
  }
  const res = await fetch("https://api.razorpay.com/v1/orders", {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: "Basic " + Buffer.from(`${env.razorpayKeyId}:${env.razorpayKeySecret}`).toString("base64") },
    body: JSON.stringify({ amount: pkg.priceInr * 100, currency: "INR", receipt: uid("rcpt_"), notes: { packageId: pkg.id, userId: user.id } }),
  });
  const order = await res.json();
  if (!res.ok) throw new HttpError(502, order?.error?.description || "Could not create payment order");
  insert("subscriptions", { id: uid("sub_"), user_id: user.id, package_id: pkg.id, amount_inr: pkg.priceInr, status: "pending", provider: "razorpay", provider_ref: order.id, created_at: now() });
  return { mode: "razorpay", keyId: env.razorpayKeyId, order: { id: order.id, amount: order.amount, currency: order.currency }, package: pkg, user: { name: user.name, email: user.email } };
});
