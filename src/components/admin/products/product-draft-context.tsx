"use client";

import { createContext, useContext, useState, type ReactNode } from "react";
import type { ProductDraft } from "@/lib/product-preview";

type ProductDraftValue = { draft: ProductDraft; setDraft: (changes: Partial<ProductDraft>) => void };

const ProductDraftContext = createContext<ProductDraftValue | null>(null);

/** Holds the editor's unsaved basics so the preview can follow them as you type. */
export function ProductDraftProvider({ initial, children }: { initial: ProductDraft; children: ReactNode }) {
  const [draft, setDraftState] = useState(initial);
  const setDraft = (changes: Partial<ProductDraft>) => setDraftState((previous) => ({ ...previous, ...changes }));
  return <ProductDraftContext.Provider value={{ draft, setDraft }}>{children}</ProductDraftContext.Provider>;
}

/** Null outside the editor (the new-product page), where nothing listens. */
export function useProductDraft(): ProductDraftValue | null {
  return useContext(ProductDraftContext);
}
