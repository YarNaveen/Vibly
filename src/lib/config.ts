import path from "node:path";

/** Central runtime configuration. Every external provider is optional: when a key is
 *  missing the platform runs that capability in demo mode so the product is usable locally. */
export const APP_NAME = process.env.NEXT_PUBLIC_APP_NAME || "NFC Marketing Mitra";

export const DATA_DIR = process.env.DATA_DIR || path.join(process.cwd(), "data");
export const STORAGE_DIR = path.join(DATA_DIR, "storage");
export const DB_PATH = path.join(DATA_DIR, "app.db");

export const env = {
  anthropicModel: process.env.ANTHROPIC_MODEL || "claude-opus-5-5",
  hasAnthropic: Boolean(process.env.ANTHROPIC_API_KEY || process.env.ANTHROPIC_AUTH_TOKEN),
  kieKey: process.env.KIE_API_KEY || "",
  kieBase: process.env.KIE_BASE_URL || "https://api.kie.ai",
  kieUploadBase: process.env.KIE_UPLOAD_BASE_URL || process.env.KIE_BASE_URL || "https://api.kie.ai",
  kieImageModel: process.env.KIE_IMAGE_MODEL || "z-image",
  kieImageToVideoModel: process.env.KIE_I2V_MODEL || "kling/v2-1-pro",
  kieTextToVideoModel: process.env.KIE_T2V_MODEL || "grok-imagine/text-to-video",
  kieTtsModel: process.env.KIE_TTS_MODEL || "elevenlabs/text-to-speech-turbo-2-5",
  // Google Gemini (your own key from aistudio.google.com): writing, Nano Banana images, Omni video, voices
  geminiKey: process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY || "",
  geminiBase: process.env.GEMINI_BASE_URL || "https://generativelanguage.googleapis.com",
  geminiTextModel: process.env.GEMINI_TEXT_MODEL || "gemini-3.8-flash",
  geminiProModel: process.env.GEMINI_PRO_MODEL || "gemini-3.1-pro-preview",
  geminiImageModel: process.env.GEMINI_IMAGE_MODEL || "gemini-nano-banana-2.1",
  geminiImageProModel: process.env.GEMINI_IMAGE_PRO_MODEL || "gemini-3-pro-image",
  geminiVideoModel: process.env.GEMINI_VIDEO_MODEL || "gemini-omni-1.2-flash",
  geminiTtsModel: process.env.GEMINI_TTS_MODEL || "gemini-3.8-flash-tts",
  // Free / free-tier providers
  groqKey: process.env.GROQ_API_KEY || "",
  groqModel: process.env.GROQ_MODEL || "openai/gpt-oss-120b",
  openrouterKey: process.env.OPENROUTER_API_KEY || "",
  openrouterModel: process.env.OPENROUTER_MODEL || "openrouter/free",
  pollinationsKey: process.env.POLLINATIONS_API_KEY || "",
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
  placesKey: process.env.GOOGLE_PLACES_API_KEY || "",
  resendKey: process.env.RESEND_API_KEY || "",
  outreachFrom: process.env.OUTREACH_FROM || "",
  outreachReplyTo: process.env.OUTREACH_REPLY_TO || "",
  outreachCompany: process.env.OUTREACH_COMPANY || "NFC Marketing Mitra",
  outreachAddress: process.env.OUTREACH_ADDRESS || "",
  outreachDailyLimit: Number(process.env.OUTREACH_DAILY_LIMIT || 40),
  inboundSecret: process.env.INBOUND_EMAIL_SECRET || "",
};

export function providerStatus() {
  return {
    llm: env.hasAnthropic ? "claude" : env.geminiKey ? "gemini" : env.groqKey ? "groq" : env.openrouterKey ? "openrouter" : "demo",
    gemini: env.geminiKey ? "configured" : "not-configured",
    image: env.kieKey ? "kie" : "demo",
    video: env.kieKey ? "kie" : "demo",
    tts: env.kieKey ? "kie" : "browser",
    payments: env.razorpayKeyId ? "razorpay" : "demo",
    social: env.metaAppId ? "meta" : "not-configured",
    whatsapp: env.whatsappToken ? "cloud-api" : "not-configured",
    leads: env.placesKey ? "google-places" : "demo",
    email: env.resendKey && env.outreachFrom ? "resend" : "demo",
  };
}
