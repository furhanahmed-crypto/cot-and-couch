import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { FaqSection } from "@/components/shop/home/faq-section";
import { FeaturedSection } from "@/components/shop/home/featured-section";
import { HomeHero } from "@/components/shop/home/home-hero";
import { ReviewsSection } from "@/components/shop/home/reviews-section";
import { VisitSection } from "@/components/shop/home/visit-section";
import { RecentlyViewedSection } from "@/components/shop/home/recently-viewed-section";
import { ReelsStrip } from "@/components/shop/reels-strip";
import { HomePageSkeleton, ReelsStripSkeleton } from "@/components/shop/shop-skeletons";
import { ROUTES } from "@/constants/routes";
import { listCategories } from "@/services/catalogue/category-queries";
import { listFeaturedProductCards } from "@/services/catalogue/product-card-queries";
import { listGalleryPhotos } from "@/services/media/queries";

const FEATURED_LIMIT = 8;
/** Centred column of home sections; the dark Featured stage breaks out of it at full width. */
const SECTION_STACK = "mx-auto max-w-7xl space-y-16 px-4 py-12 md:space-y-24 md:px-6 md:py-16";

async function HomeContent() {
  const [categories, featured, gallery] = await Promise.all([
    listCategories(),
    listFeaturedProductCards(),
    listGalleryPhotos(),
  ]);
  const featuredCards = featured.slice(0, FEATURED_LIMIT);

  return (
    <div>
      <HomeHero photos={gallery} categories={categories} />
      <div className={SECTION_STACK}>
        <section>
          <p className="mb-2 text-xs font-medium uppercase tracking-[0.2em] text-primary">Browse</p>
          <h2 className="mb-4 font-heading text-2xl">Shop by category</h2>
          <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
            {categories.map((category) => (
              <Link key={category.id} href={ROUTES.category(category.slug)} className="group relative aspect-[4/3] overflow-hidden rounded-2xl bg-muted ring-1 ring-transparent transition-[box-shadow,ring-color] hover:ring-primary/40">
                <Image src={category.coverImage} alt={category.name} fill className="object-cover transition duration-500 group-hover:scale-[1.02] motion-reduce:transition-none" sizes="(max-width:1024px) 50vw, 25vw" />
                <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/50 to-transparent" />
                <span className="absolute bottom-3 left-4 font-heading text-lg text-stone md:text-2xl">{category.name}</span>
              </Link>
            ))}
          </div>
        </section>
        <RecentlyViewedSection />
      </div>
      <FeaturedSection cards={featuredCards} />
      <div className={SECTION_STACK}>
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
