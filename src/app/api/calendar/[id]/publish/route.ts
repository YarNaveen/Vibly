import { authed, param, HttpError } from "@/lib/api";
import { get, update, audit, track } from "@/lib/db";
import { accountFor, publishToMeta } from "@/lib/social";
import type { Asset } from "@/lib/storage";

/** Publish an approved post now via the official API. Requires a connected account. */
export const POST = authed(async ({ business, params, user }) => {
  const post = get<{ id: string; platform: string; caption: string; asset_id: string | null }>("SELECT * FROM scheduled_posts WHERE id = ? AND business_id = ?", param(params, "id"), business.id);
  if (!post) throw new HttpError(404, "Post not found");
  if (!post.asset_id) throw new HttpError(400, "Attach a poster or video to this post first");
  const asset = get<Asset>("SELECT * FROM assets WHERE id = ? AND business_id = ?", post.asset_id, business.id)!;
  if (asset.status !== "approved") throw new HttpError(400, "Only approved content can be published. Approve it in the campaign first.");
  const account = accountFor(business.id, post.platform);
  if (!account) throw new HttpError(400, `Connect your ${post.platform} account in Social Accounts first.`);
  try {
    const externalId = await publishToMeta(account, asset, post.caption);
    update("scheduled_posts", post.id, { status: "published", external_post_id: externalId, error: null });
    audit("agent", "post.published", user.id, post.id, { platform: post.platform, externalId });
    track(business.id, "post.published", { platform: post.platform });
    return { ok: true, externalId };
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    update("scheduled_posts", post.id, { status: "failed", error: msg });
    throw new HttpError(502, msg);
  }
});
