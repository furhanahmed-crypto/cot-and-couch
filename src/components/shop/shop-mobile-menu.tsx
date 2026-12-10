"use client";

import { useState } from "react";
import Link from "next/link";
import { Menu, Search } from "lucide-react";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import { ShopNavLink } from "@/components/shop/shop-nav-link";
import { buttonVariants } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { ROUTES } from "@/constants/routes";
import { cn } from "@/lib/utils";
import type { CategoryItem } from "@/types/catalogue";

const LINK = "rounded-lg px-3 py-2.5 text-sm hover:bg-muted";

/** Primary navigation on small screens. */
export function ShopMobileMenu({ categories }: { categories: CategoryItem[] }) {
  const [open, setOpen] = useState(false);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger className={cn(buttonVariants({ variant: "ghost", size: "icon" }), "shrink-0 lg:hidden")} aria-label="Open menu">
        <Menu className="size-5" />
      </SheetTrigger>
      <SheetContent side="left" className="flex w-[min(100%,20rem)] flex-col p-0">
        <SheetHeader className="border-b border-border px-4 py-4 text-left">
          <SheetTitle className="font-heading">Menu</SheetTitle>
        </SheetHeader>
        <nav className="flex flex-col gap-0.5 p-3">
          <ShopNavLink href={ROUTES.about} className={LINK} onClick={() => setOpen(false)}>
            About us
          </ShopNavLink>
          <p className="px-3 pt-3 pb-1 text-xs font-medium uppercase tracking-wide text-muted-foreground">Products</p>
          <ShopNavLink href={ROUTES.catalogue} className={LINK} onClick={() => setOpen(false)}>
            All products
          </ShopNavLink>
          {categories.map((category) => (
            <ShopNavLink
              key={category.id}
              href={ROUTES.category(category.slug)}
              className={LINK}
              onClick={() => setOpen(false)}
            >
              {category.name}
            </ShopNavLink>
          ))}
          <ShopNavLink href={ROUTES.contact} className={cn(LINK, "mt-2 border-t border-border pt-4")} onClick={() => setOpen(false)}>
            Contact
          </ShopNavLink>
          <ShopNavLink href={ROUTES.cart} className={LINK} onClick={() => setOpen(false)}>
            Cart
          </ShopNavLink>
          <ShopNavLink href={ROUTES.wishlist} className={LINK} onClick={() => setOpen(false)}>
            Wishlist
          </ShopNavLink>
          <Link href={ROUTES.search} onClick={() => setOpen(false)} className={cn(LINK, "mt-2 flex items-center gap-2 border-t border-border pt-4")}>
            <Search className="size-4" aria-hidden /> Search
          </Link>
        </nav>
        <div className="mt-auto flex items-center justify-between border-t border-border px-6 py-3 text-sm text-muted-foreground">
          Appearance
          <ThemeToggle />
        </div>
      </SheetContent>
    </Sheet>
  );
}
