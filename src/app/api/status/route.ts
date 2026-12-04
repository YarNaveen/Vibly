import { providerStatus, APP_NAME } from "@/lib/config";
import { ok } from "@/lib/api";

export async function GET() {
  return ok({ app: APP_NAME, providers: providerStatus(), time: new Date().toISOString() });
}
