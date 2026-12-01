import { Suspense } from "react";
import { connection } from "next/server";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { MessageCircle, ShoppingCart } from "lucide-react";
import { CartClearButton } from "@/components/shop/cart-clear-button";
import { CartLineCard } from "@/components/shop/cart-line-card";
import { ShopEmptyState } from "@/components/shop/shop-empty-state";
import { SHOP_PAGE_CLASS, ShopPageHeader } from "@/components/shop/shop-page-header";
import { ShortlistPageSkeleton } from "@/components/shop/shop-page-skeletons";
import { buttonVariants } from "@/components/ui/button";
import { BRAND } from "@/constants/brand";
import { ROUTES } from "@/constants/routes";
import { formatPrice } from "@/lib/format";
import { cn } from "@/lib/utils";
import { getCurrentProfile } from "@/lib/auth/profile";
import { getCartSubtotal, listCartLines } from "@/services/cart/queries";
import { getStoreInfo } from "@/services/settings/queries";

export const metadata: Metadata = { title: "Cart" };

const plural = (count: number, word: string) => `${count} ${word}${count === 1 ? "" : "s"}`;

async function CartContent() {
  await connection();
  const profile = await getCurrentProfile();
  if (!profile) redirect(ROUTES.login);
  const [lines, storeInfo] = await Promise.all([listCartLines(profile.id), getStoreInfo()]);

  const lineCount = lines.length;
  const unitCount = lines.reduce((sum, line) => sum + line.quantity, 0);
  const subtotal = getCartSubtotal(lines);

  const whatsappText = encodeURIComponent(
    `Hi ${BRAND.name}, I'd like help with the ${plural(lineCount, "product")} in my cart.`,
  );

  return (
    <div className={SHOP_PAGE_CLASS}>
      <ShopPageHeader
        title="Cart"
        description={lineCount ? `${plural(lineCount, "product")}${unitCount !== lineCount ? ` · ${plural(unitCount, "item")}` : ""}` : undefined}
        action={lineCount > 0 ? <CartClearButton /> : null}
      />
      {lineCount === 0 ? (
        <ShopEmptyState
          icon={ShoppingCart}
          title="Your cart is empty"
          description="Choose a size and finish on any product page, then add it here."
          action={{ label: "Browse the catalogue", href: ROUTES.catalogue }}
        />
      ) : (
        <div className="grid grid-cols-[minmax(0,1fr)] gap-8 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,0.8fr)]">
          <div className="space-y-3">
            {lines.map((line) => (
              <CartLineCard key={line.id} line={line} />
            ))}
          </div>

          <aside className="h-fit space-y-4 rounded-xl bg-card p-5 ring-1 ring-border/70 lg:sticky lg:top-24">
            <h2 className="font-heading text-xl">Summary</h2>
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Subtotal</span>
              <span className="font-semibold">{formatPrice(subtotal)}</span>
            </div>
            <p className="text-sm text-muted-foreground">
              We don&apos;t take payments online. Send us your cart on WhatsApp and we&apos;ll confirm prices and delivery.
            </p>
            {storeInfo.whatsapp ? (
              <a href={`https://wa.me/${storeInfo.whatsapp}?text=${whatsappText}`} target="_blank" rel="noreferrer" className={cn(buttonVariants({ size: "lg" }), "w-full")}>
                <MessageCircle className="size-4" />
                Send cart on WhatsApp
              </a>
            ) : null}
            <Link
              href={ROUTES.catalogue}
              prefetch
              className={cn(buttonVariants({ variant: "outline" }), "w-full")}
            >
              Continue browsing
            </Link>
          </aside>
        </div>
      )}
    </div>
  );
}

export default function CartPage() {
  return (
    <Suspense fallback={<ShortlistPageSkeleton />}>
      <CartContent />
    </Suspense>
  );
}
