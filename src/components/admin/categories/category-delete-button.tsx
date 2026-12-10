"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { deleteCategoryAction } from "@/app/admin/categories/actions";
import { Button } from "@/components/ui/button";
import { ConfirmationModal } from "@/components/ui/confirmation-modal";
import { ROUTES } from "@/constants/routes";
import { useActionToast } from "@/hooks/use-action-toast";

/** Destructive delete on the category Details tab (same rules as the list menu). */
export function CategoryDeleteButton({ categoryId, name }: { categoryId: string; name: string }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const { run, isPending } = useActionToast();

  function remove() {
    run(
      () => deleteCategoryAction(categoryId),
      { loading: "Deleting category…", success: "Category deleted", error: "Could not delete the category" },
      () => {
        setOpen(false);
        router.push(ROUTES.admin.categories);
      },
    );
  }

  return (
    <>
      <Button type="button" variant="outline" className="text-destructive" onClick={() => setOpen(true)}>
        Delete category
      </Button>
      <ConfirmationModal
        open={open}
        onOpenChange={setOpen}
        title={`Delete ${name}?`}
        description="Its empty qualities, brands and add-ons are removed too. Categories with products, or the four shop categories (Mattresses, Cots, Sofas, Recliners), cannot be deleted — deactivate them instead. This cannot be undone."
        confirmLabel="Delete"
        pending={isPending}
        onConfirm={remove}
      />
    </>
  );
}
