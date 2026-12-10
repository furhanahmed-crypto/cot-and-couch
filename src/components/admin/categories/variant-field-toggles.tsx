"use client";

import { ActiveSwitchField } from "@/components/admin/common/active-switch-field";

export type VariantFieldForm = {
  useDimensions: boolean;
  useThickness: boolean;
  useSeats: boolean;
  useColour: boolean;
};

type VariantFieldTogglesProps = {
  value: VariantFieldForm;
  onChange: (next: VariantFieldForm) => void;
};

/** Admin toggles for which optional axes products in this category may use. */
export function VariantFieldToggles({ value, onChange }: VariantFieldTogglesProps) {
  function setFlag(key: keyof VariantFieldForm, checked: boolean) {
    onChange({ ...value, [key]: checked });
  }

  return (
    <fieldset className="space-y-3 rounded-lg border border-border p-4">
      <legend className="px-1 text-sm font-medium">Variant fields</legend>
      <p className="text-xs text-muted-foreground">
        Choose which options appear when staff add sizes and prices. Size name (e.g. King, 3-Seater) is always available. Leave all off for type-only categories like recliners.
      </p>
      <ActiveSwitchField
        id="category-use-dimensions"
        label="Dimensions (L × W inches)"
        help="Mattress and cot sizes that need length and width."
        checked={value.useDimensions}
        onCheckedChange={(checked) => setFlag("useDimensions", checked)}
      />
      <ActiveSwitchField
        id="category-use-thickness"
        label="Thickness"
        help="Mattress thickness in inches."
        checked={value.useThickness}
        onCheckedChange={(checked) => setFlag("useThickness", checked)}
      />
      <ActiveSwitchField
        id="category-use-seats"
        label="Seats"
        help="Sofa seat count (and per-seat pricing helpers)."
        checked={value.useSeats}
        onCheckedChange={(checked) => setFlag("useSeats", checked)}
      />
      <ActiveSwitchField
        id="category-use-colour"
        label="Colour"
        help="Wood or fabric colour on variants. Also shows the Colours tab for this category."
        checked={value.useColour}
        onCheckedChange={(checked) => setFlag("useColour", checked)}
      />
    </fieldset>
  );
}
