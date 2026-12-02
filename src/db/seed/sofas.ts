import { SOFA_PRODUCTS } from "./data/sofas";
import { SOFA_DESCRIPTIONS } from "./data/descriptions";
import { seedRangeCategory } from "./ranges";
import type { SeededCategory } from "./types";

export function seedSofas(categoryId: string): Promise<SeededCategory> {
  return seedRangeCategory({ categoryId, skuPrefix: "SOFA", products: SOFA_PRODUCTS, descriptions: SOFA_DESCRIPTIONS, order: "cheapest-first", featureFirst: true });
}
