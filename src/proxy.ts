import { NextResponse, type NextRequest } from "next/server";

const APP_PATHS = ["/home", "/assistant", "/create", "/campaigns", "/library", "/brand", "/calendar", "/social", "/analytics", "/billing", "/admin", "/tools", "/search", "/studio", "/leads", "/website"];

/** Redirects signed-out visitors away from the workspace. Full signature checks happen in API routes. */
export function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const hasSession = Boolean(req.cookies.get("mm_session")?.value);
  if (!hasSession && APP_PATHS.some((p) => pathname === p || pathname.startsWith(p + "/"))) {
    const url = new URL("/login", req.url);
    url.searchParams.set("next", pathname);
    return NextResponse.redirect(url);
  }
  if (hasSession && (pathname === "/login" || pathname === "/signup")) return NextResponse.redirect(new URL("/home", req.url));
  return NextResponse.next();
}

export const config = { matcher: ["/((?!api|_next|favicon.ico).*)"] };
