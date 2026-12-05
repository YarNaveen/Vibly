import { open, body, param, str, HttpError, ok } from "@/lib/api";
import { createUser, createSessionToken, sessionCookie, businessForUser } from "@/lib/auth";
import { audit, get, insert, now, uid, update } from "@/lib/db";
import { INDUSTRIES } from "@/lib/playbooks";
import { leadByToken } from "@/lib/outreach";
import { generateSite } from "@/lib/websites";

/**
 * A business that accepted our outreach fills in its details here. We create their account
 * and workspace, store what they told us as verified business facts, and start a website draft.
 */
export const POST = open(async (req, params) => {
  const lead = leadByToken(param(params, "token"));
  if (!lead) throw new HttpError(404, "This link is no longer valid");
  if (lead.status === "onboarded") throw new HttpError(409, "This business is already set up. Please sign in.");
  const b = await body(req);

  const email = str(b.email, 200).toLowerCase();
  const password = typeof b.password === "string" ? b.password : "";
  const ownerName = str(b.ownerName, 100);
  const businessName = str(b.businessName, 120);
  if (!ownerName || !businessName) throw new HttpError(400, "Please enter your name and business name");
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) throw new HttpError(400, "Please enter a valid email");
  if (password.length < 8) throw new HttpError(400, "Password must be at least 8 characters");
  if (b.consent !== true) throw new HttpError(400, "Please accept the terms to continue");
  if (get("SELECT id FROM users WHERE email = ?", email)) throw new HttpError(409, "An account with this email already exists. Please sign in.");

  const user = createUser(email, ownerName, password);
  const biz = businessForUser(user.id);
  const industry = INDUSTRIES.some((i) => i.id === b.industry) ? String(b.industry) : lead.industry;
  const t = now();
  update("businesses", biz.id, {
    name: businessName, industry, description: str(b.description, 2000), location: str(b.location, 200) || lead.area, address: str(b.address, 300) || lead.address,
    phone: str(b.phone, 40) || lead.phone, whatsapp: str(b.whatsapp, 40), website: lead.website, target_audience: str(b.audience, 500),
    language: str(b.language, 40) || "English", onboarding_complete: true, updated_at: t,
  });

  const products = Array.isArray(b.products) ? b.products.slice(0, 30) : [];
  for (const p of products) {
    const name = str((p as Record<string, unknown>)?.name, 120);
    if (name) insert("products", { id: uid("prd_"), business_id: biz.id, name, price: str((p as Record<string, unknown>).price, 60), description: str((p as Record<string, unknown>).description, 500), created_at: t });
  }
  const facts: [string, string, unknown][] = [["offer", "Current offer", b.offer], ["fact", "Opening hours", b.hours], ["fact", "What makes us special", b.special]];
  for (const [kind, key, v] of facts) {
    const value = str(v, 1000);
    if (value) insert("business_memory", { id: uid("mem_"), business_id: biz.id, kind, key, value, verified: true, source: "owner", created_at: t });
  }

  update("leads", lead.id, { status: "onboarded", business_id: biz.id, updated_at: t });
  audit("user", "leads.onboarded", user.id, lead.id, { business: biz.id });

  // Website draft is ready by the time they finish uploading photos; failures are non-fatal.
  const fresh = get<Parameters<typeof generateSite>[0]>("SELECT * FROM businesses WHERE id = ?", biz.id)!;
  void generateSite(fresh).catch((e) => console.error("[join] website draft failed", e));

  return ok({ ok: true, next: "/website?welcome=1" }, { headers: { "Set-Cookie": sessionCookie(createSessionToken(user.id)) } });
});
