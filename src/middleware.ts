import { type NextRequest, NextResponse } from "next/server";
import createIntlMiddleware from "next-intl/middleware";
import { routing } from "./i18n/routing";

const intlMiddleware = createIntlMiddleware(routing);

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // Admin auth gate — runs before locale detection
  if (pathname.startsWith("/admin")) {
    const hasSession = req.cookies.has("sand_session");
    if (pathname === "/admin/login") {
      if (hasSession) {
        return NextResponse.redirect(new URL("/admin", req.url));
      }
      return NextResponse.next();
    }
    if (!hasSession) {
      const url = new URL("/admin/login", req.url);
      url.searchParams.set("next", pathname);
      return NextResponse.redirect(url);
    }
    return NextResponse.next();
  }

  // Locale routing for everything else
  return intlMiddleware(req);
}

export const config = {
  matcher: [
    // Admin routes (for auth gate)
    "/admin/:path*",
    // All other routes except Next.js internals, API, and static files
    "/((?!_next|api|.*\\..*).*)",
  ],
};
