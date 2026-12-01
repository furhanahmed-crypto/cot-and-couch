import { eq, max } from "drizzle-orm";
import type { z } from "zod";
import { db } from "@/db";
import { products } from "@/db/schema";
import type { ProductStatus } from "@/constants/products";
import { AppError } from "@/lib/action-result";
import { withUniqueMessage } from "@/lib/db-errors";
import type { productBasicsSchema } from "@/validation/products";
import { assertBrandInCategory, assertCanPublish, checkProductSlug, isProductOrdered, SLUG_TAKEN_MESSAGE } from "./rules";

type BasicsData = z.output<typeof productBasicsSchema>;

/** The next free sort priority in a category, so a new product goes last. */
async function getNextSortPriority(categoryId: string): Promise<number> {
  const [row] = await db.select({ last: max(products.sortPriority) }).from(products).where(eq(products.categoryId, categoryId));
  return (row?.last ?? 0) + 1;
}

/** New products start as drafts: they have no variants (prices) yet. */
export async function createProduct(data: BasicsData): Promise<{ id: string; slug: string }> {
  await assertBrandInCategory(data.brandId, data.categoryId);
  const slug = await checkProductSlug(data.slug, data.name);
  const sortPriority = data.sortPriority ?? (await getNextSortPriority(data.categoryId));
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

async function getCategoryId(productId: string): Promise<string> {
  const [row] = await db.select({ categoryId: products.categoryId }).from(products).where(eq(products.id, productId));
  if (!row) throw new AppError("This product no longer exists");
  return row.categoryId;
}

/** Saves the Basics tab. The category never changes after create. */
export async function updateProductBasics(id: string, data: BasicsData): Promise<{ slug: string }> {
  const categoryId = await getCategoryId(id);
  await assertBrandInCategory(data.brandId, categoryId);
  if (data.status === "published") await assertCanPublish(id);
  const slug = await checkProductSlug(data.slug, data.name, id);
  await withUniqueMessage(
    () =>
      db
        .update(products)
        .set({
          slug, name: data.name, brandId: data.brandId, description: data.description, status: data.status, isFeatured: data.isFeatured,
          ...(data.sortPriority ? { sortPriority: data.sortPriority } : {}),
        })
        .where(eq(products.id, id)),
    SLUG_TAKEN_MESSAGE,
  );
  return { slug };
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
