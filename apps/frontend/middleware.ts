// Route guard for the entire frontend.
// Runs on the Edge before any page renders — checks for a JWT cookie and redirects if missing.

import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const PUBLIC_PATHS = ["/login"]; // Pages that don't require authentication

export function middleware(request: NextRequest) {
  const token = request.cookies.get("dealport_token")?.value;
  const { pathname } = request.nextUrl;

  const isPublic = PUBLIC_PATHS.some((p) => pathname.startsWith(p));

  // No token and trying to access a protected page → redirect to login
  if (!token && !isPublic) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  // Already logged in and visiting /login → redirect to dashboard
  if (token && pathname === "/login") {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  return NextResponse.next();
}

// Tells Next.js which paths this middleware should run on.
// Excludes Next.js internals, static files, and favicon so they load without a token.
export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico|.*\\.svg).*)"],
};
