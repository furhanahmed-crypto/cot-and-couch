"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronRight, ExternalLink, Home, Menu } from "lucide-react";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import { Button, buttonVariants } from "@/components/ui/button";
import { getAdminNav, isNavItemActive } from "@/constants/admin-nav";
import { ROUTES } from "@/constants/routes";

/** The sidebar item that matches the URL, e.g. Products on /admin/products/123. */
function currentSection(pathname: string): { label: string; href: string } | null {
  const items = getAdminNav(true).flatMap((section) => section.items);
  return items.find((item) => isNavItemActive(item.href, pathname)) ?? null;
}

/** Top bar: menu button (phones), Home › page breadcrumb, then shop link and theme switch. */
export function AdminHeader({ onMobileMenuClick }: { onMobileMenuClick: () => void }) {
  const pathname = usePathname();
  const isDashboard = pathname === ROUTES.admin.root;
  const section = currentSection(pathname);
  // On a section's own page the label is plain text; deeper (a product, an order) it links back to the list.
  const isSectionPage = section?.href === pathname;

  return (
    <header className="z-30 flex h-16 shrink-0 items-center justify-between gap-3 border-b border-border/70 bg-card/75 px-4 shadow-[0_8px_24px_-18px_rgb(62_39_35/0.35)] backdrop-blur-xl sm:px-6">
      <div className="flex min-w-0 items-center gap-2">
        <Button type="button" variant="ghost" size="icon" className="md:hidden" aria-label="Open menu" onClick={onMobileMenuClick}>
          <Menu className="size-4" />
        </Button>
        <nav aria-label="Breadcrumb" className="flex min-w-0 items-center gap-1.5 text-sm">
          <Link href={ROUTES.admin.root} aria-label="Dashboard" className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground">
            <Home className="size-4" />
          </Link>
          {isDashboard ? null : (
            <>
              <ChevronRight className="size-3.5 shrink-0 text-muted-foreground/60" aria-hidden />
              {section && !isSectionPage ? (
                <Link href={section.href} className="truncate font-medium text-muted-foreground hover:text-foreground hover:underline hover:underline-offset-4">
                  {section.label}
                </Link>
              ) : (
                <span className="truncate font-medium" aria-current="page">{section?.label ?? "Admin"}</span>
              )}
            </>
          )}
        </nav>
      </div>
      <div className="flex shrink-0 items-center gap-1">
        <Link href={ROUTES.home} className={buttonVariants({ variant: "ghost", size: "sm", className: "gap-1.5" })}>
          <span className="max-[400px]:hidden">View shop</span> <ExternalLink className="size-3.5" />
        </Link>
        <ThemeToggle />
      </div>
    </header>
  );
}
