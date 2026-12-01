import type { ReactNode } from "react";

type ShopPageHeaderProps = { title: string; description?: ReactNode; action?: ReactNode };

/** Title row used at the top of every shop page. */
export function ShopPageHeader({ title, description, action }: ShopPageHeaderProps) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3 md:mb-8">
      <div className="space-y-1">
        <h1 className="font-heading text-3xl tracking-tight md:text-4xl">{title}</h1>
        {description ? <p className="text-sm text-muted-foreground">{description}</p> : null}
      </div>
      {action}
    </div>
  );
}

/** Padding and width shared by shop pages. */
export const SHOP_PAGE_CLASS = "mx-auto w-full max-w-7xl px-4 py-8 md:px-6 md:py-10";
