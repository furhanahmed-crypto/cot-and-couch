"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronRight, Tag } from "lucide-react";
import { deleteBrandAction } from "@/app/admin/categories/brand-actions";
import { AddButton } from "@/components/admin/common/add-button";
import { DirectoryTable, type DirectoryColumn } from "@/components/admin/common/directory-table";
import { EmptyState } from "@/components/admin/common/empty-state";
import { RowActions } from "@/components/admin/common/row-actions";
import { StatusBadge } from "@/components/admin/common/status-badge";
import { ConfirmationModal } from "@/components/ui/confirmation-modal";
import { ROUTES } from "@/constants/routes";
import { useActionToast } from "@/hooks/use-action-toast";
import type { BrandAdminRow } from "@/types/admin-catalogue";
import { BrandFormDialog } from "./brand-form-dialog";

function BrandRowActions({ brand }: { brand: BrandAdminRow }) {
  const [isEditing, setIsEditing] = useState(false);
  const [isConfirmingDelete, setIsConfirmingDelete] = useState(false);
  const { run, isPending } = useActionToast();

  function remove() {
    run(
      () => deleteBrandAction(brand.id),
      { loading: "Deleting brand…", success: "Brand deleted", error: "Could not delete the brand" },
      () => setIsConfirmingDelete(false),
    );
  }

  return (
    <>
      <RowActions
        label={brand.name}
        actions={[
          { label: "Edit", onSelect: () => setIsEditing(true) },
          { label: "View products", href: ROUTES.admin.productsIn({ category: brand.categoryId, brand: brand.id }) },
          { label: "Delete", onSelect: () => setIsConfirmingDelete(true), isDestructive: true },
        ]}
      />
      <BrandFormDialog key={`${brand.id}-${isEditing}`} open={isEditing} onOpenChange={setIsEditing} categoryId={brand.categoryId} brand={brand} />
      <ConfirmationModal
        open={isConfirmingDelete}
        onOpenChange={setIsConfirmingDelete}
        title={`Delete ${brand.name}?`}
        description="Brands with products cannot be deleted; switch Active off instead. This cannot be undone."
        confirmLabel="Delete"
        pending={isPending}
        onConfirm={remove}
      />
    </>
  );
}

const COLUMNS: DirectoryColumn<BrandAdminRow>[] = [
  {
    key: "name",
    header: "Brand",
    cell: (brand) => (
      <Link
        href={ROUTES.admin.productsIn({ category: brand.categoryId, brand: brand.id })}
        className="group inline-flex items-center gap-1 font-medium hover:underline hover:underline-offset-4"
      >
        {brand.name}
        <ChevronRight className="size-3.5 text-muted-foreground transition-transform group-hover:translate-x-0.5" aria-hidden />
      </Link>
    ),
  },
  {
    key: "products",
    header: "Products",
    align: "right",
    cell: (brand) => (
      <Link
        href={ROUTES.admin.productsIn({ category: brand.categoryId, brand: brand.id })}
        className="hover:underline hover:underline-offset-4"
        aria-label={`${brand.productCount} products for ${brand.name}`}
      >
        {brand.productCount}
      </Link>
    ),
  },
  {
    key: "status",
    header: "Status",
    cell: (brand) => <StatusBadge label={brand.isActive ? "Active" : "Inactive"} tone={brand.isActive ? "strong" : "neutral"} />,
  },
];

export function BrandsTab({ categoryId, brands }: { categoryId: string; brands: BrandAdminRow[] }) {
  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <AddButton
          label="Add brand"
          variant="outline"
          renderDialog={(open, onOpenChange) => <BrandFormDialog open={open} onOpenChange={onOpenChange} categoryId={categoryId} />}
        />
      </div>
      <DirectoryTable
        actions={(brand) => <BrandRowActions brand={brand} />}
        columns={COLUMNS}
        rows={brands}
        getRowKey={(brand) => brand.id}
        emptyState={<EmptyState icon={Tag} title="No brands" description="Only categories sold by brand (like mattresses) need brands." />}
      />
    </div>
  );
}
