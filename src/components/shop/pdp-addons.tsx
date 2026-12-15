"use client";

import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { formatPrice } from "@/lib/format";
import { getAddonUnitPrice } from "@/lib/pricing";
import type { AddonOption, VariantOption } from "@/types/catalogue";

type PdpAddonsProps = {
  legend: string;
  /** Add-ons offered for the selected variant. */
  addons: AddonOption[];
  variant: VariantOption;
  selectedIds: string[];
  onToggle: (addonId: string) => void;
};

export function PdpAddons({ legend, addons, variant, selectedIds, onToggle }: PdpAddonsProps) {
  if (!addons.length) return null;

  return (
    <fieldset className="space-y-2">
      <legend className="mb-2 text-sm font-medium">{legend}</legend>
      {addons.map((addon) => (
        <Label
          key={addon.id}
          className="flex cursor-pointer items-center justify-between gap-3 rounded-lg border border-border px-3 py-2 font-normal"
        >
          <span className="flex items-center gap-2">
            <Checkbox checked={selectedIds.includes(addon.id)} onCheckedChange={() => onToggle(addon.id)} />
            {addon.name}
          </span>
          <span className="text-right text-sm">+ {formatPrice(getAddonUnitPrice(addon, variant) ?? 0)}</span>
        </Label>
      ))}
    </fieldset>
  );
}
