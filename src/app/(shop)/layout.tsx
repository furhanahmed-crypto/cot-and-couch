import { Suspense } from "react";
import { BackToTop } from "@/components/shop/footer/back-to-top";
import { ShopFooter } from "@/components/shop/shop-footer";
import { ShopHeader } from "@/components/shop/shop-header";
import { ShopHeaderSkeleton } from "@/components/shop/shop-skeletons";
import { ShopStoreLoader } from "@/components/shop/shop-store-loader";
import { tagShopCache } from "@/lib/cache-tags";
import { listCategories } from "@/services/catalogue/category-queries";

async function ShopHeaderSlot() {
  "use cache";
  tagShopCache();
  const categories = await listCategories();
  return <ShopHeader categories={categories} />;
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
