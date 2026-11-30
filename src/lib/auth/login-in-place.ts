import { NextResponse, type NextRequest } from "next/server";
import { ROUTES } from "@/constants/routes";

/**
 * Turns "redirect to /login" into "show the login screen at this URL", so the
 * person lands on the page they asked for after signing in. The protected page
 * itself is never rendered for a guest. Other responses pass through.
 */
export function showLoginInPlace(request: NextRequest, response: NextResponse | Response): NextResponse | Response {
  const location = response.headers.get("location");
  if (!location || new URL(location, request.url).pathname !== ROUTES.login) return response;

  const rewrite = NextResponse.rewrite(new URL(ROUTES.login, request.url));
  for (const cookie of response.headers.getSetCookie()) rewrite.headers.append("Set-Cookie", cookie);
  return rewrite;
}
