import Link from "next/link";
import { FolderTree } from "lucide-react";
import { AddCategoryButton } from "@/components/admin/categories/add-category-button";
import { AdminPageHeader } from "@/components/admin/common/admin-page-header";
import { DirectoryTable, type DirectoryColumn } from "@/components/admin/common/directory-table";
import { EmptyState } from "@/components/admin/common/empty-state";
import { RowActions } from "@/components/admin/common/row-actions";
import { StatusBadge } from "@/components/admin/common/status-badge";
import { getVariantFields } from "@/constants/categories";
import { ROUTES } from "@/constants/routes";
import { requireAdminPage } from "@/services/auth/require-staff";
import { listCategoriesForAdmin } from "@/services/categories/queries";
import type { CategoryAdminRow } from "@/types/admin-catalogue";

const COLUMNS: DirectoryColumn<CategoryAdminRow>[] = [
  {
    key: "name",
    header: "Category",
    cell: (category) => (
      <Link href={ROUTES.admin.category(category.id)} className="font-medium hover:underline hover:underline-offset-4">
        {category.name}
      </Link>
    ),
  },
  {
    key: "products",
    header: "Products",
    align: "right",
    cell: (category) => (
      <Link href={ROUTES.admin.productsIn({ category: category.id })} className="hover:underline hover:underline-offset-4" aria-label={`${category.productCount} products in ${category.name}`}>
        {category.productCount}
      </Link>
    ),
  },
  {
    key: "status",
    header: "Status",
    cell: (category) => <StatusBadge label={category.isActive ? "Active" : "Inactive"} tone={category.isActive ? "strong" : "neutral"} />,
  },
];

function CategoryActions(category: CategoryAdminRow) {
  return (
    <RowActions
      label={category.name}
      actions={[
        { label: "Edit details", href: ROUTES.admin.category(category.id) },
        { label: "Qualities", href: ROUTES.admin.category(category.id, "qualities") },
        { label: "Brands", href: ROUTES.admin.category(category.id, "brands") },
        { label: "Add-ons", href: ROUTES.admin.category(category.id, "addons") },
        ...(getVariantFields(category.slug).colour ? [{ label: "Colours", href: ROUTES.admin.category(category.id, "colours") }] : []),
        { label: "View products", href: ROUTES.admin.productsIn({ category: category.id }) },
      ]}
    />
  );
}

export default async function CategoriesPage() {
  await requireAdminPage();
  const categories = await listCategoriesForAdmin();

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Categories"
        description="Qualities, brands, add-ons and colours of each category."
        action={<AddCategoryButton />}
      />
      <DirectoryTable
        columns={COLUMNS}
        actions={CategoryActions}
        label="Categories"
        rows={categories}
        getRowKey={(category) => category.id}
        emptyState={
          <EmptyState
            icon={FolderTree}
            title="No categories"
            description="Add a category to start listing products for it."
          />
        }
      />
    </div>
  );
}
