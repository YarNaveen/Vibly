import { all } from "./db";
/** Facts the QC agent treats as vendor-confirmed: owner-entered memory + products. */
export function verifiedFacts(businessId: string, extra: string[] = []): string[] {
  const mem = all<{ key: string; value: string }>("SELECT key, value FROM business_memory WHERE business_id = ? AND verified = 1", businessId).map((m) => `${m.key} ${m.value}`);
  const prods = all<{ name: string; price: string }>("SELECT name, price FROM products WHERE business_id = ?", businessId).map((p) => `${p.name} ${p.price}`);
  return [...mem, ...prods, ...extra.filter(Boolean)];
}
