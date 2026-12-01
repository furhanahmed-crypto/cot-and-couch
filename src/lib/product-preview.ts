import type { CardVariant, ColourItem, ProductCardItem } from "@/types/catalogue";
import type { OptionItem, VariantAdminRow } from "@/types/admin-products";

/** What the admin product editor has typed so far (shown live in the preview). */
export type ProductDraft = { name: string; slug: string; description: string; brandId: string };

/** Saved data the preview needs besides the draft. */
export type ProductPreviewData = {
  imageUrl: string | null;
  brands: OptionItem[];
  colours: (ColourItem & { isActive: boolean })[];
  variants: VariantAdminRow[];
};

/** Builds the same card the shop shows: active variants only, colours they use, the brand name. */
export function toPreviewCard(draft: ProductDraft, data: ProductPreviewData): ProductCardItem {
  const activeVariants = data.variants.filter((variant) => variant.isActive);
  const usedColourIds = new Set(activeVariants.map((variant) => variant.colourId));
  const variants: CardVariant[] = activeVariants.map((variant) => ({
    qualityId: variant.qualityId,
    sizeLabel: variant.sizeLabel,
    colourId: variant.colourId,
    mrp: variant.mrp,
    price: variant.price,
  }));

  return {
    id: "preview",
    slug: draft.slug,
    name: draft.name.trim() || "Product name",
    description: draft.description.trim() || null,
    categorySlug: "",
    brandId: draft.brandId || null,
    brandName: data.brands.find((brand) => brand.id === draft.brandId)?.name ?? null,
    imageUrl: data.imageUrl,
    isFeatured: false,
    sortOrder: 0,
    createdAt: "",
    specs: {},
    collectionIds: [],
    colours: data.colours.filter((colour) => usedColourIds.has(colour.id)).map(({ id, name, hex }) => ({ id, name, hex })),
    variants,
  };
}
