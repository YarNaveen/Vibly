import { authed } from "@/lib/api";
import { providerStatus, APP_NAME } from "@/lib/config";
import { parseJson, get } from "@/lib/db";
import { fileUrl } from "@/lib/storage";

export const GET = authed(({ user, business }) => {
  const logo = business.logo_asset_id ? get<{ path: string }>("SELECT path FROM assets WHERE id = ?", business.logo_asset_id) : undefined;
  return {
    user, appName: APP_NAME, providers: providerStatus(),
    business: { ...business, platforms: parseJson(business.platforms, []), colors: parseJson(business.colors, {}), fonts: parseJson(business.fonts, {}), logo_url: logo ? fileUrl(logo.path) : null },
  };
});
