import { AdminBreadcrumbs } from "@/components/admin/common/admin-breadcrumbs";
import { AdminPageHeader } from "@/components/admin/common/admin-page-header";
import { ProductBasicsForm } from "@/components/admin/products/product-basics-form";
import { ROUTES } from "@/constants/routes";
import { requireStaffPage } from "@/services/auth/require-staff";
import { getNewProductChoices } from "@/services/products/filter-options";

/** Step 1: basics. After saving, the editor opens on Variants & prices. */
export default async function NewProductPage() {
  await requireStaffPage();
  const choices = await getNewProductChoices();
  const categoryId = choices.categories[0]?.id ?? "";
  const nextSort = categoryId ? String(choices.nextSortByCategory[categoryId] ?? 1) : "1";

  return (
    <div className="space-y-6">
      <AdminBreadcrumbs items={[{ label: "Products", href: ROUTES.admin.products }, { label: "Add product" }]} />
      <AdminPageHeader title="Add product" description="Start with the basics. Variants, prices and images come next." />
      <ProductBasicsForm
        initial={{
          name: "", categoryId, brandId: "", description: "",
          status: "draft", isFeatured: false, sortPriority: nextSort,
        }}
        categories={choices.categories}
        brandsByCategory={choices.brandsByCategory}
        nextSortByCategory={choices.nextSortByCategory}
      />
    </div>
  );
}
