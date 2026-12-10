import { desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { wishlistItems } from "@/db/schema";
import { listProductCardsByIds } from "@/services/catalogue/product-card-queries";
import type { ProductCardItem } from "@/types/catalogue";

/** Wishlisted product ids, newest first. */
export async function listWishlistProductIds(profileId: string): Promise<string[]> {
  const rows = await db
    .select({ productId: wishlistItems.productId })
    .from(wishlistItems)
    .where(eq(wishlistItems.profileId, profileId))
    .orderBy(desc(wishlistItems.createdAt));
  return rows.map((row) => row.productId);
}

/** Wishlisted products still on sale (unpublished ones drop out). */
export async function listWishlistCards(profileId: string): Promise<ProductCardItem[]> {
  return listProductCardsByIds(await listWishlistProductIds(profileId));
}
