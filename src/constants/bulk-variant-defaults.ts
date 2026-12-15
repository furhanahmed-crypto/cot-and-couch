import { CATEGORY_SLUGS } from "@/constants/categories";

export type BulkSizeDefault = { sizeLabel: string; lengthIn: string; widthIn: string };

/**
 * Standard sizes for "Add many", from the client / phase-1 size guides.
 * Mattress sheet uses Diwan for the 48-in width; admin uses Double (same dims).
 * Cot sizes: docs/pricelist/cot-pricelist. Mattress dims: docs/pricelist/mattress-pricelist.
 */
const MATTRESS_SIZES: BulkSizeDefault[] = [
  { sizeLabel: "Single", lengthIn: "72", widthIn: "36" },
  { sizeLabel: "Double", lengthIn: "75", widthIn: "48" },
  { sizeLabel: "Queen", lengthIn: "78", widthIn: "60" },
  { sizeLabel: "King", lengthIn: "78", widthIn: "72" },
];

const COT_SIZES: BulkSizeDefault[] = [
  { sizeLabel: "King", lengthIn: "75", widthIn: "72" },
  { sizeLabel: "Queen", lengthIn: "75", widthIn: "60" },
  { sizeLabel: "Double", lengthIn: "75", widthIn: "48" },
  { sizeLabel: "Singles-Jodi", lengthIn: "75", widthIn: "36" },
  { sizeLabel: "Single", lengthIn: "", widthIn: "" },
];

/** Common mattress heights on the seed / demo price list. */
const MATTRESS_THICKNESSES = ["6", "8"];

export function getBulkSizeDefaults(categorySlug: string): BulkSizeDefault[] {
  if (categorySlug === CATEGORY_SLUGS.mattresses) return MATTRESS_SIZES.map((row) => ({ ...row }));
  if (categorySlug === CATEGORY_SLUGS.cots) return COT_SIZES.map((row) => ({ ...row }));
  return [{ sizeLabel: "", lengthIn: "", widthIn: "" }];
}

export function getBulkThicknessDefaults(categorySlug: string): string[] {
  if (categorySlug === CATEGORY_SLUGS.mattresses) return [...MATTRESS_THICKNESSES];
  return [""];
}
