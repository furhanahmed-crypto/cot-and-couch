import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { CinemaSpotlight } from "@/components/shared/cinema/cinema-spotlight";
import { FilmGrain } from "@/components/shared/cinema/film-grain";
import { MaskWords } from "@/components/shared/cinema/mask-words";
import { RevealOnView } from "@/components/shared/cinema/reveal-on-view";
import { ProductCard, PRODUCT_GRID_CLASS } from "@/components/shop/product-card";
import { ROUTES } from "@/constants/routes";
import type { ProductCardItem } from "@/types/catalogue";

/** Delay (ms) between cards as they fade in. */
const CARD_STAGGER_MS = 90;

/** Cards lift off the terracotta stage on hover. */
const STAGE_CARD_CLASS =
  "text-card-foreground ring-cinema-foreground/10 transition-[translate,box-shadow] duration-500 ease-[cubic-bezier(0.2,0.7,0,1)] hover:-translate-y-1.5 hover:shadow-2xl hover:shadow-cinema-glow/25 motion-reduce:transition-none motion-reduce:hover:translate-y-0";

/**
 * Products staff marked "Featured" (Admin → Products → product → Featured switch), shown on the
 * same deep-terracotta stage as the footer: pointer spotlight, film grain, rising heading, staggered cards.
 */
export function FeaturedSection({ cards }: { cards: ProductCardItem[] }) {
  if (!cards.length) return null;

  return (
    <section aria-labelledby="featured-heading" className="relative isolate mx-2 overflow-hidden rounded-[2rem] bg-cinema text-cinema-foreground md:mx-4 md:rounded-[2.5rem]">
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,color-mix(in_srgb,var(--cinema-glow)_45%,transparent),transparent_60%)]" />
      <CinemaSpotlight />
      <FilmGrain />
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-cinema-glow/60 to-transparent" />

      <RevealOnView threshold={0.1} className="relative mx-auto max-w-7xl space-y-10 px-4 py-16 md:px-8 md:py-24">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div className="max-w-2xl space-y-3">
            <p className="reveal-item text-xs font-medium uppercase tracking-[0.2em] text-cinema-foreground/50">Featured</p>
            <h2 id="featured-heading" className="font-heading text-3xl tracking-tight text-balance md:text-5xl">
              <MaskWords trigger="view" text="Picked from the showroom floor." />
            </h2>
          </div>
          <div className="reveal-item flex items-end gap-6" style={{ "--d": 300 } as React.CSSProperties}>
            <p aria-hidden className="font-heading text-6xl leading-none tabular-nums text-cinema-foreground/10 md:text-7xl">
              {String(cards.length).padStart(2, "0")}
            </p>
            <Link href={ROUTES.catalogue} className="group inline-flex items-center gap-1.5 pb-1 text-sm font-medium text-cinema-foreground/80 hover:text-cinema-foreground">
              <span className="link-sweep pb-0.5">Full catalogue</span>
              <ArrowRight className="size-4 transition-transform duration-300 group-hover:translate-x-1 motion-reduce:transition-none" aria-hidden />
            </Link>
          </div>
        </div>

        <div className={PRODUCT_GRID_CLASS}>
          {cards.map((card, index) => (
            <div key={card.id} className="reveal-item" style={{ "--d": 200 + index * CARD_STAGGER_MS } as React.CSSProperties}>
              <ProductCard card={card} className={STAGE_CARD_CLASS} />
            </div>
          ))}
        </div>
      </RevealOnView>
    </section>
  );
}
