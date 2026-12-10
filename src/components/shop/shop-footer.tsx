import Link from "next/link";
import { ArrowRight, ArrowUpRight, Clock3, MapPin, MessageCircle, Phone } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { BrandMark } from "@/components/shared/brand-mark";
import { CinemaSpotlight } from "@/components/shared/cinema/cinema-spotlight";
import { FilmGrain } from "@/components/shared/cinema/film-grain";
import { MaskWords } from "@/components/shared/cinema/mask-words";
import { RevealOnView } from "@/components/shared/cinema/reveal-on-view";
import { FooterWordmark } from "@/components/shop/footer/footer-wordmark";
import { ShowroomClock } from "@/components/shop/footer/showroom-clock";
import { BRAND } from "@/constants/brand";
import { ROUTES } from "@/constants/routes";
import { tagShopCache } from "@/lib/cache-tags";
import { cn } from "@/lib/utils";
import { listCategories } from "@/services/catalogue/category-queries";
import { getStoreInfo } from "@/services/settings/queries";

type FooterLink = { label: string; href: string };

/** Small sans label (h2 defaults to the display serif). */
const FOOTER_HEADING = "font-sans text-xs font-medium uppercase tracking-[0.2em] text-cinema-foreground/50";

/** Pill buttons tuned for the dark stage (the shared button styles assume a light surface). */
const PILL_BASE =
  "group inline-flex h-12 items-center gap-2 rounded-full px-6 text-sm font-medium outline-none transition duration-300 focus-visible:ring-2 focus-visible:ring-cinema-foreground/60 motion-reduce:transition-none";
const PILL_SOLID = cn(PILL_BASE, "bg-cinema-foreground text-cinema shadow-[0_10px_30px_-10px] shadow-cinema-glow hover:-translate-y-0.5 hover:shadow-[0_18px_40px_-12px]");
const PILL_GHOST = cn(PILL_BASE, "border border-cinema-foreground/20 text-cinema-foreground hover:border-cinema-foreground/50 hover:bg-cinema-foreground/5");

/** Delay steps (ms) for blocks that fade in one after another. */
const STAGGER_MS = 120;

const HELP_LINKS: FooterLink[] = [
  { label: "About us", href: ROUTES.about },
  { label: "Contact us", href: ROUTES.contact },
  { label: "Search", href: ROUTES.search },
  { label: "Shortlist", href: ROUTES.shortlist },
  { label: "Cart", href: ROUTES.cart },
  { label: "My orders", href: ROUTES.orders },
  { label: "Questions", href: `${ROUTES.home}#faq` },
];

const staggerStyle = (step: number) => ({ "--d": step * STAGGER_MS }) as React.CSSProperties;

