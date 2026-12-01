"use client";

import type { ReactNode } from "react";
import { ProductDraftProvider } from "./product-draft-context";
import { ProductPreview } from "./product-preview";
import type { ProductDraft, ProductPreviewData } from "@/lib/product-preview";

type ProductEditorLayoutProps = {
  initialDraft: ProductDraft;
  preview: ProductPreviewData;
  header: ReactNode;
  children: ReactNode;
};

/**
 * Editor page: header across the top; tabs on the left and the sticky customer preview on the right
 * (desktop). On phones the preview sits between the header and the tabs.
 */
export function ProductEditorLayout({ initialDraft, preview, header, children }: ProductEditorLayoutProps) {
  return (
    <ProductDraftProvider initial={initialDraft}>
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,21rem)] lg:gap-10 xl:grid-cols-[minmax(0,1fr)_minmax(0,24rem)]">
        <div className="space-y-6 lg:col-span-2">{header}</div>
        <aside className="mx-auto w-full max-w-sm lg:col-start-2 lg:row-start-2 lg:mx-0 lg:max-w-none lg:self-start lg:sticky lg:top-6">
          <ProductPreview data={preview} />
        </aside>
        <div className="min-w-0 lg:col-start-1 lg:row-start-2">{children}</div>
      </div>
    </ProductDraftProvider>
  );
}
