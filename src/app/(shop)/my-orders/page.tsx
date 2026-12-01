import { Suspense } from "react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Package } from "lucide-react";
import { ShopEmptyState } from "@/components/shop/shop-empty-state";
import { ShopPageHeader } from "@/components/shop/shop-page-header";
import { OrdersPageSkeleton } from "@/components/shop/shop-page-skeletons";
import { Badge } from "@/components/ui/badge";
import { ORDER_STATUS_LABELS } from "@/constants/orders";
import { ROUTES } from "@/constants/routes";
import { getCurrentProfile } from "@/lib/auth/profile";
import { formatDate, formatPrice } from "@/lib/format";
import { listOrdersForProfile } from "@/services/orders/queries";
import type { OrderSummary } from "@/types/shop";

export const metadata: Metadata = { title: "My orders" };

function OrderCard({ order }: { order: OrderSummary }) {
  const balance = order.subtotal - order.advancePaid;
  return (
    <article className="space-y-3 rounded-xl bg-card p-4 ring-1 ring-border/70 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="font-medium">{order.orderNumber}</p>
          <p className="text-xs text-muted-foreground">Ordered {formatDate(order.createdAt)}</p>
        </div>
        <Badge variant="outline">{ORDER_STATUS_LABELS[order.status]}</Badge>
      </div>
      <ul className="space-y-1 text-sm">
        {order.items.map((item, position) => (
          <li key={position} className="flex justify-between gap-3">
            <span>
              {item.quantity} x {item.productName}
              <span className="block text-xs text-muted-foreground">
                {[item.qualityName, item.sizeLabel, item.colourName, ...item.addonNames].filter(Boolean).join(" · ")}
              </span>
            </span>
            <span className="shrink-0">{formatPrice(item.lineTotal)}</span>
          </li>
        ))}
      </ul>
      <div className="flex flex-wrap justify-between gap-2 border-t border-border pt-3 text-sm">
        <span>Total {formatPrice(order.subtotal)}</span>
        <span className="text-muted-foreground">
          Paid {formatPrice(order.advancePaid)} · Balance {formatPrice(balance)}
        </span>
      </div>
      {order.expectedDelivery ? (
        <p className="text-xs text-muted-foreground">Expected delivery {formatDate(order.expectedDelivery)}</p>
      ) : null}
    </article>
  );
}

async function OrdersContent() {
  const profile = await getCurrentProfile();
  if (!profile) redirect(ROUTES.login);
  const orders = await listOrdersForProfile(profile.id);

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-8 md:px-6 md:py-10">
      <ShopPageHeader title="My orders" description="Orders you place at the showroom show up here." />
      {orders.length === 0 ? (
        <ShopEmptyState icon={Package} title="No orders yet" action={{ label: "Browse the catalogue", href: ROUTES.catalogue }} />
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <OrderCard key={order.id} order={order} />
          ))}
        </div>
      )}
    </div>
  );
}

export default function MyOrdersPage() {
  return (
    <Suspense fallback={<OrdersPageSkeleton />}>
      <OrdersContent />
    </Suspense>
  );
}
