"use client";

import { useEffect, useState } from "react";
import { getProductCardsByIdsAction } from "@/app/(shop)/actions";
import { ProductCard, PRODUCT_GRID_CLASS } from "@/components/shop/product-card";
import { getRecentlyViewedIds, RECENTLY_VIEWED_EVENT } from "@/lib/recently-viewed";
import type { ProductCardItem } from "@/types/catalogue";

/** Products this browser viewed recently. Hidden when there are none. */
export function RecentlyViewedSection() {
  const [cards, setCards] = useState<ProductCardItem[]>([]);

  useEffect(() => {
    let isCancelled = false;

    async function load() {
      const ids = getRecentlyViewedIds();
      // Products removed or unpublished since the visit are simply left out by the server.
      const nextCards = ids.length ? await getProductCardsByIdsAction(ids).catch(() => []) : [];
      if (!isCancelled) setCards(nextCards);
    }

    void load();
    // localStorage can change in another tab while this page is open.
    window.addEventListener(RECENTLY_VIEWED_EVENT, load);
    return () => {
      isCancelled = true;
      window.removeEventListener(RECENTLY_VIEWED_EVENT, load);
    };
  }, []);

  if (!cards.length) return null;

  return (
    <section>
      <p className="mb-2 text-xs font-medium uppercase tracking-[0.2em] text-primary">Continue browsing</p>
      <h2 className="mb-4 font-heading text-2xl">Recently viewed</h2>
      <div className={PRODUCT_GRID_CLASS}>
        {cards.map((card) => (
          <ProductCard key={card.id} card={card} />
        ))}
      </div>
    </section>
  );
}
