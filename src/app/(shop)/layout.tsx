import { Suspense } from "react";
import { cacheLife, cacheTag } from "next/cache";
import { ShopFooter } from "@/components/shop/shop-footer";
import { ShopHeader } from "@/components/shop/shop-header";
import { ShopHeaderSkeleton } from "@/components/shop/shop-skeletons";
import { ShopStoresBoot } from "@/components/shop/shop-stores-boot";
import { SHOP_CACHE_TAG } from "@/lib/cache-tags";
import { listCategories } from "@/services/catalogue/category-queries";

async function ShopHeaderSlot() {
  "use cache";
  cacheLife("hours");
  cacheTag(SHOP_CACHE_TAG);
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
      <ShopStoresBoot />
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
