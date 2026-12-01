import Link from "next/link";
import { cacheLife, cacheTag } from "next/cache";
import { Clock3, MapPin, MessageCircle, Phone } from "lucide-react";
import { BrandMark } from "@/components/shared/brand-mark";
import { buttonVariants } from "@/components/ui/button";
import { BRAND } from "@/constants/brand";
import { ROUTES } from "@/constants/routes";
import { SHOP_CACHE_TAG } from "@/lib/cache-tags";
import { listCategories } from "@/services/catalogue/category-queries";
import { getStoreInfo } from "@/services/settings/queries";

type FooterLink = { label: string; href: string };

/** Small sans label (h2 defaults to the display serif). */
const FOOTER_HEADING = "font-sans text-xs font-medium uppercase tracking-[0.16em] text-muted-foreground";

const HELP_LINKS: FooterLink[] = [
  { label: "Search", href: ROUTES.search },
  { label: "Shortlist", href: ROUTES.shortlist },
  { label: "Cart", href: ROUTES.cart },
  { label: "My orders", href: ROUTES.orders },
  { label: "Questions", href: `${ROUTES.home}#faq` },
];

function LinkColumn({ title, links }: { title: string; links: FooterLink[] }) {
  return (
    <nav aria-label={title} className="space-y-4">
      <h2 className={FOOTER_HEADING}>{title}</h2>
      <ul className="space-y-2.5 text-sm">
        {links.map((link) => (
          <li key={link.href}>
            <Link href={link.href} className="underline-offset-4 hover:underline">
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

/** Brand, shop and help links, showroom details, then the legal line. Store details come from Admin → Store. */
export async function ShopFooter() {
  "use cache";
  cacheLife("hours");
  cacheTag(SHOP_CACHE_TAG);
  const [categories, store] = await Promise.all([listCategories(), getStoreInfo()]);
  const shopLinks: FooterLink[] = [
    ...categories.map((category) => ({ label: category.name, href: ROUTES.category(category.slug) })),
    { label: "Full catalogue", href: ROUTES.catalogue },
  ];
  const whatsappText = encodeURIComponent(`Hi ${BRAND.name}, I have a question.`);

  return (
    <footer data-shop-footer className="border-t border-border/70 bg-card/60">
      <div className="mx-auto grid max-w-7xl grid-cols-2 gap-x-6 gap-y-10 px-4 py-12 md:px-6 lg:grid-cols-[1.4fr_1fr_1fr_1.3fr] lg:py-16">
        <div className="col-span-2 space-y-4 lg:col-span-1">
          <BrandMark href={ROUTES.home} />
          <p className="max-w-xs text-sm text-pretty text-muted-foreground">{BRAND.tagline} Come and try every piece at our showroom in {BRAND.locality}.</p>
          {store.whatsapp ? (
            <a href={`https://wa.me/${store.whatsapp}?text=${whatsappText}`} target="_blank" rel="noreferrer" className={buttonVariants({ variant: "outline", size: "sm" })}>
              <MessageCircle /> Chat on WhatsApp
            </a>
          ) : null}
        </div>
        <LinkColumn title="Shop" links={shopLinks} />
        <LinkColumn title="Help" links={HELP_LINKS} />
        <address className="col-span-2 space-y-4 not-italic lg:col-span-1">
          <h2 className={FOOTER_HEADING}>Showroom</h2>
          <ul className="space-y-3 text-sm">
            {store.address ? (
              <li className="flex gap-2.5">
                <MapPin className="mt-0.5 size-4 shrink-0" aria-hidden />
                {store.mapUrl ? (
                  <a href={store.mapUrl} target="_blank" rel="noreferrer" className="underline-offset-4 hover:underline">{store.address}</a>
                ) : (
                  <span>{store.address}</span>
                )}
              </li>
            ) : null}
            {store.phone ? (
              <li className="flex gap-2.5">
                <Phone className="mt-0.5 size-4 shrink-0" aria-hidden />
                <a href={`tel:${store.phone.replace(/\s/g, "")}`} className="underline-offset-4 hover:underline">{store.phone}</a>
              </li>
            ) : null}
            {store.timings ? (
              <li className="flex gap-2.5 text-muted-foreground">
                <Clock3 className="mt-0.5 size-4 shrink-0" aria-hidden />
                {store.timings}
              </li>
            ) : null}
          </ul>
        </address>
      </div>
      <div className="border-t border-border/70">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-5 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between md:px-6">
          <p>© {new Date().getFullYear()} {BRAND.name}. All rights reserved.</p>
          <p className="flex gap-4">
            <Link href={ROUTES.privacy} className="underline-offset-4 hover:underline">Privacy notice</Link>
            <span>{BRAND.city}, India</span>
          </p>
        </div>
      </div>
    </footer>
  );
}
