import { NextResponse } from "next/server";
import { businessForUser, userFromRequest, type Business, type User } from "./auth";
import { choicesFromRequest, withEngines } from "./engine-context";

export class HttpError extends Error {
  constructor(public status: number, message: string, public data?: unknown) {
    super(message);
  }
}

export type Ctx = { user: User; business: Business; req: Request; params: Record<string, string | string[]> };
type RouteContext = { params: Promise<Record<string, string | string[]>> };

export function ok(data: unknown, init?: ResponseInit) {
  return NextResponse.json(data, init);
}

function handleError(e: unknown) {
  if (e instanceof HttpError) return NextResponse.json({ error: e.message, data: e.data }, { status: e.status });
  console.error("[api]", e);
  const msg = e instanceof Error ? e.message : "Unexpected error";
  return NextResponse.json({ error: msg }, { status: 500 });
}

/** Wraps a route handler: resolves the signed-in user and their (tenant) business. */
export function authed(fn: (ctx: Ctx) => Promise<Response | unknown> | Response | unknown, opts: { admin?: boolean } = {}) {
  return async (req: Request, context: RouteContext) => {
    try {
      const user = userFromRequest(req);
      if (!user) throw new HttpError(401, "Please sign in");
      if (opts.admin && user.role !== "admin") throw new HttpError(403, "Admin access required");
      const business = businessForUser(user.id);
      const params = context?.params ? await context.params : {};
      const res = await withEngines(choicesFromRequest(req), () => fn({ user, business, req, params }));
      return res instanceof Response ? res : NextResponse.json(res ?? { ok: true });
    } catch (e) {
      return handleError(e);
    }
  };
}

export function open(fn: (req: Request, params: Record<string, string | string[]>) => Promise<Response | unknown> | Response | unknown) {
  return async (req: Request, context: RouteContext) => {
    try {
      const params = context?.params ? await context.params : {};
      const res = await fn(req, params);
      return res instanceof Response ? res : NextResponse.json(res ?? { ok: true });
    } catch (e) {
      return handleError(e);
    }
  };
}

export async function body<T = Record<string, unknown>>(req: Request): Promise<T> {
  try {
    return (await req.json()) as T;
  } catch {
    throw new HttpError(400, "Invalid JSON body");
  }
}

export function str(v: unknown, max = 5000): string {
  return typeof v === "string" ? v.slice(0, max).trim() : "";
}
export function param(params: Record<string, string | string[]>, key: string): string {
  const v = params[key];
  return Array.isArray(v) ? v.join("/") : v || "";
}
