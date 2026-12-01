import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import { PdpCtaBar } from "@/components/shop/pdp-cta-bar";
import { PdpDetails } from "@/components/shop/pdp-details";
import { PdpMain } from "@/components/shop/pdp-main";
import { ProductViewTracker } from "@/components/shop/product-view-tracker";
import { ReelsStrip } from "@/components/shop/reels-strip";
import { ProductPageSkeleton, ReelsStripSkeleton } from "@/components/shop/shop-page-skeletons";
import { BRAND } from "@/constants/brand";
import { ROUTES } from "@/constants/routes";
import { getProductDetailBySlug } from "@/services/catalogue/product-detail-queries";
import { getStoreInfo } from "@/services/settings/queries";

const META_DESCRIPTION_LENGTH = 160;

export async function generateMetadata({ params }: PageProps<"/product/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductDetailBySlug(slug);
  if (!product) return { title: "Product not found" };
  const description = (product.description ?? `${product.name} at the ${BRAND.name} showroom, ${BRAND.locality}.`).slice(0, META_DESCRIPTION_LENGTH);
  const image = product.images[0]?.url;
  return {
    title: product.name,
    description,
    alternates: { canonical: ROUTES.product(product.slug) },
    openGraph: { title: product.name, description, url: ROUTES.product(product.slug), ...(image ? { images: [{ url: image, alt: product.name }] } : {}) },
  };
}

type ProductContentProps = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ quality?: string | string[] }>;
};

async function ProductContent({ params, searchParams }: ProductContentProps) {
  const [{ slug }, { quality }] = await Promise.all([params, searchParams]);
  const [product, storeInfo] = await Promise.all([getProductDetailBySlug(slug), getStoreInfo()]);
  if (!product) notFound();
  const initialQualityId = typeof quality === "string" ? quality : undefined;

  return (
    <div>
      <ProductViewTracker productId={product.id} />
      <div className="mx-auto max-w-7xl px-4 py-6 md:px-6 md:py-8">
        <Link href={ROUTES.category(product.categorySlug)} className="mb-5 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
          <ChevronLeft className="size-4" aria-hidden /> All {product.categoryName.toLowerCase()}
        </Link>
        <PdpMain product={product} initialQualityId={initialQualityId} />
        <PdpDetails product={product} />
        <div className="mt-14">
          <Suspense fallback={<ReelsStripSkeleton />}>
            <ReelsStrip tag={product.slug} />
          </Suspense>
        </div>
      </div>
      <PdpCtaBar productId={product.id} productName={product.name} productUrl={ROUTES.product(product.slug)} storeInfo={storeInfo} />
    </div>
  );
}

export default function ProductPage({ params, searchParams }: PageProps<"/product/[slug]">) {
  return (
    <Suspense fallback={<ProductPageSkeleton />}>
      <ProductContent params={params} searchParams={searchParams} />
    </Suspense>
  );
}
