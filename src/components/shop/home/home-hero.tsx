import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { BRAND } from "@/constants/brand";
import { ROUTES } from "@/constants/routes";
import type { CategoryItem } from "@/types/catalogue";
import type { GalleryPhoto } from "@/types/shop";
import { HeroVisual } from "./hero-visual";

/** Delay between words of the heading, so it rises in one word at a time. */
const WORD_STAGGER_S = 0.06;

function HeroHeading() {
  const words = BRAND.auth.headline.split(" ");
  return (
    <h1 className="font-heading text-4xl leading-[1.05] tracking-tight text-balance sm:text-5xl xl:text-6xl">
      {words.map((word, index) => (
        <span key={index} className="fade-up inline-block" style={{ animationDelay: `${index * WORD_STAGGER_S}s` }}>
          {word}
          {index < words.length - 1 ? " " : null}
        </span>
      ))}
    </h1>
  );
}

/** The three categories as stacked thumbnails, next to the warranty and delivery facts. */
function HeroTrust({ categories }: { categories: CategoryItem[] }) {
  return (
    <div className="fade-up-delay grid grid-cols-2 items-center gap-4 rounded-2xl border border-border bg-card/80 px-4 py-3 backdrop-blur sm:flex sm:w-fit sm:gap-6">
      <div className="flex -space-x-3 max-sm:hidden">
        {categories.map((category) => (
          <span key={category.id} className="relative size-10 overflow-hidden rounded-full ring-2 ring-card">
            <Image src={category.coverImage} alt="" fill className="object-cover" sizes="40px" />
          </span>
        ))}
      </div>
      {BRAND.hero.stats.map((stat) => (
        <div key={stat.label} className="leading-tight">
          <p className="font-heading text-lg">{stat.value}</p>
          <p className="text-xs text-muted-foreground">{stat.label}</p>
        </div>
      ))}
    </div>
  );
}

/** Copy on the left (heading, intro, actions, trust, category links), delivery photos on the right. */
export function HomeHero({ photos, categories }: { photos: GalleryPhoto[]; categories: CategoryItem[] }) {
  return (
    <section className="relative overflow-hidden border-b border-border/70">
      <div aria-hidden className="absolute -top-40 -right-40 size-[36rem] rounded-full bg-secondary/70 blur-3xl" />
      <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 py-12 md:px-6 md:py-16 lg:grid-cols-10 lg:gap-10 lg:py-20">
        <div className="space-y-8 lg:col-span-6">
          <div className="space-y-5">
            <p className="fade-up text-xs font-medium uppercase tracking-[0.2em] text-muted-foreground">{BRAND.hero.eyebrow}</p>
            <HeroHeading />
            <p className="fade-up-delay max-w-xl text-base text-pretty text-muted-foreground md:text-lg">{BRAND.description}</p>
          </div>
          <div className="fade-up-delay flex flex-wrap gap-3">
            <Link href={ROUTES.catalogue} className={buttonVariants({ size: "lg", className: "h-12 px-6 text-base" })}>
              Browse the catalogue <ArrowRight className="size-4" />
            </Link>
            <a href="#visit" className={buttonVariants({ variant: "outline", size: "lg", className: "h-12 px-6 text-base" })}>
              Plan a visit
            </a>
          </div>
          <HeroTrust categories={categories} />
          <nav aria-label="Categories" className="fade-up-delay grid grid-cols-3 gap-4">
            {categories.map((category) => (
              <Link key={category.id} href={ROUTES.category(category.slug)} className="group border-t-2 border-foreground pt-3 font-heading text-base sm:text-lg">
                {category.name}
                <ArrowRight className="ml-1 inline size-4 transition-transform group-hover:translate-x-0.5" aria-hidden />
              </Link>
            ))}
          </nav>
        </div>
        <div className="lg:col-span-4">
          <HeroVisual photos={photos} />
        </div>
      </div>
    </section>
  );
}
