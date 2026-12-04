import { authed, body, str, HttpError } from "@/lib/api";
import { get, insert, now, uid } from "@/lib/db";

export const POST = authed(async ({ business, req }) => {
  const b = await body(req);
  const name = str(b.name, 120);
  if (!name) throw new HttpError(400, "Product name is required");
  const imageId = typeof b.image_asset_id === "string" ? b.image_asset_id : null;
  if (imageId && !get("SELECT id FROM assets WHERE id = ? AND business_id = ?", imageId, business.id)) throw new HttpError(404, "Image not found");
  const id = uid("prd_");
  insert("products", { id, business_id: business.id, name, category: str(b.category, 80), price: str(b.price, 60), description: str(b.description, 500), image_asset_id: imageId, created_at: now() });
  return { id };
});
