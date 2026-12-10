import { Suspense } from "react";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { Heart } from "lucide-react";
import { ProductCard, PRODUCT_GRID_CLASS } from "@/components/shop/product-card";
import { ShopEmptyState } from "@/components/shop/shop-empty-state";
import { SHOP_PAGE_CLASS, ShopPageHeader } from "@/components/shop/shop-page-header";
import { WishlistPageSkeleton } from "@/components/shop/shop-skeletons";
import { WishlistShare } from "@/components/shop/wishlist-share";
import { ROUTES } from "@/constants/routes";
import { getCurrentProfile } from "@/lib/auth/profile";
import { listWishlistCards } from "@/services/wishlist/queries";

export const metadata: Metadata = { title: "Wishlist" };

async function WishlistContent() {
  await connection();
  const profile = await getCurrentProfile();
  if (!profile) redirect(ROUTES.login);
  const cards = await listWishlistCards(profile.id);

  return (
    <div className={SHOP_PAGE_CLASS}>
      <ShopPageHeader
        title="Wishlist"
        description={cards.length ? `${cards.length} saved ${cards.length === 1 ? "product" : "products"}` : undefined}
        action={cards.length > 0 ? <WishlistShare products={cards} /> : null}
      />
      {cards.length === 0 ? (
        <ShopEmptyState
          icon={Heart}
          title="Your wishlist is empty"
          description="Tap the heart on any product to save it here and compare later."
          action={{ label: "Browse the catalogue", href: ROUTES.catalogue }}
        />
      ) : (
        <div className={PRODUCT_GRID_CLASS}>
          {cards.map((card) => (
            <ProductCard key={card.id} card={card} refreshOnWishlistChange />
          ))}
        </div>
      )}
    </div>
  );
}

export default function WishlistPage() {
  return (
    <Suspense fallback={<WishlistPageSkeleton />}>
      <WishlistContent />
    </Suspense>
  );
}
