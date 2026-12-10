"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { ChevronDown, Heart, Phone, Search, ShoppingCart } from "lucide-react";
import { BrandMark } from "@/components/shared/brand-mark";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import { ShopAccountMenu } from "@/components/shop/shop-account-menu";
import { ShopMobileMenu } from "@/components/shop/shop-mobile-menu";
import { ShopNavLink } from "@/components/shop/shop-nav-link";
import { buttonVariants } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ROUTES } from "@/constants/routes";
import { formatPhone } from "@/lib/format";
import { cn } from "@/lib/utils";
import { useShopStore } from "@/stores/shop-store";
import type { CategoryItem } from "@/types/catalogue";

const MAX_BADGE = 99;

const NAV_LINK =
  "rounded-full px-3 py-1.5 text-sm text-muted-foreground transition hover:bg-muted hover:text-foreground";

type IconLinkProps = { href: string; label: string; count?: number; className?: string; children: ReactNode };

/** Header icon button, with a count bubble when `count` > 0. */
function IconLink({ href, label, count = 0, className, children }: IconLinkProps) {
  return (
    <Link href={href} prefetch className={cn(buttonVariants({ variant: "ghost", size: "icon" }), "relative", className)} aria-label={label}>
      {children}
      {count > 0 ? (
        <span className="absolute -right-0.5 -top-0.5 flex size-4 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-primary-foreground">
          {count > MAX_BADGE ? `${MAX_BADGE}+` : count}
        </span>
      ) : null}
    </Link>
  );
}

type ShopHeaderProps = {
  categories: CategoryItem[];
  /** Showroom phone from store settings; "" hides the call link. */
  phone: string;
};

export function ShopHeader({ categories, phone }: ShopHeaderProps) {
  const wishlistCount = useShopStore((state) => state.wishlistIds.length);
  const cartCount = useShopStore((state) => state.cartCount);

  return (
    <header className="sticky top-0 z-40 border-b border-border/70 bg-background/90 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-7xl items-center gap-2 px-3 sm:gap-3 sm:px-4 md:h-16 md:px-6">
        <ShopMobileMenu categories={categories} />
        <BrandMark className="min-w-0 max-w-[42vw] sm:max-w-none" />
        <nav className="ml-4 hidden items-center gap-1 lg:flex" aria-label="Primary">
          <ShopNavLink href={ROUTES.about} className={NAV_LINK}>
            About us
          </ShopNavLink>
          <DropdownMenu>
            <DropdownMenuTrigger className={cn(NAV_LINK, "inline-flex items-center gap-1 outline-none")}>
              Products
              <ChevronDown className="size-3.5 opacity-70" aria-hidden />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="min-w-44">
              <DropdownMenuItem nativeButton={false} render={<Link href={ROUTES.catalogue} prefetch />}>
                All products
              </DropdownMenuItem>
              {categories.map((category) => (
                <DropdownMenuItem
                  key={category.id}
                  nativeButton={false}
                  render={<Link href={ROUTES.category(category.slug)} prefetch />}
                >
                  {category.name}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
          <ShopNavLink href={ROUTES.contact} className={NAV_LINK}>
            Contact
          </ShopNavLink>
          <ShopNavLink href={ROUTES.cart} className={cn(NAV_LINK, "inline-flex items-center")}>
            Cart
            {cartCount > 0 ? (
              <span className="ml-1.5 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-bold leading-none text-primary-foreground">
                {cartCount > MAX_BADGE ? `${MAX_BADGE}+` : cartCount}
              </span>
            ) : null}
          </ShopNavLink>
        </nav>
        <div className="ml-auto flex shrink-0 items-center gap-0.5 sm:gap-1">
          {phone ? (
            // Number shown from sm up; phones get the icon only, so the bar never overflows.
            <a
              href={`tel:${phone}`}
              aria-label={`Call the showroom: ${formatPhone(phone)}`}
              className={cn(buttonVariants({ variant: "ghost", size: "sm" }), "gap-1.5 tabular-nums max-sm:size-9 max-sm:px-0")}
            >
              <Phone className="size-4" />
              <span className="max-sm:hidden">{formatPhone(phone)}</span>
            </a>
          ) : null}
          {/* Very small phones: search and the theme switch move into the menu (ShopMobileMenu). */}
          <IconLink href={ROUTES.search} label="Search" className="max-[359px]:hidden">
            <Search className="size-4" />
          </IconLink>
          <IconLink href={ROUTES.wishlist} label="Wishlist" count={wishlistCount}>
            <Heart className="size-4" />
          </IconLink>
          <IconLink href={ROUTES.cart} label={`Shopping cart with ${cartCount} items`} count={cartCount} className="lg:hidden">
            <ShoppingCart className="size-4" />
          </IconLink>
          <ThemeToggle className="max-sm:hidden" />
          <ShopAccountMenu />
        </div>
      </div>
    </header>
  );
}
