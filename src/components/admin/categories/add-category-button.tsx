"use client";

import { AddButton } from "@/components/admin/common/add-button";
import { CategoryFormDialog } from "./category-form-dialog";

export function AddCategoryButton() {
  return (
    <AddButton
      label="Add category"
      renderDialog={(open, onOpenChange) => <CategoryFormDialog open={open} onOpenChange={onOpenChange} />}
    />
  );
}
