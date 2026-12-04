import { authed } from "@/lib/api";
import { listAssets } from "@/lib/queries";

export const GET = authed(({ business, req }) => {
  const url = new URL(req.url);
  return { assets: listAssets(business.id, url.searchParams.get("kind"), url.searchParams.get("campaignId"), url.searchParams.get("q")) };
});
