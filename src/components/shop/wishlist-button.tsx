"use client";

import { useRouter } from "next/navigation";
import { Heart } from "lucide-react";
import { setWishlistedAction } from "@/app/(shop)/wishlist/actions";
import { Button } from "@/components/ui/button";
import { useActionToast } from "@/hooks/use-action-toast";
import { cn } from "@/lib/utils";
import { useShopStore } from "@/stores/shop-store";

type WishlistButtonProps = {
  productId: string;
  className?: string;
  /** Refresh the page after a change (the wishlist page itself). */
  refreshOnChange?: boolean;
};

/** Heart button: adds or removes one product from the wishlist. */
export function WishlistButton({ productId, className, refreshOnChange = false }: WishlistButtonProps) {
  const router = useRouter();
  const isWishlisted = useShopStore((state) => state.wishlistIds.includes(productId));
  const setWishlisted = useShopStore((state) => state.setWishlisted);
  const { run, isPending } = useActionToast();

  function toggle() {
    const next = !isWishlisted;
    const messages = next
      ? { loading: "Adding to wishlist…", success: "Added to wishlist", error: "Could not update your wishlist" }
      : { loading: "Removing from wishlist…", success: "Removed from wishlist", error: "Could not update your wishlist" };
    run(() => setWishlistedAction(productId, next), messages, () => {
      setWishlisted(productId, next);
      if (refreshOnChange) router.refresh();
    });
  }

  return (
    <Button
      type="button"
      size="icon"
      variant="secondary"
      className={cn("rounded-full", className)}
      aria-label={isWishlisted ? "Remove from wishlist" : "Add to wishlist"}
      aria-pressed={isWishlisted}
      disabled={isPending}
      onClick={toggle}
    >
      <Heart className={cn("size-4", isWishlisted && "fill-destructive text-destructive")} />
    </Button>
  );
}
