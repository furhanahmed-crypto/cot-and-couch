import { describe, expect, test } from "vitest";
import { assertNotInUse, isUniqueViolation } from "@/lib/db-errors";

describe("isUniqueViolation", () => {
  test("finds the Postgres code under Drizzle's wrapper", () => {
    const wrapped = { message: "Failed query", cause: { code: "23505", constraint: "product_variants_choice_key" } };
    expect(isUniqueViolation(wrapped)).toBe(true);
    expect(isUniqueViolation(wrapped, "product_variants_choice_key")).toBe(true);
    expect(isUniqueViolation(wrapped, "products_slug_unique")).toBe(false);
  });

  test("is false for other errors", () => {
    expect(isUniqueViolation(new Error("network"))).toBe(false);
    expect(isUniqueViolation({ cause: { code: "23503" } })).toBe(false);
  });
});

describe("assertNotInUse", () => {
  test("allows a delete when nothing uses the row", () => {
    expect(() => assertNotInUse(0)).not.toThrow();
  });

  test("blocks it with a readable message", () => {
    expect(() => assertNotInUse(1)).toThrow("Used by 1 product. Deactivate it instead.");
    expect(() => assertNotInUse(3, "variant")).toThrow("Used by 3 variants. Deactivate it instead.");
  });
});
