import { Suspense } from "react";
import type { Metadata } from "next";
import { Search, SearchX } from "lucide-react";
import { ProductCard, PRODUCT_GRID_CLASS } from "@/components/shop/product-card";
import { ShopEmptyState } from "@/components/shop/shop-empty-state";
import { SHOP_PAGE_CLASS, ShopPageHeader } from "@/components/shop/shop-page-header";
import { ProductGridSkeleton } from "@/components/shop/shop-skeletons";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { searchProductCards } from "@/services/catalogue/product-card-queries";

export const metadata: Metadata = { title: "Search" };

type SearchParams = Promise<{ q?: string | string[] }>;

async function readQuery(searchParams: SearchParams): Promise<string> {
  const { q } = await searchParams;
  return typeof q === "string" ? q.trim() : "";
}

async function SearchForm({ searchParams }: { searchParams: SearchParams }) {
  const query = await readQuery(searchParams);
  return (
    <form action="" className="relative mb-8 flex max-w-xl gap-2" role="search">
      <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
      <Input name="q" type="search" defaultValue={query} maxLength={80} placeholder="Try Sleepwell, Prime Range, Teak Sofa…" className="h-10 pl-9" aria-label="Search products" autoFocus />
      <Button type="submit" size="lg">Search</Button>
    </form>
  );
}

async function SearchResults({ searchParams }: { searchParams: SearchParams }) {
  const query = await readQuery(searchParams);
  if (!query) return <p className="text-sm text-muted-foreground">Search by product, range or brand name.</p>;
  const cards = await searchProductCards(query);
  if (!cards.length) {
    return <ShopEmptyState icon={SearchX} title={`Nothing matches “${query}”`} description="Check the spelling or try a shorter name, like a brand or range." />;
  }
  return (
    <>
      <p className="mb-4 text-sm text-muted-foreground">{cards.length} {cards.length === 1 ? "result" : "results"}</p>
      <div className={PRODUCT_GRID_CLASS}>
        {cards.map((card) => (
          <ProductCard key={card.id} card={card} />
        ))}
      </div>
    </>
  );
}

/** The query lives in the URL (?q=), so results can be shared and the back button works. */
export default function SearchPage({ searchParams }: PageProps<"/search">) {
  return (
    <div className={SHOP_PAGE_CLASS}>
      <ShopPageHeader title="Search" description="Find beds, sofas and mattresses across the catalogue." />
      <Suspense fallback={null}>
        <SearchForm searchParams={searchParams} />
      </Suspense>
      <Suspense fallback={<ProductGridSkeleton count={4} />}>
        <SearchResults searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
