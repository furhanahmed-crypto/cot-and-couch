"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { deleteProductAction } from "@/app/admin/products/actions";
import { Button } from "@/components/ui/button";
import { ConfirmationModal } from "@/components/ui/confirmation-modal";
import { ROUTES } from "@/constants/routes";
import { useActionToast } from "@/hooks/use-action-toast";

/** Admin-only delete on the product editor (list already has Delete in the row menu). */
export function ProductDeleteButton({ productId, name }: { productId: string; name: string }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const { run, isPending } = useActionToast();

  function remove() {
    run(
      () => deleteProductAction(productId),
      { loading: "Deleting product…", success: "Product deleted", error: "Could not delete the product" },
      () => {
        setOpen(false);
        router.push(ROUTES.admin.products);
      },
    );
  }

  return (
    <>
      <Button type="button" variant="outline" size="sm" className="text-destructive" onClick={() => setOpen(true)}>
        Delete
      </Button>
      <ConfirmationModal
        open={open}
        onOpenChange={setOpen}
        title={`Delete ${name}?`}
        description="Its variants, images and specs are deleted too. This cannot be undone. Products in orders cannot be deleted: archive them instead."
        confirmLabel="Delete"
        pending={isPending}
        onConfirm={remove}
      />
    </>
  );
}
