import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { FaqSection } from "@/components/shop/home/faq-section";
import { HomeHero } from "@/components/shop/home/home-hero";
import { ReviewsSection } from "@/components/shop/home/reviews-section";
import { VisitSection } from "@/components/shop/home/visit-section";
import { HomeRecentSections } from "@/components/shop/home-recent-sections";
import { ProductCard, PRODUCT_GRID_CLASS } from "@/components/shop/product-card";
import { ReelsStrip } from "@/components/shop/reels-strip";
import { HomePageSkeleton } from "@/components/shop/shop-skeletons";
import { ReelsStripSkeleton } from "@/components/shop/shop-page-skeletons";
import { ROUTES } from "@/constants/routes";
import { listCategories } from "@/services/catalogue/category-queries";
import { listFeaturedProductCards, listProductCardsByCollection } from "@/services/catalogue/product-card-queries";
import { listCollections } from "@/services/collections/queries";
import { listGalleryPhotos } from "@/services/media/queries";
import type { CollectionItem } from "@/types/catalogue";

const FEATURED_LIMIT = 8;
const COLLECTION_LIMIT = 6;

async function CollectionSection({ collection }: { collection: CollectionItem }) {
  const cards = (await listProductCardsByCollection(collection.id)).slice(0, COLLECTION_LIMIT);
  if (!cards.length) return null;
  return (
    <section>
      <div className="mb-4 flex items-end justify-between">
        <h2 className="font-heading text-2xl">{collection.name}</h2>
        <Link href={ROUTES.collection(collection.slug)} className="text-sm font-medium text-muted-foreground underline-offset-4 hover:text-foreground hover:underline">
          View all
        </Link>
      </div>
      <div className={PRODUCT_GRID_CLASS}>
        {cards.map((card) => (
          <ProductCard key={card.id} card={card} />
        ))}
      </div>
    </section>
  );
}

async function HomeContent() {
  const [categories, featured, collections, gallery] = await Promise.all([
    listCategories(),
    listFeaturedProductCards(),
    listCollections(),
    listGalleryPhotos(),
  ]);
  const featuredCards = featured.slice(0, FEATURED_LIMIT);

  return (
    <div>
      <HomeHero photos={gallery} categories={categories} />
      <div className="mx-auto max-w-7xl space-y-16 px-4 py-12 md:space-y-24 md:px-6 md:py-16">
        <section>
          <h2 className="mb-4 font-heading text-2xl">Shop by category</h2>
          <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3">
            {categories.map((category) => (
              <Link key={category.id} href={ROUTES.category(category.slug)} className="group relative aspect-[4/3] overflow-hidden rounded-2xl bg-muted">
                <Image src={category.coverImage} alt={category.name} fill className="object-cover transition duration-500 group-hover:scale-[1.02] motion-reduce:transition-none" sizes="(max-width:768px) 50vw, 33vw" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
                <span className="absolute bottom-3 left-4 font-heading text-lg text-white md:text-2xl">{category.name}</span>
              </Link>
            ))}
          </div>
        </section>
        <HomeRecentSections />
        {featuredCards.length ? (
          <section>
            <h2 className="mb-4 font-heading text-2xl">Featured</h2>
            <div className={PRODUCT_GRID_CLASS}>
              {featuredCards.map((card) => (
                <ProductCard key={card.id} card={card} />
              ))}
            </div>
          </section>
        ) : null}
        {collections
          .filter((collection) => collection.isFeatured)
          .map((collection) => (
            <CollectionSection key={collection.id} collection={collection} />
          ))}
        <Suspense fallback={<ReelsStripSkeleton />}>
          <ReelsStrip tag="home" />
        </Suspense>
        <ReviewsSection />
        <FaqSection />
        <Suspense fallback={null}>
          <VisitSection />
        </Suspense>
      </div>
    </div>
  );
}

export default function HomePage() {
  return (
    <Suspense fallback={<HomePageSkeleton />}>
      <HomeContent />
    </Suspense>
  );
}
