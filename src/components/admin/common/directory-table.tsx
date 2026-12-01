import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export type DirectoryColumn<T> = {
  key: string;
  /** Column title. Leave empty for a narrow column such as a thumbnail. */
  header: string;
  cell: (row: T) => ReactNode;
  /** Numbers, money and dates read best right-aligned. */
  align?: "left" | "right" | "center";
  /** Takes the spare width. Defaults to the first column with a header (usually the name). */
  isPrimary?: boolean;
  /** Hide the column on smaller screens to keep the table readable. */
  hideBelow?: "sm" | "md" | "lg";
  className?: string;
};

type DirectoryTableProps<T> = {
  columns: DirectoryColumn<T>[];
  rows: T[];
  getRowKey: (row: T) => string;
  /** Shown instead of the table when there are no rows. */
  emptyState: ReactNode;
  /** Optional "…" menu at the end of each row (a RowActions or a component that renders one). */
  actions?: (row: T) => ReactNode;
  /** Screen-reader name of the table, e.g. "Products". */
  label?: string;
};

const HIDE_BELOW = { sm: "max-sm:hidden", md: "max-md:hidden", lg: "max-lg:hidden" } as const;
const ALIGN = { left: "text-left", right: "text-right", center: "text-center" } as const;

function columnClass<T>(column: DirectoryColumn<T>, isPrimary: boolean): string {
  return cn(
    "px-4",
    ALIGN[column.align ?? "left"],
    // The primary column stretches; every other column shrinks to its content.
    isPrimary ? "w-full min-w-48" : "w-px whitespace-nowrap",
    column.hideBelow && HIDE_BELOW[column.hideBelow],
    column.className,
  );
}

/**
 * The one table used by every admin list. Columns size themselves: the primary column
 * takes the free space, the rest fit their content. Sorting, filters and paging come from
 * the URL and the server query, so this stays a plain component.
 */
export function DirectoryTable<T>({ columns, rows, getRowKey, emptyState, actions, label }: DirectoryTableProps<T>) {
  if (!rows.length) return <>{emptyState}</>;
  const primaryKey = (columns.find((column) => column.isPrimary) ?? columns.find((column) => column.header) ?? columns[0])?.key;

  return (
    <div className="relative overflow-x-auto rounded-xl bg-card ring-1 ring-border/70">
      <table className="w-full table-auto border-collapse text-sm" aria-label={label}>
        <thead>
          <tr className="border-b border-border/70 bg-muted/50">
            {columns.map((column) => (
              <th
                key={column.key}
                scope="col"
                className={cn("h-11 text-xs font-medium uppercase tracking-wider text-muted-foreground", columnClass(column, column.key === primaryKey))}
              >
                {column.header || <span className="sr-only">{column.key}</span>}
              </th>
            ))}
            {actions ? (
              <th scope="col" className="w-px px-2">
                <span className="sr-only">Actions</span>
              </th>
            ) : null}
          </tr>
        </thead>
        <tbody className="divide-y divide-border/60">
          {rows.map((row) => (
            <tr key={getRowKey(row)} className="transition-colors hover:bg-muted/30 has-aria-expanded:bg-muted/30">
              {columns.map((column) => (
                <td
                  key={column.key}
                  className={cn("py-3 align-middle", columnClass(column, column.key === primaryKey), column.align === "right" && "tabular-nums")}
                >
                  {column.cell(row)}
                </td>
              ))}
              {actions ? <td className="w-px py-2 pr-3 pl-1 text-right align-middle">{actions(row)}</td> : null}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
