import type { Metadata } from "next";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { ROUTES } from "@/constants/routes";

export const metadata: Metadata = { title: "Page not found" };

/** Shown for unknown URLs and for products or categories that are no longer in the shop. */
export default function NotFound() {
  return (
    <div className="mx-auto flex w-full max-w-md flex-1 flex-col items-center justify-center px-4 py-20 text-center">
      <p className="text-sm font-medium text-muted-foreground">404</p>
      <h1 className="mt-2 font-heading text-3xl tracking-tight md:text-4xl">We can&apos;t find that page</h1>
      <p className="mt-3 text-muted-foreground">It may have moved, or the product is no longer in the catalogue.</p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link href={ROUTES.catalogue} className={buttonVariants({ size: "lg" })}>
          Browse the catalogue
        </Link>
        <Link href={ROUTES.home} className={buttonVariants({ variant: "outline", size: "lg" })}>
          Go home
        </Link>
      </div>
    </div>
  );
}
