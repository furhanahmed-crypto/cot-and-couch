import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { wishlistItems } from "@/db/schema";
import { recordLeadEvent } from "@/services/leads/mutations";
import type { ProfileRow } from "@/types/db";

/** Adding twice is ignored (unique constraint), so no error is shown. */
export async function addToWishlist(profile: ProfileRow, productId: string): Promise<void> {
  const inserted = await db
    .insert(wishlistItems)
    .values({ profileId: profile.id, productId })
    .onConflictDoNothing()
    .returning({ id: wishlistItems.id });
  if (inserted.length) await recordLeadEvent({ profile, type: "wishlist", productId });
}

export async function removeFromWishlist(profileId: string, productId: string): Promise<void> {
  await db
    .delete(wishlistItems)
    .where(and(eq(wishlistItems.profileId, profileId), eq(wishlistItems.productId, productId)));
}
