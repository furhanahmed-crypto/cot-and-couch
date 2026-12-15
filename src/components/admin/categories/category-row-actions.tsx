"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { deleteCategoryAction } from "@/app/admin/categories/actions";
import { RowActions } from "@/components/admin/common/row-actions";
import { ConfirmationModal } from "@/components/ui/confirmation-modal";
import { getQualityAxisLabelPlural } from "@/constants/categories";
import { ROUTES } from "@/constants/routes";
import { useActionToast } from "@/hooks/use-action-toast";
import type { CategoryAdminRow } from "@/types/admin-catalogue";

/** "…" menu on the categories list: edit tabs plus delete when the category is empty. */
export function CategoryRowActions({ category }: { category: CategoryAdminRow }) {
  const router = useRouter();
  const [isConfirmingDelete, setIsConfirmingDelete] = useState(false);
  const { run, isPending } = useActionToast();
  const qualitiesLabel = getQualityAxisLabelPlural(category.slug);

  function remove() {
    run(
      () => deleteCategoryAction(category.id),
      { loading: "Deleting category…", success: "Category deleted", error: "Could not delete the category" },
      () => {
        setIsConfirmingDelete(false);
        router.refresh();
      },
    );
  }

  return (
    <>
      <RowActions
        label={category.name}
        actions={[
          { label: "Edit details", href: ROUTES.admin.category(category.id) },
          { label: qualitiesLabel, href: ROUTES.admin.category(category.id, "qualities") },
          { label: "Brands", href: ROUTES.admin.category(category.id, "brands") },
          { label: "Add-ons", href: ROUTES.admin.category(category.id, "addons") },
          ...(category.useColour ? [{ label: "Colours", href: ROUTES.admin.category(category.id, "colours") }] : []),
          { label: "View products", href: ROUTES.admin.productsIn({ category: category.id }) },
          { label: "Delete", onSelect: () => setIsConfirmingDelete(true), isDestructive: true },
        ]}
      />
      <ConfirmationModal
        open={isConfirmingDelete}
        onOpenChange={setIsConfirmingDelete}
        title={`Delete ${category.name}?`}
        description={`Its empty ${qualitiesLabel.toLowerCase()}, brands and add-ons are removed too. Categories with products, or the four shop categories (Mattresses, Cots, Sofas, Recliners), cannot be deleted — deactivate them instead. This cannot be undone.`}
        confirmLabel="Delete"
        pending={isPending}
        onConfirm={remove}
      />
    </>
  );
}
