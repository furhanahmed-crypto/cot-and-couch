import { AdminBreadcrumbs } from "@/components/admin/common/admin-breadcrumbs";
import { AdminPageHeader } from "@/components/admin/common/admin-page-header";
import { NewOrderForm } from "@/components/admin/orders/new-order-form";
import { ROUTES } from "@/constants/routes";
import { requireStaffPage } from "@/services/auth/require-staff";
import { listPublishedProductOptions } from "@/services/products/filter-options";

export default async function NewOrderPage() {
  await requireStaffPage();
  const products = await listPublishedProductOptions();

  return (
    <div className="space-y-6">
      <AdminBreadcrumbs items={[{ label: "Orders", href: ROUTES.admin.orders }, { label: "New order" }]} />
      <AdminPageHeader title="New order" description="Record a showroom sale. Prices come from the catalogue." />
      <NewOrderForm products={products} />
    </div>
  );
}
