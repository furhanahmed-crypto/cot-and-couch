import { describe, expect, test } from "vitest";
import { safeReturnTo } from "./return-to";

describe("safeReturnTo", () => {
  test("keeps an in-app path with its query", () => {
    expect(safeReturnTo("/admin")).toBe("/admin");
    expect(safeReturnTo("/admin/orders?status=new&page=2")).toBe("/admin/orders?status=new&page=2");
  });

  test("sends a direct visit to the login or register page home", () => {
    expect(safeReturnTo("/login")).toBe("/");
    expect(safeReturnTo("/register?x=1")).toBe("/");
  });

  test("rejects anything that could leave the site", () => {
    for (const value of ["https://evil.test", "//evil.test", "/\\evil.test", "/\t/evil.test", "admin", "", null]) {
      expect(safeReturnTo(value)).toBe("/");
    }
  });
});
