import { describe, expect, test } from "vitest";
import { getAddonUnitPrice, getUnitTotal, listOfferedAddons, listProductQualities } from "@/lib/pricing";

const king = { qualityId: "ideal", sizeLabel: "King", seats: null };
const sofa = { qualityId: "affordable", sizeLabel: "3+1+1 / 3+2", seats: 5 };

describe("getAddonUnitPrice", () => {
  test("returns the price for the variant's quality", () => {
    const storage = { sizeLabel: "King", prices: { ideal: 5800 } };
    expect(getAddonUnitPrice(storage, king)).toBe(5800);
  });

  test("is null when the add-on has no price for the quality", () => {
    const tableOnlyPremium = { sizeLabel: null, prices: { premium: 12000 } };
    expect(getAddonUnitPrice(tableOnlyPremium, sofa)).toBeNull();
  });

  test("is null for another size (King storage on a Queen)", () => {
    const storage = { sizeLabel: "King", prices: { ideal: 5800 } };
    expect(getAddonUnitPrice(storage, { ...king, sizeLabel: "Queen" })).toBeNull();
  });

  test("is one fixed price whatever the seat count", () => {
    const bed = { sizeLabel: null, prices: { affordable: 14500 } };
    expect(getAddonUnitPrice(bed, sofa)).toBe(14500);
  });
});

describe("listOfferedAddons", () => {
  test("keeps only add-ons priced for the variant", () => {
    const addons = [
      { id: "a", sizeLabel: null, prices: { ideal: 3500 } },
      { id: "b", sizeLabel: "Queen", prices: { ideal: 4800 } },
    ];
    expect(listOfferedAddons(addons, king).map((addon) => addon.id)).toEqual(["a"]);
  });
});

describe("getUnitTotal", () => {
  test("adds add-on prices to the variant price", () => {
    expect(getUnitTotal(18800, [5800, 3500])).toBe(28100);
  });
});

describe("listProductQualities", () => {
  const qualities = [{ id: "affordable" }, { id: "premium" }, { id: "luxury" }];

  test("keeps only the qualities the product's variants use", () => {
    const variants = [{ qualityId: "premium" }, { qualityId: "premium" }];
    expect(listProductQualities(qualities, variants)).toEqual([{ id: "premium" }]);
  });

  test("returns every quality when no variant has one yet", () => {
    expect(listProductQualities(qualities, [{ qualityId: null }])).toEqual(qualities);
  });
});
