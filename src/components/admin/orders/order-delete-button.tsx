"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { deleteOrderAction } from "@/app/admin/orders/actions";
import { Button } from "@/components/ui/button";
import { ConfirmationModal } from "@/components/ui/confirmation-modal";
import { ROUTES } from "@/constants/routes";
import { useActionToast } from "@/hooks/use-action-toast";

/** Admin-only delete on the order detail page. */
export function OrderDeleteButton({ orderId, orderNumber }: { orderId: string; orderNumber: string }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const { run, isPending } = useActionToast();

  function remove() {
    run(
      () => deleteOrderAction(orderId),
      { loading: "Deleting order…", success: "Order deleted", error: "Could not delete the order" },
      () => {
        setOpen(false);
        router.push(ROUTES.admin.orders);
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
        title={`Delete ${orderNumber}?`}
        description="The order, its items and status history are removed. This cannot be undone."
        confirmLabel="Delete"
        pending={isPending}
        onConfirm={remove}
      />
    </>
  );
}
