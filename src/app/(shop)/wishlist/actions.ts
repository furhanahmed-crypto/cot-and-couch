"use server";

import { revalidatePath } from "next/cache";
import { ROUTES } from "@/constants/routes";
import { actionOk, toActionError, validationError } from "@/lib/action-result";
import { getCurrentProfile } from "@/lib/auth/profile";
import { requireProfile } from "@/services/auth/require-profile";
import { addToWishlist, removeFromWishlist } from "@/services/wishlist/mutations";
import { listWishlistProductIds } from "@/services/wishlist/queries";
import type { ActionResult } from "@/types/action";
import { wishlistSchema } from "@/validation/shop";

export async function setWishlistedAction(productId: string, isWishlisted: boolean): Promise<ActionResult> {
  const parsed = wishlistSchema.safeParse({ productId, isWishlisted });
  if (!parsed.success) return validationError(parsed.error);
  try {
    const profile = await requireProfile();
    if (parsed.data.isWishlisted) await addToWishlist(profile, parsed.data.productId);
    else await removeFromWishlist(profile.id, parsed.data.productId);
  } catch (error) {
    return toActionError(error, "Could not update your wishlist");
  }
  revalidatePath(ROUTES.wishlist);
  return actionOk();
}

/** Ids for the heart buttons. Guests have none. */
export async function getWishlistIdsAction(): Promise<string[]> {
  const profile = await getCurrentProfile();
  return profile ? listWishlistProductIds(profile.id) : [];
}
