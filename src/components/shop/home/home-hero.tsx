import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { BRAND } from "@/constants/brand";
import { ROUTES } from "@/constants/routes";
import type { CategoryItem } from "@/types/catalogue";
import type { GalleryPhoto } from "@/types/shop";
import { FilmGrain } from "@/components/shared/cinema/film-grain";
import { MaskWords } from "@/components/shared/cinema/mask-words";
import { HeroVisual } from "./hero-visual";

function HeroHeading() {
  return (
    <h1 className="font-heading text-4xl leading-[1.05] tracking-tight text-balance sm:text-5xl lg:text-[clamp(2.5rem,7.5svh,3.75rem)]">
      <MaskWords trigger="intro" text={BRAND.auth.headline} />
    </h1>
  );
}

/** "Scroll" cue at the foot of the hero: a light travelling down a hairline. */
function ScrollCue() {
  return (
    <div aria-hidden className="fade-up-delay absolute bottom-5 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-2 text-[10px] font-medium uppercase tracking-[0.3em] text-muted-foreground [@media(min-width:1024px)_and_(min-height:780px)]:flex">
      Scroll
      <span className="scroll-cue-line h-8 w-px bg-foreground/10 text-foreground/70" />
    </div>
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

/** Cover tiles for each shop category — brown ink wash, cream label. */
function HeroCategories({ categories }: { categories: CategoryItem[] }) {
  return (
    <nav aria-label="Categories" className="fade-up-delay grid grid-cols-2 gap-2.5 sm:grid-cols-4 sm:gap-3">
      {categories.map((category) => (
        <Link
          key={category.id}
          href={ROUTES.category(category.slug)}
          className="group relative aspect-[5/4] overflow-hidden rounded-2xl bg-muted ring-1 ring-border/70"
        >
          <Image
            src={category.coverImage}
            alt=""
            fill
            className="object-cover transition duration-500 group-hover:scale-[1.04] motion-reduce:transition-none"
            sizes="(max-width:640px) 45vw, 12vw"
          />
          <div
            aria-hidden
            className="absolute inset-0 bg-gradient-to-t from-ink via-ink/55 to-ink/10 transition-opacity duration-300 group-hover:via-ink/65"
          />
          <span className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-1.5 p-2.5 font-heading text-sm leading-tight text-stone sm:p-3 sm:text-base">
            {category.name}
            <ArrowRight className="size-3.5 shrink-0 transition-transform duration-300 group-hover:translate-x-0.5 motion-reduce:transition-none" aria-hidden />
          </span>
        </Link>
      ))}
    </nav>
  );
}

/**
 * Slanted bars in terracotta, two in the top-left corner and two in the bottom-right: a
 * tall faint one behind the content and a short solid one tucked into the corner. The faint bars
 * are light enough for the copy to keep full contrast; the solid bars only show inside the
 * hero's top and bottom padding, clear of any text.
 */
const SLANTS: { className: string; delayMs: number }[] = [
  { className: "-top-10 -left-20 h-[34%] w-40 bg-primary/[0.06] lg:-left-24 lg:w-72", delayMs: 0 },
  { className: "-top-7 left-6 h-14 w-24 bg-primary/90 lg:left-14 lg:w-56", delayMs: 140 },
  { className: "-right-20 -bottom-10 h-[34%] w-40 bg-primary/[0.06] lg:-right-24 lg:w-72", delayMs: 70 },
  { className: "-right-2 -bottom-7 h-14 w-24 bg-primary/90 lg:right-14 lg:w-56", delayMs: 210 },
];

function HeroShapes() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      {SLANTS.map((slant, index) => (
        <div key={index} className={`slant-rise absolute -skew-x-[24deg] rounded-sm ${slant.className}`} style={{ animationDelay: `${slant.delayMs}ms` }} />
      ))}
    </div>
  );
}

/**
 * The opening scene: copy on the left (heading, intro, actions, trust, category links), delivery
 * photos on the right. The photo opens from a letterbox, the heading rises word by word, and the
 * photo sinks back as the page scrolls away. The footer closes the site in the same language.
 */
export function HomeHero({ photos, categories }: { photos: GalleryPhoto[]; categories: CategoryItem[] }) {
  return (
    <section className="relative overflow-hidden border-b border-border/70">
      <div aria-hidden className="ambient-drift absolute -top-40 -right-40 size-[36rem] rounded-full bg-secondary/70 blur-3xl" />
      <HeroShapes />
      <FilmGrain className="opacity-60" />
      <div aria-hidden className="absolute -bottom-48 -left-40 size-[32rem] rounded-full bg-primary/[0.06] blur-3xl" />
      <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 pt-12 pb-16 md:px-6 md:pt-14 md:pb-16 lg:min-h-[calc(100svh-4.1rem)] lg:grid-cols-10 lg:gap-10 lg:py-10">
        <div className="space-y-8 lg:col-span-6 lg:space-y-[clamp(1rem,3.2svh,2rem)]">
          <div className="space-y-5 lg:space-y-[clamp(0.75rem,2.2svh,1.25rem)]">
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
          <HeroCategories categories={categories} />
        </div>
        <div className="hero-exit relative lg:col-span-4">
          <HeroVisual photos={photos} />
        </div>
      </div>
      <ScrollCue />
    </section>
  );
}
