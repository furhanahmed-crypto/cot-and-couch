"use client";

import { useRouter } from "next/navigation";
import { Heart } from "lucide-react";
import { setShortlistedAction } from "@/app/(shop)/shortlist/actions";
import { Button } from "@/components/ui/button";
import { useActionToast } from "@/hooks/use-action-toast";
import { cn } from "@/lib/utils";
import { useShopStore } from "@/stores/shop-store";

type ShortlistButtonProps = {
  productId: string;
  className?: string;
  /** Refresh the page after a change (the shortlist page itself). */
  refreshOnChange?: boolean;
};

/** Heart button: adds or removes one product from the shortlist. */
export function ShortlistButton({ productId, className, refreshOnChange = false }: ShortlistButtonProps) {
  const router = useRouter();
  const isShortlisted = useShopStore((state) => state.shortlistIds.includes(productId));
  const setShortlisted = useShopStore((state) => state.setShortlisted);
  const { run, isPending } = useActionToast();

  function toggle() {
    const next = !isShortlisted;
    const messages = next
      ? { loading: "Adding to shortlist…", success: "Added to shortlist", error: "Could not update your shortlist" }
      : { loading: "Removing from shortlist…", success: "Removed from shortlist", error: "Could not update your shortlist" };
    run(() => setShortlistedAction(productId, next), messages, () => {
      setShortlisted(productId, next);
      if (refreshOnChange) router.refresh();
    });
  }

  return (
    <Button
      type="button"
      size="icon"
      variant="secondary"
      className={cn("rounded-full", className)}
      aria-label={isShortlisted ? "Remove from shortlist" : "Add to shortlist"}
      aria-pressed={isShortlisted}
      disabled={isPending}
      onClick={toggle}
    >
      <Heart className={cn("size-4", isShortlisted && "fill-destructive text-destructive")} />
    </Button>
  );
}
