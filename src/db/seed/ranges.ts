import * as schema from "@/db/schema";
import type { RangeProductSeed } from "./data/sofas";
import { db } from "./db";
import { lowestPriceOf, newId, rankByLowestPrice, toMoney, toSkuPart } from "./helpers";
import type { SeededAddon, SeededCategory, SeededVariant } from "./types";

/**
 * Seeds a category priced the way the client's sofa sheet is (sofas, recliners): one product per
 * range row; its quality is that range, and its add-ons are priced for that quality.
 */
type RangeCategorySeed = {
  categoryId: string;
  /** First part of every SKU: "SOFA", "RECL". */
  skuPrefix: string;
  products: RangeProductSeed[];
  /** Keyed by product slug. */
  descriptions: Record<string, string>;
  /** "cheapest-first" ranks products by their lowest price; "as-listed" keeps the data order. */
  order: "cheapest-first" | "as-listed";
  /** Demo seed: mark the first product as featured. Off when adding to a live catalogue. */
  featureFirst: boolean;
  /** Added to every sort priority, so new products go after a category's existing ones. */
  sortOffset?: number;
};

type Range = RangeProductSeed & { productId: string; qualityId: string };
type RangeAddon = SeededAddon & { productId: string; sortPriority: number };

function buildVariants(range: Range, skuPrefix: string): SeededVariant[] {
  return range.variants.map((variant) => ({
    id: newId(),
    productId: range.productId,
    productName: range.name,
    sku: [skuPrefix, range.slug, variant.sizeLabel].map(toSkuPart).join("-"),
    sizeLabel: variant.sizeLabel,
    seats: variant.seats,
    qualityId: range.qualityId,
    qualityName: range.name,
    colourName: null,
    mrp: variant.price,
    price: variant.price,
  }));
}

function buildAddons(range: Range): RangeAddon[] {
  return range.addons.map((addon, index) => ({
    id: newId(),
    productId: range.productId,
    name: addon.name,
    sortPriority: index + 1,
    prices: { [range.qualityId]: addon.price },
  }));
}

function rankRanges(ranges: Range[], variants: SeededVariant[], order: RangeCategorySeed["order"], offset: number): number[] {
  const ranks = order === "cheapest-first"
    ? rankByLowestPrice(lowestPriceOf(ranges.map((range) => range.productId), variants))
    : ranges.map((_, index) => index + 1);
  return ranks.map((rank) => rank + offset);
}

export async function seedRangeCategory(seed: RangeCategorySeed): Promise<SeededCategory> {
  const { categoryId, skuPrefix, products, descriptions, order, featureFirst, sortOffset = 0 } = seed;
  const ranges: Range[] = products.map((product) => ({ ...product, productId: newId(), qualityId: newId() }));
  const variants = ranges.flatMap((range) => buildVariants(range, skuPrefix));
  const addons = ranges.flatMap(buildAddons);

  const sortPriorities = rankRanges(ranges, variants, order, sortOffset);

  // neon-http batches need at least one query; add-on inserts are skipped when there are none.
  const addonQueries = addons.length
    ? [
        db.insert(schema.addons).values(
          addons.map((addon) => ({
            id: addon.id, categoryId, productId: addon.productId, name: addon.name,
            sortPriority: addon.sortPriority,
          })),
        ),
        db.insert(schema.addonPrices).values(
          addons.flatMap((addon) =>
            Object.entries(addon.prices).map(([qualityId, price]) => ({ addonId: addon.id, qualityId, price: toMoney(price) })),
          ),
        ),
      ]
    : [];

  await db.batch([
    db.insert(schema.qualities).values(
      ranges.map((range, index) => ({ id: range.qualityId, categoryId, name: range.name, slug: range.slug, sortPriority: sortPriorities[index] })),
    ),
    db.insert(schema.products).values(
      ranges.map((range, index) => ({
        id: range.productId, categoryId, name: range.name, slug: range.slug, description: descriptions[range.slug] ?? null,
        status: "published" as const, sortPriority: sortPriorities[index],
        isFeatured: featureFirst && sortPriorities[index] === sortOffset + 1,
      })),
    ),
    db.insert(schema.productVariants).values(
      variants.map((variant, index) => ({
        id: variant.id, productId: variant.productId, sku: variant.sku, sizeLabel: variant.sizeLabel,
        seats: variant.seats, qualityId: variant.qualityId,
        mrp: toMoney(variant.mrp ?? variant.price), price: toMoney(variant.price), sortPriority: index + 1,
      })),
    ),
    ...addonQueries,
  ]);

  return { productIds: ranges.map((range) => range.productId), variants, addons };
}