function LinkColumn({ title, links, step }: { title: string; links: FooterLink[]; step: number }) {
  return (
    <nav aria-label={title} className="reveal-item space-y-4" style={staggerStyle(step)}>
      <h2 className={FOOTER_HEADING}>{title}</h2>
      <ul className="space-y-2.5 text-sm">
        {links.map((link) => (
          <li key={link.href}>
            <Link href={link.href} className="group/link inline-flex items-center gap-1 text-cinema-foreground/80 hover:text-cinema-foreground">
              <span className="link-sweep pb-0.5">{link.label}</span>
              <ArrowUpRight
                className="size-3.5 -translate-x-1 translate-y-0.5 opacity-0 transition duration-300 group-hover/link:translate-0 group-hover/link:opacity-100 motion-reduce:transition-none"
                aria-hidden
              />
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

/** One showroom detail with its icon in a ring that fills on hover. */
function ShowroomLine({ icon: Icon, children }: { icon: LucideIcon; children: React.ReactNode }) {
  return (
    <li className="group/line flex gap-3">
      <span className="grid size-8 shrink-0 place-items-center rounded-full border border-cinema-foreground/15 transition duration-300 group-hover/line:border-cinema-foreground/40 group-hover/line:bg-cinema-foreground/10">
        <Icon className="size-3.5" aria-hidden />
      </span>
      <span className="pt-1.5">{children}</span>
    </li>
  );
}

/** "The closing scene": a headline and the two ways to reach the showroom. */
function ClosingScene({ whatsappHref, visitHref }: { whatsappHref: string | null; visitHref: string }) {
  return (
    <RevealOnView className="mx-auto max-w-7xl px-4 pt-20 pb-14 md:px-6 lg:pt-28 lg:pb-20">
      <div className="flex flex-col gap-10 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-3xl space-y-6">
          <div className="reveal-item">
            <ShowroomClock place={`Showroom · ${BRAND.locality}`} />
          </div>
          <p className="font-heading text-4xl leading-[1.05] tracking-tight text-balance sm:text-5xl lg:text-6xl">
            <MaskWords trigger="view" text={BRAND.closing.headline} />
          </p>
          <p className="reveal-item max-w-xl text-pretty text-cinema-foreground/65 md:text-lg" style={staggerStyle(3)}>
            {BRAND.closing.lead}
          </p>
        </div>
        <div className="reveal-item flex flex-wrap gap-3" style={staggerStyle(4)}>
          <Link href={visitHref} className={PILL_SOLID}>
            Plan a visit
            <ArrowRight className="size-4 transition-transform duration-300 group-hover:translate-x-1" aria-hidden />
          </Link>
          {whatsappHref ? (
            <a href={whatsappHref} target="_blank" rel="noreferrer" className={PILL_GHOST}>
              <MessageCircle className="size-4 transition-transform duration-300 group-hover:-rotate-12" aria-hidden />
              Chat on WhatsApp
            </a>
          ) : null}
        </div>
      </div>
      <div aria-hidden className="reveal-line mt-14 h-px bg-gradient-to-r from-cinema-foreground/40 via-cinema-foreground/15 to-transparent lg:mt-20" />
    </RevealOnView>
  );
}

/**
 * The closing scene of the site: a dark stage with a pointer spotlight and film grain, a
 * headline and visit actions, the brand / shop / help / showroom columns, the legal line, and
 * the brand name cropped huge at the bottom. Store details come from Admin → Store.
 */
export async function ShopFooter() {
  "use cache";
  tagShopCache();
  const [categories, store] = await Promise.all([listCategories(), getStoreInfo()]);
  const shopLinks: FooterLink[] = [
    ...categories.map((category) => ({ label: category.name, href: ROUTES.category(category.slug) })),
    { label: "Full catalogue", href: ROUTES.catalogue },
  ];
  const whatsappText = encodeURIComponent(`Hi ${BRAND.name}, I have a question.`);
  const whatsappHref = store.whatsapp ? `https://wa.me/${store.whatsapp}?text=${whatsappText}` : null;
  const visitHref = store.address ? `${ROUTES.home}#visit` : ROUTES.catalogue;

  return (
    <footer data-shop-footer className="cinema-stage relative isolate overflow-hidden bg-cinema text-cinema-foreground">
      <CinemaSpotlight />
      <FilmGrain />
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-cinema-glow/60 to-transparent" />

      <div className="cinema-rise relative">
        <ClosingScene whatsappHref={whatsappHref} visitHref={visitHref} />

        <RevealOnView className="mx-auto grid max-w-7xl grid-cols-2 gap-x-6 gap-y-10 px-4 pb-14 md:px-6 lg:grid-cols-[1.4fr_1fr_1fr_1.3fr] lg:pb-20">
          <div className="reveal-item col-span-2 space-y-4 lg:col-span-1">
            <BrandMark href={ROUTES.home} tone="white" />
            <p className="max-w-xs text-sm text-pretty text-cinema-foreground/60">
              {BRAND.tagline} Come and try every piece at our showroom in {BRAND.locality}.
            </p>
          </div>
          <LinkColumn title="Shop" links={shopLinks} step={1} />
          <LinkColumn title="Help" links={HELP_LINKS} step={2} />
          <address className="reveal-item col-span-2 space-y-4 not-italic lg:col-span-1" style={staggerStyle(3)}>
            <h2 className={FOOTER_HEADING}>Showroom</h2>
            <ul className="space-y-3 text-sm text-cinema-foreground/80">
              {store.address ? (
                <ShowroomLine icon={MapPin}>
                  {store.mapUrl ? (
                    <a href={store.mapUrl} target="_blank" rel="noreferrer" className="link-sweep hover:text-cinema-foreground">{store.address}</a>
                  ) : (
                    store.address
                  )}
                </ShowroomLine>
              ) : null}
              {store.phone ? (
                <ShowroomLine icon={Phone}>
                  <a href={`tel:${store.phone.replace(/\s/g, "")}`} className="link-sweep hover:text-cinema-foreground">{store.phone}</a>
                </ShowroomLine>
              ) : null}
              {store.timings ? (
                <ShowroomLine icon={Clock3}>
                  <span className="text-cinema-foreground/60">{store.timings}</span>
                </ShowroomLine>
              ) : null}
            </ul>
          </address>
        </RevealOnView>

        <div className="border-t border-cinema-foreground/10">
          <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-5 text-xs text-cinema-foreground/50 sm:flex-row sm:items-center sm:gap-6 md:px-6">
            <p>© {new Date().getFullYear()} {BRAND.name}. All rights reserved.</p>
            <p className="flex gap-4">
              <Link href={ROUTES.privacy} className="link-sweep hover:text-cinema-foreground">Privacy notice</Link>
              <span>{BRAND.city}, India</span>
            </p>
          </div>
        </div>

        <FooterWordmark text={BRAND.name} />
      </div>
    </footer>
  );
}
