import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";

type ShopEmptyStateProps = {
  icon: LucideIcon;
  title: string;
  description?: string;
  action?: { label: string; href: string };
};

/** Shown when a list (cart, shortlist, orders, search) has nothing in it. */
export function ShopEmptyState({ icon: Icon, title, description, action }: ShopEmptyStateProps) {
  return (
    <div className="flex flex-col items-center rounded-xl border border-dashed px-6 py-14 text-center">
      <Icon className="mb-3 size-8 text-muted-foreground" aria-hidden />
      <p className="font-medium">{title}</p>
      {description ? <p className="mt-1 max-w-sm text-sm text-muted-foreground">{description}</p> : null}
      {action ? (
        <Link href={action.href} className={buttonVariants({ className: "mt-5" })}>
          {action.label}
        </Link>
      ) : null}
    </div>
  );
}
