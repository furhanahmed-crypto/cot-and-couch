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

/** The category menu on small screens. */
export function ShopMobileMenu({ categories }: { categories: CategoryItem[] }) {
  const [open, setOpen] = useState(false);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger className={cn(buttonVariants({ variant: "ghost", size: "icon" }), "shrink-0 lg:hidden")} aria-label="Open menu">
        <Menu className="size-5" />
      </SheetTrigger>
      <SheetContent side="left" className="flex w-[min(100%,20rem)] flex-col p-0">
        <SheetHeader className="border-b border-border px-4 py-4 text-left">
          <SheetTitle className="font-heading">Browse</SheetTitle>
        </SheetHeader>
        <nav className="flex flex-col gap-0.5 p-3">
          {categories.map((category) => (
            <ShopNavLink
              key={category.id}
              href={ROUTES.category(category.slug)}
              className="rounded-lg px-3 py-2.5 text-sm hover:bg-muted"
              onClick={() => setOpen(false)}
            >
              {category.name}
            </ShopNavLink>
          ))}
          <Link href={ROUTES.search} onClick={() => setOpen(false)} className="mt-2 flex items-center gap-2 rounded-lg border-t border-border px-3 pt-4 pb-2.5 text-sm hover:bg-muted">
            <Search className="size-4" aria-hidden /> Search the catalogue
          </Link>
          <Link href={ROUTES.about} onClick={() => setOpen(false)} className="rounded-lg px-3 py-2.5 text-sm hover:bg-muted">
            About us
          </Link>
          <Link href={ROUTES.contact} onClick={() => setOpen(false)} className="rounded-lg px-3 py-2.5 text-sm hover:bg-muted">
            Contact us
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
