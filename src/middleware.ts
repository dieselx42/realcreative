import { NextResponse, type NextRequest } from "next/server";

import {
  SESSION_COOKIE,
  safeNextPath,
  sessionSecret,
  verifySessionToken,
} from "@/lib/admin-session";

/**
 * Locks /admin behind a login page and a signed session cookie.
 *
 * - No valid session  → redirected to /admin/login (the only /admin page that is
 *   reachable without one).
 * - Fails CLOSED: with ADMIN_PASSWORD unset the admin is disabled, not open.
 * - Every /admin response is marked no-store, noindex, un-frameable and sends no
 *   referrer, so admin pages are never cached, indexed or embedded.
 */
export const config = {
  matcher: ["/admin", "/admin/:path*"],
};

function hardened(response: NextResponse): NextResponse {
  response.headers.set("X-Robots-Tag", "noindex, nofollow, noarchive");
  response.headers.set("Cache-Control", "no-store, max-age=0");
  response.headers.set("X-Frame-Options", "DENY");
  response.headers.set("Content-Security-Policy", "frame-ancestors 'none'");
  response.headers.set("Referrer-Policy", "no-referrer");
  response.headers.set("X-Content-Type-Options", "nosniff");
  return response;
}

export async function middleware(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const secret = await sessionSecret();

  if (!secret) {
    return hardened(
      new NextResponse(
        "Admin is disabled. Set the ADMIN_PASSWORD environment variable to enable it.",
        { status: 503 },
      ),
    );
  }

  const signedIn = await verifySessionToken(
    request.cookies.get(SESSION_COOKIE)?.value,
    secret,
  );

  const isLogin = pathname === "/admin/login" || pathname === "/admin/login/";

  if (isLogin) {
    // Already signed in: skip the form.
    if (signedIn && request.method === "GET") {
      const next = safeNextPath(request.nextUrl.searchParams.get("next"));
      return hardened(NextResponse.redirect(new URL(next, request.url)));
    }
    return hardened(NextResponse.next());
  }

  if (!signedIn) {
    const url = new URL("/admin/login", request.url);
    url.searchParams.set("next", safeNextPath(`${pathname}${search}`));
    return hardened(NextResponse.redirect(url));
  }

  return hardened(NextResponse.next());
}
