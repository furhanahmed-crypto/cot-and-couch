"use client";

import { useEffect } from "react";
import { trackProductViewAction } from "@/app/(shop)/actions";
import { addRecentlyViewedId } from "@/lib/recently-viewed";

/** Remembers the view in this browser and on the customer's lead. */
export function ProductViewTracker({ productId }: { productId: string }) {
  useEffect(() => {
    addRecentlyViewedId(productId);
    void trackProductViewAction(productId);
  }, [productId]);
  return null;
}
