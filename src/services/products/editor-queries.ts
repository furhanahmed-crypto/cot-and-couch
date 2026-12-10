import { asc, eq } from "drizzle-orm";
import { db } from "@/db";
import { brands, categories, colours, productImages, productSpecs, productVariants, products } from "@/db/schema";
import { hasProductAddons } from "@/constants/categories";
import { toRupees, toRupeesOrNull } from "@/lib/money";
import { listProductAddons } from "@/services/addons/queries";
import { getCategoryDetail } from "@/services/categories/queries";
import type { ProductEditorData, VariantAdminRow } from "@/types/admin-products";
import type { ProductVariantRow } from "@/types/db";
import { isProductOrdered } from "./rules";

function toVariantAdminRow(row: ProductVariantRow): VariantAdminRow {
  return {
    id: row.id, sku: row.sku, sizeLabel: row.sizeLabel, lengthIn: row.lengthIn, widthIn: row.widthIn,
    thicknessIn: row.thicknessIn, seats: row.seats, qualityId: row.qualityId, colourId: row.colourId,
    mrp: toRupeesOrNull(row.mrp), price: toRupees(row.price), isActive: row.isActive,
  };
}

type ColourChoice = { id: string; name: string; hex: string; isActive: boolean };

/** Brands of the category; colours only when this category uses colour on variants. */
async function listChoices(categoryId: string, useColour: boolean) {
  const brandRows = db
    .select({ id: brands.id, name: brands.name })
    .from(brands)
    .where(eq(brands.categoryId, categoryId))
    .orderBy(asc(brands.sortPriority));
  const colourRows: Promise<ColourChoice[]> = useColour
    ? db
        .select({ id: colours.id, name: colours.name, hex: colours.hex, isActive: colours.isActive })
        .from(colours)
        .orderBy(asc(colours.sortPriority))
    : Promise.resolve([]);
  return Promise.all([brandRows, colourRows]);
}

export async function getProductEditorData(id: string): Promise<ProductEditorData | null> {
  const [found] = await db
    .select({
      product: products,
      category: {
        id: categories.id,
        name: categories.name,
        slug: categories.slug,
        useDimensions: categories.useDimensions,
        useThickness: categories.useThickness,
        useSeats: categories.useSeats,
        useColour: categories.useColour,
      },
    })
    .from(products)
    .innerJoin(categories, eq(categories.id, products.categoryId))
    .where(eq(products.id, id));
  if (!found) return null;
  const { product, category } = found;

  const [[brandRows, colourRows], categoryDetail, images, specs, variants, addons, isOrdered] = await Promise.all([
    listChoices(category.id, category.useColour),
    getCategoryDetail(category.id),
    db.select().from(productImages).where(eq(productImages.productId, id)).orderBy(asc(productImages.sortPriority)),
    db.select().from(productSpecs).where(eq(productSpecs.productId, id)).orderBy(asc(productSpecs.sortPriority)),
    db.select().from(productVariants).where(eq(productVariants.productId, id)).orderBy(asc(productVariants.sortPriority)),
    hasProductAddons(category.slug) ? listProductAddons(id) : Promise.resolve([]),
    isProductOrdered(id),
  ]);

  return {
    product: {
      id: product.id, name: product.name, slug: product.slug, description: product.description, status: product.status,
      isFeatured: product.isFeatured, sortPriority: product.sortPriority, brandId: product.brandId, updatedAt: product.updatedAt.toISOString(),
    },
    category,
    brands: brandRows,
    qualities: categoryDetail?.qualities ?? [],
    colours: colourRows,
    images: images.map((image) => ({ id: image.id, url: image.url, isPrimary: image.isPrimary })),
    specs: specs.map((spec) => ({ label: spec.label, value: spec.value })),
    variants: variants.map(toVariantAdminRow),
    addons,
    isOrdered,
  };
}
