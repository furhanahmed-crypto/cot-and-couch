import { and, eq, max, ne } from "drizzle-orm";
import type { z } from "zod";
import { db } from "@/db";
import { products } from "@/db/schema";
import type { ProductStatus } from "@/constants/products";
import { AppError } from "@/lib/action-result";
import { withUniqueMessage } from "@/lib/db-errors";
import type { productBasicsSchema } from "@/validation/products";
import { allocateProductSlug, assertBrandInCategory, assertCanPublish, isProductOrdered, SLUG_TAKEN_MESSAGE } from "./rules";

type BasicsData = z.output<typeof productBasicsSchema>;

/** The next free sort priority in a category (max + 1, or 1 when empty). */
export async function getNextSortPriority(categoryId: string): Promise<number> {
  const [row] = await db.select({ last: max(products.sortPriority) }).from(products).where(eq(products.categoryId, categoryId));
  return (row?.last ?? 0) + 1;
}

/**
 * Picks a sort slot. Empty desired → last. If another product already has that number,
 * that product is moved to max+1 so the new/edited product can take the slot.
 */
async function claimSortPriority(categoryId: string, desired: number | null, excludeProductId?: string): Promise<number> {
  const nextFree = await getNextSortPriority(categoryId);
  const target = desired ?? nextFree;
  const [occupant] = await db
    .select({ id: products.id })
    .from(products)
    .where(
      and(
        eq(products.categoryId, categoryId),
        eq(products.sortPriority, target),
        excludeProductId ? ne(products.id, excludeProductId) : undefined,
      ),
    )
    .limit(1);
  if (occupant) {
    const bumpTo = target >= nextFree ? nextFree + 1 : nextFree;
    await db.update(products).set({ sortPriority: bumpTo }).where(eq(products.id, occupant.id));
  }
  return target;
}

/** New products start as drafts: they have no variants (prices) yet. Slug is built from the name. */
export async function createProduct(data: BasicsData): Promise<{ id: string; slug: string }> {
  await assertBrandInCategory(data.brandId, data.categoryId);
  const slug = await allocateProductSlug(data.name);
  const sortPriority = await claimSortPriority(data.categoryId, data.sortPriority);
  const id = crypto.randomUUID();
  // The unique index also catches two admins saving the same slug at the same moment.
  await withUniqueMessage(
    () =>
      db.insert(products).values({
        id, slug, categoryId: data.categoryId, brandId: data.brandId, name: data.name,
        description: data.description, status: "draft", isFeatured: data.isFeatured, sortPriority,
      }),
    SLUG_TAKEN_MESSAGE,
  );
  return { id, slug };
}

async function getProductRow(productId: string) {
  const [row] = await db.select({ categoryId: products.categoryId, sortPriority: products.sortPriority }).from(products).where(eq(products.id, productId));
  if (!row) throw new AppError("This product no longer exists");
  return row;
}

/** Saves the Basics tab. Category and slug stay fixed after create. */
export async function updateProductBasics(id: string, data: BasicsData): Promise<void> {
  const current = await getProductRow(id);
  await assertBrandInCategory(data.brandId, current.categoryId);
  if (data.status === "published") await assertCanPublish(id);
  const sortPriority =
    data.sortPriority === null || data.sortPriority === current.sortPriority
      ? current.sortPriority
      : await claimSortPriority(current.categoryId, data.sortPriority, id);
  const updated = await db
    .update(products)
    .set({
      name: data.name,
      brandId: data.brandId,
      description: data.description,
      status: data.status,
      isFeatured: data.isFeatured,
      sortPriority,
    })
    .where(eq(products.id, id))
    .returning({ id: products.id });
  if (!updated.length) throw new AppError("This product no longer exists");
}

export async function setProductStatus(id: string, status: ProductStatus): Promise<void> {
  if (status === "published") await assertCanPublish(id);
  const updated = await db.update(products).set({ status }).where(eq(products.id, id)).returning({ id: products.id });
  if (!updated.length) throw new AppError("This product no longer exists");
}

/** Only products never ordered can be deleted; ordered ones are archived instead. */
export async function deleteProduct(id: string): Promise<void> {
  if (await isProductOrdered(id)) throw new AppError("This product is in orders. Archive it instead.");
  await db.delete(products).where(eq(products.id, id));
}
