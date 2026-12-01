import { Palette } from "lucide-react";
import { DirectoryTable, type DirectoryColumn } from "@/components/admin/common/directory-table";
import { EmptyState } from "@/components/admin/common/empty-state";
import { StatusBadge } from "@/components/admin/common/status-badge";
import type { ColourAdminRow } from "@/types/admin-catalogue";
import { AddColourButton } from "./add-colour-button";
import { ColourRowActions } from "./colour-row-actions";

const COLUMNS: DirectoryColumn<ColourAdminRow>[] = [
  {
    key: "name",
    header: "Colour",
    cell: (colour) => (
      <span className="flex items-center gap-3 font-medium">
        <span className="size-6 shrink-0 rounded-full ring-1 ring-border" style={{ backgroundColor: colour.hex }} aria-hidden />
        {colour.name}
      </span>
    ),
  },
  { key: "hex", header: "Code", hideBelow: "sm", cell: (colour) => <span className="font-mono text-xs uppercase text-muted-foreground">{colour.hex}</span> },
  { key: "products", header: "Products", align: "right", cell: (colour) => colour.productCount },
  {
    key: "status",
    header: "Status",
    cell: (colour) => <StatusBadge label={colour.isActive ? "Active" : "Inactive"} tone={colour.isActive ? "strong" : "neutral"} />,
  },
];

/** Wood finishes / fabric colours. Shown only on categories whose variants have a colour (today: Cots). */
export function ColoursTab({ colours }: { colours: ColourAdminRow[] }) {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground">The finishes customers pick on the product page.</p>
        <AddColourButton />
      </div>
      <DirectoryTable
        columns={COLUMNS}
        rows={colours}
        getRowKey={(colour) => colour.id}
        actions={(colour) => <ColourRowActions colour={colour} />}
        label="Colours"
        emptyState={<EmptyState icon={Palette} title="No colours yet" description="Add the finishes your products come in." />}
      />
    </div>
  );
}
