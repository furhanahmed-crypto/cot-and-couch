"use client";

import { useState } from "react";
import { deleteLeadAction } from "@/app/admin/leads/actions";
import { RowActions, type RowAction } from "@/components/admin/common/row-actions";
import { ConfirmationModal } from "@/components/ui/confirmation-modal";
import { useActionToast } from "@/hooks/use-action-toast";
import { useUrlParams } from "@/hooks/use-url-params";

type LeadRowActionsProps = { leadId: string; name: string; canDelete: boolean };

/** "…" menu: open the sheet, and Delete for admins. */
export function LeadRowActions({ leadId, name, canDelete }: LeadRowActionsProps) {
  const { setParams } = useUrlParams();
  const [confirmDelete, setConfirmDelete] = useState(false);
  const { run, isPending } = useActionToast();

  function remove() {
    run(() => deleteLeadAction(leadId), { loading: "Deleting lead…", success: "Lead deleted", error: "Could not delete the lead" }, () =>
      setConfirmDelete(false),
    );
  }

  const actions: RowAction[] = [{ label: "Open", onSelect: () => setParams({ lead: leadId }, { keepPage: true }) }];
  if (canDelete) actions.push({ label: "Delete", onSelect: () => setConfirmDelete(true), isDestructive: true });

  return (
    <>
      <RowActions label={name} actions={actions} />
      <ConfirmationModal
        open={confirmDelete}
        onOpenChange={setConfirmDelete}
        title={`Delete ${name}?`}
        description="The lead and its activity are removed. Their account and orders stay. This cannot be undone."
        confirmLabel="Delete lead"
        pending={isPending}
        onConfirm={remove}
      />
    </>
  );
}
