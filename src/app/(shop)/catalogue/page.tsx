import { Suspense } from "react";
import { cacheLife, cacheTag } from "next/cache";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { SHOP_PAGE_CLASS, ShopPageHeader } from "@/components/shop/shop-page-header";
import { CatalogueIndexSkeleton } from "@/components/shop/shop-skeletons";
import { ROUTES } from "@/constants/routes";
import { SHOP_CACHE_TAG } from "@/lib/cache-tags";
import { listCategories } from "@/services/catalogue/category-queries";

export const metadata: Metadata = { title: "Catalogue", description: "Beds, sofas and mattresses from our Lingampally showroom." };

async function CatalogueIndexContent() {
  "use cache";
  cacheLife("hours");
  cacheTag(SHOP_CACHE_TAG);
  const cats = await listCategories();
  return (
    <div className={SHOP_PAGE_CLASS}>
      <ShopPageHeader title="Catalogue" description="Pick a category to see every range, size and price." />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {cats.map((c) => (
          <Link
            key={c.id}
            href={ROUTES.category(c.slug)}
            prefetch
            className="group relative aspect-[4/3] overflow-hidden rounded-2xl"
          >
            <Image
              src={c.coverImage}
              alt={c.name}
              fill
              className="object-cover transition duration-500 group-hover:scale-[1.02] motion-reduce:transition-none"
              sizes="(max-width:640px) 100vw, 33vw"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
            <span className="absolute bottom-4 left-4 font-heading text-xl text-white">
              {c.name}
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}

export default function CatalogueIndexPage() {
  return (
    <Suspense fallback={<CatalogueIndexSkeleton />}>
      <CatalogueIndexContent />
    </Suspense>
  );
}
