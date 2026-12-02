import { RECLINER_PRODUCTS } from "./data/recliners";
import { RECLINER_DESCRIPTIONS } from "./data/descriptions";
import { seedRangeCategory } from "./ranges";
import type { SeededCategory } from "./types";
import type { RangeProductSeed } from "./data/sofas";

type ReclinerSeedOptions = {
  /** Only these products (default: all). scripts/add-recliners.ts passes the ones a database lacks. */
  products?: RangeProductSeed[];
  /** Off when adding to a live catalogue. */
  featureFirst?: boolean;
  sortOffset?: number;
};

/** Recliners keep the sheet's order: Affordable, Premium, then the High Back Recliner Seat. */
export function seedRecliners(categoryId: string, options: ReclinerSeedOptions = {}): Promise<SeededCategory> {
  const { products = RECLINER_PRODUCTS, featureFirst = true, sortOffset = 0 } = options;
  return seedRangeCategory({
    categoryId, skuPrefix: "RECL", products, descriptions: RECLINER_DESCRIPTIONS, order: "as-listed", featureFirst, sortOffset,
  });
}
