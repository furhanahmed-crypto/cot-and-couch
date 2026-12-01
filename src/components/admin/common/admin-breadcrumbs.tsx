import Link from "next/link";
import { ChevronRight } from "lucide-react";

export type BreadcrumbItem = { label: string; href?: string };

/**
 * Trail above a detail page title, e.g. Products › Mattresses › Wake Fit Orthopedic.
 * Every item but the last links to its page; the last one is the current page.
 */
export function AdminBreadcrumbs({ items }: { items: BreadcrumbItem[] }) {
  return (
    <nav aria-label="Breadcrumb">
      <ol className="flex flex-wrap items-center gap-1 text-sm text-muted-foreground">
        {items.map((item, index) => {
          const isLast = index === items.length - 1;
          return (
            <li key={`${item.label}-${index}`} className="flex min-w-0 items-center gap-1">
              {index > 0 ? <ChevronRight className="size-3.5 shrink-0 text-muted-foreground/60" aria-hidden /> : null}
              {item.href && !isLast ? (
                <Link href={item.href} className="truncate hover:text-foreground hover:underline hover:underline-offset-4">
                  {item.label}
                </Link>
              ) : (
                <span className="truncate font-medium text-foreground" aria-current={isLast ? "page" : undefined}>
                  {item.label}
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
