"use client";

import { useMemo } from "react";
import { ProductCard } from "@/components/shop/product-card";
import { useProductDraft } from "./product-draft-context";
import { toPreviewCard, type ProductPreviewData } from "@/lib/product-preview";

/** The shop card for this product, drawn from the draft and the saved prices. Read-only. */
export function ProductPreview({ data }: { data: ProductPreviewData }) {
  const context = useProductDraft();
  const card = useMemo(() => (context ? toPreviewCard(context.draft, data) : null), [context, data]);
  if (!card) return null;

  return (
    <div className="space-y-3">
      <div>
        <p className="text-xs font-medium uppercase tracking-[0.16em] text-muted-foreground">Customer preview</p>
        <p className="text-xs text-muted-foreground">How this product looks in the shop.</p>
      </div>
      <ProductCard card={card} isPreview />
    </div>
  );
}
