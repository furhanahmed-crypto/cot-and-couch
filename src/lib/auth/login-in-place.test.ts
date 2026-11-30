import { NextRequest, NextResponse } from "next/server";
import { describe, expect, test } from "vitest";
import { showLoginInPlace } from "./login-in-place";

const request = new NextRequest("http://localhost:3000/admin");

describe("showLoginInPlace", () => {
  test("turns a login redirect into a rewrite and keeps the cookies", () => {
    const redirect = NextResponse.redirect("http://localhost:3000/login");
    redirect.headers.append("Set-Cookie", "stale=; Max-Age=0");

    const response = showLoginInPlace(request, redirect);

    expect(response.status).toBe(200);
    expect(response.headers.get("x-middleware-rewrite")).toBe("http://localhost:3000/login");
    expect(response.headers.getSetCookie()).toEqual(["stale=; Max-Age=0"]);
  });

  test("leaves other responses alone", () => {
    const next = NextResponse.next();
    const oauth = NextResponse.redirect("http://localhost:3000/admin");

    expect(showLoginInPlace(request, next)).toBe(next);
    expect(showLoginInPlace(request, oauth)).toBe(oauth);
  });
});
