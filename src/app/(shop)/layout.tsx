import { Suspense } from "react";
import { BackToTop } from "@/components/shop/footer/back-to-top";
import { ShopFloatingActions } from "@/components/shop/shop-floating-actions";
import { ShopFooter } from "@/components/shop/shop-footer";
import { ShopHeader } from "@/components/shop/shop-header";
import { ShopHeaderSkeleton } from "@/components/shop/shop-skeletons";
import { ShopStoreLoader } from "@/components/shop/shop-store-loader";
import { tagShopCache } from "@/lib/cache-tags";
import { listCategories } from "@/services/catalogue/category-queries";
import { getStoreInfo } from "@/services/settings/queries";

async function ShopHeaderSlot() {
  "use cache";
  tagShopCache();
  const [categories, store] = await Promise.all([listCategories(), getStoreInfo()]);
  return <ShopHeader categories={categories} phone={store.phone} />;
}

export default function ShopLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <ShopStoreLoader />
      <BackToTop />
      <Suspense fallback={null}>
        <ShopFloatingActions />
      </Suspense>
      <Suspense fallback={<ShopHeaderSkeleton />}>
        <ShopHeaderSlot />
      </Suspense>
      <main className="flex-1">{children}</main>
      <Suspense fallback={null}>
        <ShopFooter />
      </Suspense>
    </>
  );
}
