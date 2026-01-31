import { type NextRequest, NextResponse } from "next/server";

/**
 * Middleware - Handles basic routing only
 *
 * IMPORTANT: Auth protection is handled CLIENT-SIDE by AuthGuard component.
 *
 * Why not middleware?
 * - Next.js middleware runs on the edge and cannot access localStorage
 * - Our JWT tokens are stored in localStorage (not HttpOnly cookies)
 * - GraphQL auth happens at the resolver level anyway
 *
 * This middleware only handles:
 * - Root redirect to dashboard
 * - Basic CORS/headers if needed
 */

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Redirect root to dashboard (AuthGuard will handle auth check)
  if (pathname === "/") {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public files (images, etc.)
     * - api routes
     */
    "/((?!_next/static|_next/image|favicon.ico|api|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
