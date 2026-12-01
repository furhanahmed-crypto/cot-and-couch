import { asc, count, eq } from "drizzle-orm";
import { db } from "@/db";
import { collections, productCollections } from "@/db/schema";
import type { CollectionAdminRow } from "@/types/admin-catalogue";

export async function listCollectionsForAdmin(): Promise<CollectionAdminRow[]> {
  return db
    .select({
      id: collections.id,
      name: collections.name,
      slug: collections.slug,
      description: collections.description,
      isFeatured: collections.isFeatured,
      isActive: collections.isActive,
      sortOrder: collections.sortOrder,
      productCount: count(productCollections.productId),
    })
    .from(collections)
    .leftJoin(productCollections, eq(productCollections.collectionId, collections.id))
    .groupBy(collections.id)
    .orderBy(asc(collections.sortOrder), asc(collections.name));
}
