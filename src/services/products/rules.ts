import { and, count, eq, ne } from "drizzle-orm";
import { db } from "@/db";
import { brands, orderItems, productVariants, products } from "@/db/schema";
import { AppError } from "@/lib/action-result";
import { toSlug } from "@/lib/slug";

/** A product can be published only with at least one active variant (a price to show). */
export async function assertCanPublish(productId: string): Promise<void> {
  const [row] = await db
    .select({ total: count() })
    .from(productVariants)
    .where(and(eq(productVariants.productId, productId), eq(productVariants.isActive, true)));
  if (!row?.total) throw new AppError("Add at least one active variant first");
}

export async function assertBrandInCategory(brandId: string | null, categoryId: string): Promise<void> {
  if (!brandId) return;
  const [brand] = await db.select({ categoryId: brands.categoryId }).from(brands).where(eq(brands.id, brandId));
  if (brand?.categoryId !== categoryId) throw new AppError("This brand is not in the product's category");
}

export const SLUG_TAKEN_MESSAGE = "This slug is already used by another product. Choose a different one.";

/**
 * The product's slug: the one typed, or one made from the name when the field is empty.
 * Throws when another product already uses it (the admin picks a different one).
 */
export async function checkProductSlug(wanted: string, name: string, ownId?: string): Promise<string> {
  const slug = wanted || toSlug(name);
  if (!slug) throw new AppError("Name must contain letters or numbers");
  const [taken] = await db
    .select({ id: products.id })
    .from(products)
    .where(ownId ? and(eq(products.slug, slug), ne(products.id, ownId)) : eq(products.slug, slug));
  if (taken) throw new AppError(SLUG_TAKEN_MESSAGE);
  return slug;
}

/** True when any variant of the product appears in an order. */
export async function isProductOrdered(productId: string): Promise<boolean> {
  const [row] = await db
    .select({ total: count() })
    .from(orderItems)
    .innerJoin(productVariants, eq(productVariants.id, orderItems.variantId))
    .where(eq(productVariants.productId, productId));
  return (row?.total ?? 0) > 0;
}

export async function isVariantOrdered(variantId: string): Promise<boolean> {
  const [row] = await db.select({ total: count() }).from(orderItems).where(eq(orderItems.variantId, variantId));
  return (row?.total ?? 0) > 0;
}
