import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ImageOff } from "lucide-react";
import { ShortlistButton } from "@/components/shop/shortlist-button";
import { ROUTES } from "@/constants/routes";
import { formatPrice } from "@/lib/format";
import { EMPTY_FILTERS, getCardPrice, type CardPrice } from "@/lib/product-filters";
import { cn } from "@/lib/utils";
import type { ProductCardItem } from "@/types/catalogue";

const MAX_SWATCHES = 4;
const MIN_BADGE_DISCOUNT = 10;

type ProductCardProps = {
  card: ProductCardItem;
  /** Price for the current filters. Defaults to the cheapest variant. */
  price?: CardPrice | null;
  /** Opens the product page on this quality. */
  qualityId?: string | null;
  className?: string;
  refreshOnShortlistChange?: boolean;
};

function ColourSwatches({ colours }: { colours: ProductCardItem["colours"] }) {
  if (!colours.length) return null;
  const extra = colours.length - MAX_SWATCHES;
  return (
    <div className="flex items-center gap-1" aria-label={`${colours.length} finishes`}>
      {colours.slice(0, MAX_SWATCHES).map((colour) => (
        <span key={colour.id} title={colour.name} className="size-3 rounded-full ring-1 ring-border" style={{ backgroundColor: colour.hex }} />
      ))}
      {extra > 0 ? <span className="text-xs text-muted-foreground">+{extra}</span> : null}
    </div>
  );
}

/** The whole card opens the product (the title link stretches over it); only the heart sits above. */
export function ProductCard({ card, price, qualityId, className, refreshOnShortlistChange }: ProductCardProps) {
  const shown = price ?? getCardPrice(card, EMPTY_FILTERS);

  return (
    <article
      className={cn(
        "group relative flex h-full flex-col overflow-hidden rounded-xl bg-card ring-1 ring-border/70 transition-shadow hover:shadow-md focus-within:ring-2 focus-within:ring-ring",
        className,
      )}
    >
      <div className="relative aspect-square overflow-hidden bg-muted">
        {card.imageUrl ? (
          <Image
            src={card.imageUrl}
            alt={card.name}
            fill
            className="object-cover transition duration-500 group-hover:scale-[1.02] motion-reduce:transition-none"
            sizes="(max-width:768px) 50vw, (max-width:1280px) 33vw, 25vw"
          />
        ) : (
          <div className="flex size-full flex-col items-center justify-center gap-1.5 text-xs text-muted-foreground">
            <ImageOff className="size-6 opacity-50" aria-hidden />
            Photo coming soon
          </div>
        )}
        {shown && shown.discount >= MIN_BADGE_DISCOUNT ? (
          <span className="absolute left-2 top-2 rounded-full bg-background/90 px-2 py-0.5 text-xs font-medium text-foreground backdrop-blur">
            Up to {shown.discount}% off
          </span>
        ) : null}
      </div>
      <ShortlistButton productId={card.id} className="absolute right-2 top-2 z-10 size-8 bg-background/90 backdrop-blur" refreshOnChange={refreshOnShortlistChange} />

      <div className="flex flex-1 flex-col gap-1 p-3 sm:p-4">
        {card.brandName ? <p className="truncate text-xs uppercase tracking-wide text-muted-foreground">{card.brandName}</p> : null}
        <h3 className="line-clamp-2 font-medium leading-snug">
          <Link href={ROUTES.product(card.slug, qualityId)} prefetch={false} className="outline-none after:absolute after:inset-0">
            {card.name}
          </Link>
        </h3>
        {card.description ? <p className="line-clamp-2 text-sm text-muted-foreground max-sm:hidden">{card.description}</p> : null}

        <div className="mt-auto flex flex-wrap items-end justify-between gap-x-2 gap-y-1 pt-2">
          {shown ? (
            <p className="flex flex-wrap items-baseline gap-x-1.5">
              <span className="text-xs text-muted-foreground">From</span>
              <span className="font-semibold">{formatPrice(shown.price)}</span>
              {shown.mrp && shown.mrp > shown.price ? <span className="text-xs text-muted-foreground line-through">{formatPrice(shown.mrp)}</span> : null}
            </p>
          ) : (
            <p className="text-sm text-muted-foreground">Price on request</p>
          )}
          <ColourSwatches colours={card.colours} />
        </div>
        {/* It navigates, so it reads as a link. The title link already covers the card, so this is a visual cue, not a second link. */}
        <span aria-hidden className="mt-3 inline-flex w-fit items-center gap-1.5 text-sm font-medium underline-offset-4 group-hover:underline">
          View details
          <ArrowRight className="size-4 transition-transform duration-200 group-hover:translate-x-1 motion-reduce:transition-none" />
        </span>
      </div>
    </article>
  );
}

/** Shared grid for product cards, so every list lines up the same way. */
export const PRODUCT_GRID_CLASS = "grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 xl:grid-cols-4";
