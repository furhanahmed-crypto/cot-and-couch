import { describe, expect, it } from "vitest";
import { ROUTES } from "./routes";

describe("ROUTES.admin.productsIn", () => {
  it("filters by category only", () => {
    expect(ROUTES.admin.productsIn({ category: "c1" })).toBe("/admin/products?category=c1");
  });

  it("adds a brand or quality when given", () => {
    expect(ROUTES.admin.productsIn({ category: "c1", brand: "b1" })).toBe("/admin/products?category=c1&brand=b1");
    expect(ROUTES.admin.productsIn({ category: "c1", quality: "q1" })).toBe("/admin/products?category=c1&quality=q1");
  });
});

describe("ROUTES.admin.ordersMatching", () => {
  it("encodes the search text", () => {
    expect(ROUTES.admin.ordersMatching("+91 98765 43210")).toBe("/admin/orders?q=%2B91%2098765%2043210");
  });
});
