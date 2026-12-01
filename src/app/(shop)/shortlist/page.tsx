import { Suspense } from "react";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { Heart } from "lucide-react";
import { ProductCard, PRODUCT_GRID_CLASS } from "@/components/shop/product-card";
import { ShortlistShare } from "@/components/shop/shortlist-share";
import { ShopEmptyState } from "@/components/shop/shop-empty-state";
import { SHOP_PAGE_CLASS, ShopPageHeader } from "@/components/shop/shop-page-header";
import { ShortlistPageSkeleton } from "@/components/shop/shop-page-skeletons";
import { ROUTES } from "@/constants/routes";
import { getCurrentProfile } from "@/lib/auth/profile";
import { listShortlistCards } from "@/services/shortlist/queries";

export const metadata: Metadata = { title: "Shortlist" };

async function ShortlistContent() {
  await connection();
  const profile = await getCurrentProfile();
  if (!profile) redirect(ROUTES.login);
  const cards = await listShortlistCards(profile.id);

  return (
    <div className={SHOP_PAGE_CLASS}>
      <ShopPageHeader
        title="Shortlist"
        description={cards.length ? `${cards.length} saved ${cards.length === 1 ? "product" : "products"}` : undefined}
        action={cards.length > 0 ? <ShortlistShare products={cards} /> : null}
      />
      {cards.length === 0 ? (
        <ShopEmptyState
          icon={Heart}
          title="Your shortlist is empty"
          description="Tap the heart on any product to save it here and compare later."
          action={{ label: "Browse the catalogue", href: ROUTES.catalogue }}
        />
      ) : (
        <div className={PRODUCT_GRID_CLASS}>
          {cards.map((card) => (
            <ProductCard key={card.id} card={card} refreshOnShortlistChange />
          ))}
        </div>
      )}
    </div>
  );
}

export default function ShortlistPage() {
  return (
    <Suspense fallback={<ShortlistPageSkeleton />}>
      <ShortlistContent />
    </Suspense>
  );
}
