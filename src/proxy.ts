import type { NextRequest } from "next/server";
import { showLoginInPlace } from "@/lib/auth/login-in-place";
import { auth } from "@/lib/auth/server";

const requireSession = auth.middleware({
  loginUrl: "/login",
});

/** Next.js 16 proxy — guests see the login screen at the URL they asked for. */
export default async function proxy(request: NextRequest) {
  return showLoginInPlace(request, await requireSession(request));
}

export const config = {
  matcher: [
    /*
     * Protect shop + admin app.
     * Leave auth pages, privacy, Neon Auth API, static assets, robots and the web manifest public.
     */
    "/((?!login|register|privacy|api/auth|_next/static|_next/image|favicon.ico|images|robots.txt|manifest.webmanifest).*)",
  ],
};
