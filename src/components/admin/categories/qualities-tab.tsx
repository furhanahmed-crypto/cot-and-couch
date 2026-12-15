"use client";

import { useState } from "react";
import Link from "next/link";
import { Award } from "lucide-react";
import { deleteQualityAction } from "@/app/admin/categories/actions";
import { AddButton } from "@/components/admin/common/add-button";
import { DirectoryTable, type DirectoryColumn } from "@/components/admin/common/directory-table";
import { EmptyState } from "@/components/admin/common/empty-state";
import { RowActions } from "@/components/admin/common/row-actions";
import { StatusBadge } from "@/components/admin/common/status-badge";
import { ConfirmationModal } from "@/components/ui/confirmation-modal";
import { getQualityAxisLabel, getQualityAxisLabelPlural } from "@/constants/categories";
import { ROUTES } from "@/constants/routes";
import { useActionToast } from "@/hooks/use-action-toast";
import type { QualityAdminRow } from "@/types/admin-catalogue";
import { QualityFormDialog } from "./quality-form-dialog";

function QualityRowActions({
  quality,
  axisLabel,
  axisPlural,
}: {
  quality: QualityAdminRow;
  axisLabel: string;
  axisPlural: string;
}) {
  const [isEditing, setIsEditing] = useState(false);
  const [isConfirmingDelete, setIsConfirmingDelete] = useState(false);
  const { run, isPending } = useActionToast();

  function remove() {
    run(
      () => deleteQualityAction(quality.id),
      { loading: `Deleting ${axisLabel.toLowerCase()}…`, success: `${axisLabel} deleted`, error: `Could not delete the ${axisLabel.toLowerCase()}` },
      () => setIsConfirmingDelete(false),
    );
  }

  return (
    <>
      <RowActions
        label={quality.name}
        actions={[
          { label: "Edit", onSelect: () => setIsEditing(true) },
          { label: "View products", href: ROUTES.admin.productsIn({ category: quality.categoryId, quality: quality.id }) },
          { label: "Delete", onSelect: () => setIsConfirmingDelete(true), isDestructive: true },
        ]}
      />
      <QualityFormDialog key={`${quality.id}-${isEditing}`} open={isEditing} onOpenChange={setIsEditing} categoryId={quality.categoryId} quality={quality} axisLabel={axisLabel} />
      <ConfirmationModal
        open={isConfirmingDelete}
        onOpenChange={setIsConfirmingDelete}
        title={`Delete ${quality.name}?`}
        description={`Its add-on prices are deleted too. ${axisPlural} used by products cannot be deleted; switch Active off instead. This cannot be undone.`}
        confirmLabel="Delete"
        pending={isPending}
        onConfirm={remove}
      />
    </>
  );
}

export function QualitiesTab({
  categoryId,
  categorySlug,
  qualities,
}: {
  categoryId: string;
  categorySlug: string;
  qualities: QualityAdminRow[];
}) {
  const axisLabel = getQualityAxisLabel(categorySlug);
  const axisPlural = getQualityAxisLabelPlural(categorySlug);
  const columns: DirectoryColumn<QualityAdminRow>[] = [
    {
      key: "name",
      header: axisLabel,
      cell: (quality) => (
        <span className="font-medium">
          {quality.name}
          {quality.description ? <span className="block max-w-md truncate text-xs font-normal text-muted-foreground">{quality.description}</span> : null}
        </span>
      ),
    },
    { key: "warranty", header: "Warranty", cell: (quality) => (quality.warrantyYears ? `${quality.warrantyYears} years` : "—") },
    {
      key: "products",
      header: "Products",
      align: "right",
      cell: (quality) => (
        <Link
          href={ROUTES.admin.productsIn({ category: quality.categoryId, quality: quality.id })}
          className="hover:underline hover:underline-offset-4"
          aria-label={`${quality.productCount} products for ${quality.name}`}
        >
          {quality.productCount}
        </Link>
      ),
    },
    {
      key: "status",
      header: "Status",
      cell: (quality) => <StatusBadge label={quality.isActive ? "Active" : "Inactive"} tone={quality.isActive ? "strong" : "neutral"} />,
    },
  ];

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <AddButton
          label={`Add ${axisLabel.toLowerCase()}`}
          variant="outline"
          renderDialog={(open, onOpenChange) => (
            <QualityFormDialog open={open} onOpenChange={onOpenChange} categoryId={categoryId} axisLabel={axisLabel} />
          )}
        />
      </div>
      <DirectoryTable
        actions={(quality) => <QualityRowActions quality={quality} axisLabel={axisLabel} axisPlural={axisPlural} />}
        columns={columns}
        rows={qualities}
        getRowKey={(quality) => quality.id}
        emptyState={
          <EmptyState
            icon={Award}
            title={`No ${axisPlural.toLowerCase()}`}
            description={`This category has no ${axisPlural.toLowerCase()}. Mattresses do not need them.`}
          />
        }
      />
    </div>
  );
}
