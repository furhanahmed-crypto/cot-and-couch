import { describe, expect, test } from "vitest";
import { addonPriceGridSchema, colourFormSchema, qualityFormSchema } from "@/validation/catalogue";
import { bulkVariantsSchema, imageFileSchema, imageOrderSchema, productSpecsSchema, variantFormSchema } from "@/validation/products";

const productId = "8f8a2a3c-6b7d-4e2f-9a1b-1c2d3e4f5a6b";

describe("variantFormSchema", () => {
  const base = { productId, sizeLabel: "King", mrp: "20000", price: "18800" };

  test("turns form strings into numbers and empty optional fields into null", () => {
    const parsed = variantFormSchema.parse({ ...base, lengthIn: "75", thicknessIn: "" });
    expect(parsed).toMatchObject({ price: 18800, mrp: 20000, lengthIn: 75, thicknessIn: null });
  });

  test("rejects a price of 0", () => {
    expect(variantFormSchema.safeParse({ ...base, price: "0" }).error?.issues[0].message).toBe("Price must be more than 0");
  });

  test("requires MRP", () => {
    expect(variantFormSchema.safeParse({ productId, sizeLabel: "King", price: "18800", mrp: "" }).success).toBe(false);
  });

  test("rejects an MRP below the price, on the MRP field", () => {
    const issue = variantFormSchema.safeParse({ ...base, mrp: "10000" }).error?.issues[0];
    expect(issue?.message).toBe("MRP cannot be lower than the price");
    expect(issue?.path).toEqual(["mrp"]);
  });
});

describe("bulkVariantsSchema", () => {
  test("caps the number of combinations", () => {
    const sizes = Array.from({ length: 30 }, (_, index) => ({ sizeLabel: `S${index}` }));
    const ids = Array.from({ length: 20 }, () => productId);
    expect(
      bulkVariantsSchema.safeParse({
        productId,
        sizes,
        qualityIds: ids,
        qualityPrices: ids.map((qualityId) => ({ qualityId, mrp: "120", price: "100" })),
      }).success,
    ).toBe(false);
  });

  test("needs a price row per selected quality", () => {
    const result = bulkVariantsSchema.safeParse({
      productId,
      sizes: [{ sizeLabel: "King" }],
      qualityIds: [productId],
      qualityPrices: [],
    });
    expect(result.success).toBe(false);
  });

  test("needs a combo price per size and thickness when there are no qualities", () => {
    const result = bulkVariantsSchema.safeParse({
      productId,
      sizes: [{ sizeLabel: "King" }, { sizeLabel: "Queen" }],
      thicknessIns: ["6", "8"],
      comboPrices: [{ sizeLabel: "King", thicknessIn: "6", mrp: "100", price: "90" }],
    });
    expect(result.success).toBe(false);

    const ok = bulkVariantsSchema.safeParse({
      productId,
      sizes: [{ sizeLabel: "King" }],
      thicknessIns: ["6"],
      comboPrices: [{ sizeLabel: "King", thicknessIn: "6", mrp: "100", price: "90" }],
    });
    expect(ok.success).toBe(true);
  });
});

test("spec labels must be unique", () => {
  const specs = [{ label: "Comfort", value: "Firm" }, { label: "comfort", value: "Soft" }];
  expect(productSpecsSchema.safeParse({ productId, specs }).error?.issues[0].message).toBe("Each spec label can be used once");
});

test("colour hex must be #RRGGBB", () => {
  expect(colourFormSchema.safeParse({ name: "Teak", hex: "brown" }).success).toBe(false);
  expect(colourFormSchema.safeParse({ name: "Teak", hex: "#C19A6B" }).success).toBe(true);
});

test("warranty years: empty is allowed, 0 is not", () => {
  const base = { categoryId: productId, name: "Ideal Range" };
  expect(qualityFormSchema.parse({ ...base, warrantyYears: "" }).warrantyYears).toBeNull();
  expect(qualityFormSchema.safeParse({ ...base, warrantyYears: "0" }).success).toBe(false);
});

test("price grid cells need a price above 0", () => {
  const cell = { addonId: productId, qualityId: productId, price: "0" };
  expect(addonPriceGridSchema.safeParse({ addonIds: [productId], cells: [cell] }).success).toBe(false);
});

describe("imageFileSchema", () => {
  const photo = (type: string, bytes: number) => new File([new Uint8Array(bytes)], "photo", { type });

  test("accepts JPG, PNG, WebP and AVIF photos up to 4 MB", () => {
    for (const type of ["image/jpeg", "image/png", "image/webp", "image/avif"]) {
      expect(imageFileSchema.safeParse(photo(type, 1000)).success).toBe(true);
    }
    expect(imageFileSchema.safeParse(photo("image/jpeg", 4 * 1024 * 1024)).success).toBe(true);
  });

  test("rejects other file types, big files and missing files", () => {
    expect(imageFileSchema.safeParse(photo("application/pdf", 1000)).success).toBe(false);
    expect(imageFileSchema.safeParse(photo("image/gif", 1000)).success).toBe(false);
    expect(imageFileSchema.safeParse(photo("image/jpeg", 4 * 1024 * 1024 + 1)).success).toBe(false);
    expect(imageFileSchema.safeParse(null).success).toBe(false);
  });
});

describe("imageOrderSchema", () => {
  test("needs at least one photo id", () => {
    expect(imageOrderSchema.safeParse({ productId: crypto.randomUUID(), imageIds: [] }).success).toBe(false);
    expect(imageOrderSchema.safeParse({ productId: crypto.randomUUID(), imageIds: [crypto.randomUUID()] }).success).toBe(true);
  });
});
