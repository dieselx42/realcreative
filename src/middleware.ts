import { NextResponse, type NextRequest } from "next/server";

/**
 * Locks /admin behind HTTP Basic auth.
 *
 * Fails CLOSED: if ADMIN_PASSWORD is not set in the environment, the admin is
 * disabled entirely rather than left open. Set ADMIN_PASSWORD in Vercel
 * (Project → Settings → Environment Variables) to enable it. Any username works;
 * only the password is checked.
 */
export const config = {
  matcher: ["/admin/:path*"],
};

/** Constant-time string comparison (no early exit on the first mismatch). */
function safeEqual(a: string, b: string): boolean {
  let diff = a.length ^ b.length;
  const length = Math.max(a.length, b.length);
  for (let i = 0; i < length; i += 1) {
    diff |= (a.charCodeAt(i) || 0) ^ (b.charCodeAt(i) || 0);
  }
  return diff === 0;
}

const NO_INDEX = "noindex, nofollow";

export function middleware(request: NextRequest) {
  const password = process.env.ADMIN_PASSWORD;

  if (!password) {
    return new NextResponse(
      "Admin is disabled. Set the ADMIN_PASSWORD environment variable to enable it.",
      { status: 503, headers: { "X-Robots-Tag": NO_INDEX } },
    );
  }

  const header = request.headers.get("authorization") ?? "";
  if (header.startsWith("Basic ")) {
    try {
      const decoded = atob(header.slice(6));
      const separator = decoded.indexOf(":");
      const supplied = separator >= 0 ? decoded.slice(separator + 1) : "";
      if (safeEqual(supplied, password)) {
        const response = NextResponse.next();
        response.headers.set("X-Robots-Tag", NO_INDEX);
        response.headers.set("Cache-Control", "no-store");
        return response;
      }
    } catch {
      // Malformed header — fall through to the 401 challenge.
    }
  }

  return new NextResponse("Authentication required.", {
    status: 401,
    headers: {
      "WWW-Authenticate": 'Basic realm="My Restaurant Score admin", charset="UTF-8"',
      "X-Robots-Tag": NO_INDEX,
    },
  });
}
