import * as schema from "@/db/schema";
import type { SeededColour } from "./catalogue";
import {
  COT_ADDONS,
  COT_LONG_LENGTH_IN,
  COT_QUALITIES,
  COT_SIZES,
  STORAGE_LOW_RANGE_SLUGS,
  type CotQualitySeed,
  type CotSizePrice,
} from "./data/cots";
import { COT_DESCRIPTIONS } from "./data/descriptions";
import { db } from "./db";
import { lowestPriceOf, newId, rankByLowestPrice, toMoney, toSkuPart, toSlug } from "./helpers";
import type { SeededAddon, SeededCategory, SeededVariant } from "./types";

/** One product per range on the client sheets; its quality is that range. */
type CotRange = CotQualitySeed & { qualityId: string; productId: string; productName: string };
type CotVariant = SeededVariant & { lengthIn: number | null; widthIn: number | null; colourId: string };
type LengthOption = { lengthIn: number | null; mrp: number; price: number };

/** One size price as 1 or 2 lengths: the base size, plus 78 in when the sheet gives an extra. */
function toLengthOptions(sizePrice: CotSizePrice): LengthOption[] {
  const base = COT_SIZES[sizePrice.size];
  const options: LengthOption[] = [{ lengthIn: base.lengthIn, mrp: sizePrice.mrp ?? sizePrice.price, price: sizePrice.price }];
  if (sizePrice.extraFor78 === undefined) return options;
  // Sheets give no MRP for 78 in: store selling price as MRP (no discount shown).
  const price78 = sizePrice.price + sizePrice.extraFor78;
  options.push({ lengthIn: COT_LONG_LENGTH_IN, mrp: price78, price: price78 });
  return options;
}

/** Every size, length and wood finish of one range. */
function buildVariants(range: CotRange, colours: SeededColour[]): CotVariant[] {
  return range.prices.flatMap((sizePrice) =>
    toLengthOptions(sizePrice).flatMap((option) =>
      colours.map((colour) => ({
        id: newId(),
        productId: range.productId,
        productName: range.productName,
        sku: ["COT", range.slug, sizePrice.size, option.lengthIn ?? "", colour.name].filter(Boolean).map(String).map(toSkuPart).join("-"),
        sizeLabel: sizePrice.size,
        lengthIn: option.lengthIn,
        widthIn: COT_SIZES[sizePrice.size].widthIn,
        seats: null,
        qualityId: range.qualityId,
        qualityName: range.name,
        colourId: colour.id,
        colourName: colour.name,
        mrp: option.mrp,
        price: option.price,
      })),
    ),
  );
}

function toVariantRow(variant: CotVariant, sortPriority: number) {
  return {
    id: variant.id, productId: variant.productId, sku: variant.sku, sizeLabel: variant.sizeLabel,
    lengthIn: variant.lengthIn, widthIn: variant.widthIn, qualityId: variant.qualityId, colourId: variant.colourId,
    mrp: toMoney(variant.mrp), price: toMoney(variant.price), sortPriority,
  };
}

/** Category-wide add-ons. Storage uses Ideal/Optimum/Essential vs other ranges; the rest use the sheet price list. */
function buildAddons(ranges: CotRange[]): SeededAddon[] {
  return COT_ADDONS.map((addon) => ({
    id: newId(),
    name: addon.name,
    prices: Object.fromEntries(
      ranges.flatMap((range) => {
        const price = addon.storagePrices
          ? addon.storagePrices[STORAGE_LOW_RANGE_SLUGS.has(range.slug) ? "low" : "high"]
          : addon.prices[range.priceList];
        const isOffered = price !== undefined && (!addon.qualitySlug || addon.qualitySlug === range.slug);
        return isOffered ? [[range.qualityId, price]] : [];
      }),
    ),
  }));
}

export async function seedCots(categoryId: string, colours: SeededColour[]): Promise<SeededCategory> {
  const ranges: CotRange[] = COT_QUALITIES.map((quality) => ({
    ...quality, qualityId: newId(), productId: newId(), productName: `${quality.name} Cot`,
  }));
  const variants = ranges.flatMap((range) => buildVariants(range, colours));
  const addons = buildAddons(ranges);

  const sortPriorities = rankByLowestPrice(lowestPriceOf(ranges.map((range) => range.productId), variants));

  await db.batch([
    db.insert(schema.qualities).values(
      ranges.map((range, index) => ({
        id: range.qualityId, categoryId, name: range.name, slug: range.slug,
        description: range.description, warrantyYears: range.warrantyYears, sortPriority: sortPriorities[index],
      })),
    ),
    db.insert(schema.products).values(
      ranges.map((range, index) => ({
        id: range.productId, categoryId, name: range.productName, slug: toSlug(range.productName),
        description: COT_DESCRIPTIONS[toSlug(range.productName)] ?? null,
        status: "published" as const, sortPriority: sortPriorities[index],
        isFeatured: sortPriorities[index] === 1, // demo: the cheapest product of each category is featured
      })),
    ),
    db.insert(schema.productVariants).values(variants.map((variant, index) => toVariantRow(variant, index + 1))),
    db.insert(schema.addons).values(
      COT_ADDONS.map((addon, index) => ({
        id: addons[index].id, categoryId, name: addon.name, sizeLabel: addon.sizeLabel, sortPriority: index + 1,
      })),
    ),
    db.insert(schema.addonPrices).values(
      addons.flatMap((addon) =>
        Object.entries(addon.prices).map(([qualityId, price]) => ({ addonId: addon.id, qualityId, price: toMoney(price) })),
      ),
    ),
  ]);

  return { productIds: ranges.map((range) => range.productId), variants, addons };
}
