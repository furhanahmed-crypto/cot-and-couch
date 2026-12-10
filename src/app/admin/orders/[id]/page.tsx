import Link from "next/link";
import { notFound } from "next/navigation";
import { ReceiptText, UserRound } from "lucide-react";
import { AdminBreadcrumbs } from "@/components/admin/common/admin-breadcrumbs";
import { AdminPageHeader } from "@/components/admin/common/admin-page-header";
import { SectionCard } from "@/components/admin/common/section-card";
import { StatusBadge } from "@/components/admin/common/status-badge";
import { OrderDeleteButton } from "@/components/admin/orders/order-delete-button";
import { OrderDetailsForm } from "@/components/admin/orders/order-details-form";
import { OrderItemsCard } from "@/components/admin/orders/order-items-card";
import { OrderStatusCard } from "@/components/admin/orders/order-status-card";
import { OrderTimeline } from "@/components/admin/orders/order-timeline";
import { ORDER_STATUS_LABELS, ORDER_STATUS_TONES } from "@/constants/orders";
import { buttonVariants } from "@/components/ui/button";
import { ROUTES } from "@/constants/routes";
import { formatDate, formatPhone } from "@/lib/format";
import { isAdmin, requireStaffPage } from "@/services/auth/require-staff";
import { getOrderForAdmin } from "@/services/orders/admin-queries";
import { idSchema } from "@/validation/common";

export default async function OrderDetailPage({ params }: PageProps<"/admin/orders/[id]">) {
  const profile = await requireStaffPage();
  const { id } = await params;
  if (!idSchema.safeParse(id).success) notFound();
  const order = await getOrderForAdmin(id);
  if (!order) notFound();

  return (
    <div className="space-y-6">
      <AdminBreadcrumbs items={[{ label: "Orders", href: ROUTES.admin.orders }, { label: order.orderNumber }]} />
      <AdminPageHeader
        title={order.orderNumber}
        description={`Created ${formatDate(order.createdAt)}${order.salespersonName ? ` by ${order.salespersonName}` : ""}`}
        action={
          <>
            <StatusBadge label={ORDER_STATUS_LABELS[order.status]} tone={ORDER_STATUS_TONES[order.status]} />
            {isAdmin(profile) ? <OrderDeleteButton orderId={order.id} orderNumber={order.orderNumber} /> : null}
          </>
        }
      />
      <div className="grid gap-6 lg:grid-cols-[1fr_20rem]">
        <div className="space-y-6">
          <SectionCard title="Customer">
            <dl className="grid gap-3 text-sm sm:grid-cols-2">
              <div>
                <dt className="text-xs text-muted-foreground">Name</dt>
                <dd className="font-medium">{order.customerName}</dd>
              </div>
              <div>
                <dt className="text-xs text-muted-foreground">Phone</dt>
                <dd>
                  <a href={`tel:${order.customerPhone}`} className="hover:underline hover:underline-offset-4">{formatPhone(order.customerPhone)}</a>
                </dd>
              </div>
              <div className="sm:col-span-2">
                <dt className="text-xs text-muted-foreground">Address</dt>
                <dd className="whitespace-pre-line">{order.address}</dd>
              </div>
            </dl>
            {order.hasAccount ? <p className="text-xs text-muted-foreground">Linked to the customer&apos;s account: they see this order in My orders.</p> : null}
            <div className="flex flex-wrap gap-2">
              <Link href={ROUTES.admin.ordersMatching(order.customerPhone)} className={buttonVariants({ variant: "outline", size: "sm" })}>
                <ReceiptText className="size-3.5" /> Orders from this phone
              </Link>
              {order.leadId ? (
                <Link href={ROUTES.admin.lead(order.leadId)} className={buttonVariants({ variant: "outline", size: "sm" })}>
                  <UserRound className="size-3.5" /> Open lead
                </Link>
              ) : null}
            </div>
          </SectionCard>
          <OrderItemsCard order={order} />
        </div>
        <div className="space-y-6">
          <OrderStatusCard key={order.status} orderId={order.id} status={order.status} />
          <OrderDetailsForm key={JSON.stringify([order.advancePaid, order.expectedDelivery, order.deliveryPhotoUrl, order.notes])} order={order} />
          <OrderTimeline history={order.history} />
        </div>
      </div>
    </div>
  );
}
