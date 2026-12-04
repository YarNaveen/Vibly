import { env } from "./config";
import { get } from "./db";
import { signFilePath } from "./auth";
import type { Asset } from "./storage";

/** Official Meta Graph API integration (OAuth, no password automation). */
export const GRAPH = "https://graph.facebook.com/v21.0";
export const META_SCOPES = ["pages_show_list", "pages_manage_posts", "pages_read_engagement", "instagram_basic", "instagram_content_publish", "business_management"];

export function publicAssetUrl(asset: Asset): string | null {
  if (!env.publicBaseUrl) return null;
  return `${env.publicBaseUrl.replace(/\/$/, "")}/api/files/${asset.path}?${signFilePath(asset.path, 48 * 3600)}`;
}

async function graph<T>(path: string, params: Record<string, string>, method: "GET" | "POST" = "POST"): Promise<T> {
  const qs = new URLSearchParams(params).toString();
  const res = await fetch(`${GRAPH}${path}${method === "GET" ? `?${qs}` : ""}`, method === "POST" ? { method, body: new URLSearchParams(params) } : undefined);
  const json = await res.json();
  if (json.error) throw new Error(json.error.message || "Graph API error");
  return json as T;
}

export async function publishToMeta(account: { platform: string; external_id: string; access_token: string }, asset: Asset, caption: string): Promise<string> {
  const url = publicAssetUrl(asset);
  if (!url) throw new Error("Publishing needs PUBLIC_BASE_URL so Meta can fetch the media.");
  const isVideo = asset.mime.startsWith("video/");
  if (account.platform === "facebook") {
    const r = isVideo
      ? await graph<{ id: string }>(`/${account.external_id}/videos`, { file_url: url, description: caption, access_token: account.access_token })
      : await graph<{ id: string }>(`/${account.external_id}/photos`, { url, caption, access_token: account.access_token });
    return r.id;
  }
  if (account.platform === "instagram") {
    if (asset.mime === "image/svg+xml" || asset.mime === "video/webm") throw new Error("Instagram accepts JPEG/PNG images and MP4 videos.");
    const container = await graph<{ id: string }>(`/${account.external_id}/media`, isVideo
      ? { media_type: "REELS", video_url: url, caption, access_token: account.access_token }
      : { image_url: url, caption, access_token: account.access_token });
    if (isVideo) {
      for (let i = 0; i < 30; i++) {
        const s = await graph<{ status_code: string }>(`/${container.id}`, { fields: "status_code", access_token: account.access_token }, "GET");
        if (s.status_code === "FINISHED") break;
        if (s.status_code === "ERROR") throw new Error("Instagram could not process the video");
        await new Promise((r) => setTimeout(r, 3000));
      }
    }
    const r = await graph<{ id: string }>(`/${account.external_id}/media_publish`, { creation_id: container.id, access_token: account.access_token });
    return r.id;
  }
  throw new Error(`Publishing to ${account.platform} is not supported yet`);
}

export function accountFor(businessId: string, platform: string) {
  return get<{ id: string; platform: string; external_id: string; access_token: string }>(
    "SELECT id, platform, external_id, access_token FROM social_accounts WHERE business_id = ? AND platform = ? AND status = 'connected' ORDER BY created_at DESC LIMIT 1", businessId, platform.toLowerCase());
}
