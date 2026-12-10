"use client";

import { useState } from "react";
import { updateCategoryAction } from "@/app/admin/categories/actions";
import { ActiveSwitchField } from "@/components/admin/common/active-switch-field";
import { FormField } from "@/components/admin/common/form-field";
import { SaveBar } from "@/components/admin/common/save-bar";
import { Input } from "@/components/ui/input";
import { useActionToast } from "@/hooks/use-action-toast";
import type { CategoryAdminRow } from "@/types/admin-catalogue";
import { CategoryDeleteButton } from "./category-delete-button";
import { VariantFieldToggles } from "./variant-field-toggles";

function toForm(category: CategoryAdminRow) {
  return {
    name: category.name,
    isActive: category.isActive,
    sortPriority: String(category.sortPriority),
    useDimensions: category.useDimensions,
    useThickness: category.useThickness,
    useSeats: category.useSeats,
    useColour: category.useColour,
  };
}

export function CategoryDetailsForm({ category }: { category: CategoryAdminRow }) {
  const [saved, setSaved] = useState(() => toForm(category));
  const [form, setForm] = useState(saved);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const { run, isPending } = useActionToast();
  const isDirty = JSON.stringify(form) !== JSON.stringify(saved);

  function save() {
    run(
      () => updateCategoryAction(category.id, form),
      { loading: "Saving category…", success: "Category saved", error: "Could not save the category" },
      () => {
        setSaved(form);
        setErrors({});
      },
      setErrors,
    );
  }

  return (
    <div className="max-w-2xl space-y-4">
      <FormField id="category-name" label="Name" help="The shop shows Cots as “Beds”. Renaming does not change the category URL." error={errors.name}>
        <Input id="category-name" value={form.name} aria-invalid={Boolean(errors.name)} onChange={(event) => setForm({ ...form, name: event.target.value })} />
      </FormField>
      <FormField id="category-sort-priority" label="Sort priority" help="Lower numbers show first in the shop menu." error={errors.sortPriority}>
        <Input id="category-sort-priority" type="number" min={0} value={form.sortPriority} onChange={(event) => setForm({ ...form, sortPriority: event.target.value })} />
      </FormField>
      <ActiveSwitchField
        id="category-active"
        label="Active"
        help="Inactive categories and their products are hidden in the shop."
        checked={form.isActive}
        onCheckedChange={(isActive) => setForm({ ...form, isActive })}
      />
      <VariantFieldToggles
        value={{
          useDimensions: form.useDimensions,
          useThickness: form.useThickness,
          useSeats: form.useSeats,
          useColour: form.useColour,
        }}
        onChange={(fields) => setForm({ ...form, ...fields })}
      />
      <SaveBar isDirty={isDirty} isPending={isPending} onSave={save} onReset={() => setForm(saved)} />
      <div className="border-t border-border pt-4">
        <CategoryDeleteButton categoryId={category.id} name={category.name} />
      </div>
    </div>
  );
}
