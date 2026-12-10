"use client";

import { useState } from "react";
import { createCategoryAction } from "@/app/admin/categories/actions";
import { ActiveSwitchField } from "@/components/admin/common/active-switch-field";
import { FormDialog } from "@/components/admin/common/form-dialog";
import { FormField } from "@/components/admin/common/form-field";
import { Input } from "@/components/ui/input";
import { useActionToast } from "@/hooks/use-action-toast";
import { VariantFieldToggles } from "./variant-field-toggles";

const NEW_CATEGORY = {
  name: "",
  isActive: true,
  sortPriority: "0",
  useDimensions: false,
  useThickness: false,
  useSeats: false,
  useColour: false,
};

type CategoryFormDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

export function CategoryFormDialog({ open, onOpenChange }: CategoryFormDialogProps) {
  const [form, setForm] = useState(NEW_CATEGORY);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const { run, isPending } = useActionToast();

  function save() {
    run(
      () => createCategoryAction(form),
      { loading: "Adding category…", success: "Category added", error: "Could not add the category" },
      () => {
        setErrors({});
        onOpenChange(false);
        setForm(NEW_CATEGORY);
      },
      setErrors,
    );
  }

  return (
    <FormDialog
      open={open}
      onOpenChange={onOpenChange}
      title="Add category"
      description="Turn on only the variant options this category needs. Nothing is selected by default."
      submitLabel="Add category"
      isPending={isPending}
      onSubmit={save}
    >
      <FormField id="category-name" label="Name" help="The shop URL is built from this name automatically." error={errors.name}>
        <Input
          id="category-name"
          value={form.name}
          aria-invalid={Boolean(errors.name)}
          onChange={(event) => setForm({ ...form, name: event.target.value })}
        />
      </FormField>
      <FormField id="category-sort-priority" label="Sort priority" help="Lower numbers show first." error={errors.sortPriority}>
        <Input
          id="category-sort-priority"
          type="number"
          min={0}
          value={form.sortPriority}
          onChange={(event) => setForm({ ...form, sortPriority: event.target.value })}
        />
      </FormField>
      <ActiveSwitchField
        id="category-active"
        label="Active"
        help="Inactive categories are hidden in the shop."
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
    </FormDialog>
  );
}
