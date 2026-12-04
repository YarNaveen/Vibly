import path from "node:path";

/** Central runtime configuration. Every external provider is optional: when a key is
 *  missing the platform runs that capability in demo mode so the product is usable locally. */
export const APP_NAME = process.env.NEXT_PUBLIC_APP_NAME || "MarketMitra AI";

export const DATA_DIR = process.env.DATA_DIR || path.join(process.cwd(), "data");
export const STORAGE_DIR = path.join(DATA_DIR, "storage");
export const DB_PATH = path.join(DATA_DIR, "app.db");

export const env = {
  anthropicModel: process.env.ANTHROPIC_MODEL || "claude-opus-5-5",
  hasAnthropic: Boolean(process.env.ANTHROPIC_API_KEY || process.env.ANTHROPIC_AUTH_TOKEN),
  kieKey: process.env.KIE_API_KEY || "",
  kieBase: process.env.KIE_BASE_URL || "https://api.kie.ai",
  kieImageModel: process.env.KIE_IMAGE_MODEL || "z-image",
  kieImageToVideoModel: process.env.KIE_I2V_MODEL || "kling/v2-1-pro",
  kieTextToVideoModel: process.env.KIE_T2V_MODEL || "grok-imagine/text-to-video",
  kieTtsModel: process.env.KIE_TTS_MODEL || "elevenlabs/text-to-speech-turbo-2-5",
  publicBaseUrl: process.env.PUBLIC_BASE_URL || "",
  adminEmails: (process.env.ADMIN_EMAILS || "").split(",").map((s) => s.trim().toLowerCase()).filter(Boolean),
  razorpayKeyId: process.env.RAZORPAY_KEY_ID || "",
  razorpayKeySecret: process.env.RAZORPAY_KEY_SECRET || "",
  metaAppId: process.env.META_APP_ID || "",
  metaAppSecret: process.env.META_APP_SECRET || "",
  whatsappToken: process.env.WHATSAPP_TOKEN || "",
  whatsappPhoneNumberId: process.env.WHATSAPP_PHONE_NUMBER_ID || "",
  whatsappVerifyToken: process.env.WHATSAPP_VERIFY_TOKEN || "",
  signupBonusCredits: Number(process.env.SIGNUP_BONUS_CREDITS || 50),
};

export function providerStatus() {
  return {
    llm: env.hasAnthropic ? "claude" : "demo",
    image: env.kieKey ? "kie" : "demo",
    video: env.kieKey ? "kie" : "demo",
    tts: env.kieKey ? "kie" : "browser",
    payments: env.razorpayKeyId ? "razorpay" : "demo",
    social: env.metaAppId ? "meta" : "not-configured",
    whatsapp: env.whatsappToken ? "cloud-api" : "not-configured",
  };
}
