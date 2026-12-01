import { and, asc, count, eq, max } from "drizzle-orm";
import { db } from "@/db";
import { productImages, products } from "@/db/schema";
import { MAX_PRODUCT_IMAGES } from "@/constants/products";
import { AppError } from "@/lib/action-result";
import type { ProductImageAdmin } from "@/types/admin-products";

/** The product's photos for the admin, by sort priority (1 first). */
export async function listProductImages(productId: string): Promise<ProductImageAdmin[]> {
  return db
    .select({ id: productImages.id, url: productImages.url, isPrimary: productImages.isPrimary })
    .from(productImages)
    .where(eq(productImages.productId, productId))
    .orderBy(asc(productImages.sortPriority), asc(productImages.createdAt));
}

/** Checked before uploading, so no file is stored for a product that cannot take it. */
export async function assertCanAddImage(productId: string): Promise<void> {
  const [product] = await db.select({ id: products.id }).from(products).where(eq(products.id, productId));
  if (!product) throw new AppError("This product no longer exists");
  const [row] = await db.select({ total: count() }).from(productImages).where(eq(productImages.productId, productId));
  if ((row?.total ?? 0) >= MAX_PRODUCT_IMAGES) throw new AppError(`A product can have at most ${MAX_PRODUCT_IMAGES} photos`);
}

/** Adds the photo last. The product's first photo becomes its primary photo. */
export async function addProductImage(productId: string, url: string): Promise<void> {
  const [row] = await db
    .select({ total: count(), last: max(productImages.sortPriority) })
    .from(productImages)
    .where(eq(productImages.productId, productId));
  const isFirst = (row?.total ?? 0) === 0;
  await db.insert(productImages).values({ productId, url, sortPriority: (row?.last ?? 0) + 1, isPrimary: isFirst });
}

async function getImage(imageId: string) {
  const [image] = await db.select().from(productImages).where(eq(productImages.id, imageId));
  if (!image) throw new AppError("This photo no longer exists. Reload the page.");
  return image;
}

/** Which product a photo belongs to (also confirms the photo still exists). */
export async function getImageProductId(imageId: string): Promise<string> {
  return (await getImage(imageId)).productId;
}

/** Swaps the file of one photo; sort priority and primary stay. Returns the old URL so its file can be deleted. */
export async function replaceProductImage(imageId: string, url: string): Promise<{ productId: string; oldUrl: string }> {
  const image = await getImage(imageId);
  await db.update(productImages).set({ url }).where(eq(productImages.id, imageId));
  return { productId: image.productId, oldUrl: image.url };
}

/** Removes a photo. If it was the primary one, the next photo by sort priority becomes primary. */
export async function removeProductImage(imageId: string): Promise<{ productId: string; url: string }> {
  const image = await getImage(imageId);
  await db.delete(productImages).where(eq(productImages.id, imageId));
  if (image.isPrimary) {
    const [next] = await db
      .select({ id: productImages.id })
      .from(productImages)
      .where(eq(productImages.productId, image.productId))
      .orderBy(asc(productImages.sortPriority))
      .limit(1);
    if (next) await db.update(productImages).set({ isPrimary: true }).where(eq(productImages.id, next.id));
  }
  return { productId: image.productId, url: image.url };
}

/** Makes this the product's only primary photo (one transaction, so there is never zero or two). */
export async function setPrimaryImage(imageId: string): Promise<{ productId: string }> {
  const image = await getImage(imageId);
  await db.batch([
    db.update(productImages).set({ isPrimary: false }).where(and(eq(productImages.productId, image.productId), eq(productImages.isPrimary, true))),
    db.update(productImages).set({ isPrimary: true }).where(eq(productImages.id, imageId)),
  ]);
  return { productId: image.productId };
}

/** Saves the dragged order: the first id gets sort priority 1, the next 2, and so on. */
export async function reorderProductImages(productId: string, imageIds: string[]): Promise<void> {
  const current = await listProductImages(productId);
  const currentIds = current.map((image) => image.id).sort();
  const newIds = [...new Set(imageIds)].sort();
  // Someone else added or removed a photo meanwhile: refuse rather than lose it.
  if (newIds.length !== imageIds.length || currentIds.join() !== newIds.join()) {
    throw new AppError("The photos changed since you opened this page. Reload and try again.");
  }
  const [first, ...rest] = imageIds.map((id, index) =>
    db.update(productImages).set({ sortPriority: index + 1 }).where(and(eq(productImages.id, id), eq(productImages.productId, productId))),
  );
  await db.batch([first, ...rest]);
}
