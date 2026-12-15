/** Category slugs used in code. The only place these strings may appear. */
export const CATEGORY_SLUGS = {
  mattresses: "mattresses",
  cots: "cots",
  sofas: "sofas",
  recliners: "recliners",
} as const;

export type CategorySlug = (typeof CATEGORY_SLUGS)[keyof typeof CATEGORY_SLUGS];

/** Admin and DB say "Cots"; the shop says "Beds". */
const SHOP_CATEGORY_NAMES: Record<string, string> = {
  [CATEGORY_SLUGS.cots]: "Beds",
};

export function getShopCategoryName(slug: string, name: string): string {
  return SHOP_CATEGORY_NAMES[slug] ?? name;
}

export function getCategoryCoverImage(slug: string): string {
  return `/images/${slug}/cover.jpg`;
}

/**
 * Which optional axes show on product variants for a category.
 * Stored on `categories` (admin toggles). Size label is always available.
 */
export type VariantFields = {
  dimensions: boolean;
  thickness: boolean;
  seats: boolean;
  colour: boolean;
};

/** Map a category row's flags into the shape the product editor expects. */
export function toVariantFields(category: {
  useDimensions: boolean;
  useThickness: boolean;
  useSeats: boolean;
  useColour: boolean;
}): VariantFields {
  return {
    dimensions: category.useDimensions,
    thickness: category.useThickness,
    seats: category.useSeats,
    colour: category.useColour,
  };
}

/** Seed / migration defaults that match the client price lists. */
export const SEED_VARIANT_FIELDS: Record<CategorySlug, VariantFields> = {
  [CATEGORY_SLUGS.mattresses]: { dimensions: true, thickness: true, seats: false, colour: false },
  [CATEGORY_SLUGS.cots]: { dimensions: true, thickness: false, seats: false, colour: true },
  [CATEGORY_SLUGS.sofas]: { dimensions: false, thickness: false, seats: true, colour: false },
  [CATEGORY_SLUGS.recliners]: { dimensions: false, thickness: false, seats: false, colour: false },
};

/** Sofas have add-ons per product; cots have them per category. */
export function hasProductAddons(categorySlug: string): boolean {
  return categorySlug === CATEGORY_SLUGS.sofas;
}

/** The size chips' title on the product page. The sofa price list calls it "Model"; recliners come in types. */
const SIZE_AXIS_LABELS: Record<string, string> = {
  [CATEGORY_SLUGS.sofas]: "Model",
  [CATEGORY_SLUGS.recliners]: "Type",
};

export function getSizeAxisLabel(categorySlug: string): string {
  return SIZE_AXIS_LABELS[categorySlug] ?? "Size";
}

/** Shop and admin label for the quality axis. Cots use "Range" (client wording). */
export function getQualityAxisLabel(categorySlug: string): string {
  return categorySlug === CATEGORY_SLUGS.cots ? "Range" : "Quality";
}

export function getQualityAxisLabelPlural(categorySlug: string): string {
  return categorySlug === CATEGORY_SLUGS.cots ? "Ranges" : "Qualities";
}

const SOFA_SHEET_NOTES = [
  "Any design and any customisation in size, fabric or design pattern will be manufactured.",
  "Sofas are manufactured fresh, on order. Delivery takes 3 to 10 days depending on the model.",
  "Prices vary for modern designs / premium fabrics selected.",
];

/** Notes printed on the client's price list, shown on that category's product pages. */
const CATEGORY_NOTES: Record<string, string[]> = {
  // Source: docs/pricelist/cot-pricelist (notes on both client cot sheets).
  [CATEGORY_SLUGS.cots]: [
    "Any modern designs can be manufactured in the Ideal, Optimum and Cushion ranges, and in the Prime, Premium and Royal ranges.",
    "Prices for Pandiri cots and heavy carving make teakwood will be given as per design selected.",
    "After service available.",
  ],
  // Source: docs/pricelist/sofa-pricelist (footer of the client's sofa sheet, which also prices recliners).
  [CATEGORY_SLUGS.sofas]: SOFA_SHEET_NOTES,
  [CATEGORY_SLUGS.recliners]: SOFA_SHEET_NOTES,
};

export function getCategoryNotes(categorySlug: string): string[] {
  return CATEGORY_NOTES[categorySlug] ?? [];
}
