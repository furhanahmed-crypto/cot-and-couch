"use client";

import { useEffect, useState } from "react";
import { bulkCreateVariantsAction } from "@/app/admin/products/variant-actions";
import { FormDialog } from "@/components/admin/common/form-dialog";
import { FormField } from "@/components/admin/common/form-field";
import { MoneyInput } from "@/components/admin/common/money-input";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { getBulkSizeDefaults, getBulkThicknessDefaults, type BulkSizeDefault } from "@/constants/bulk-variant-defaults";
import { CATEGORY_SLUGS, getQualityAxisLabelPlural } from "@/constants/categories";
import { useActionToast } from "@/hooks/use-action-toast";
import { ListEditor } from "./list-editor";
import type { VariantEditorContext } from "./variants-tab";

type SizeRow = BulkSizeDefault;
type PriceRow = { mrp: string; price: string };

const EMPTY_PRICE: PriceRow = { mrp: "", price: "" };

function comboKey(sizeLabel: string, thickness: string): string {
  return `${sizeLabel}|${thickness}`;
}

function emptyForm(categorySlug: string, useThickness: boolean) {
  return {
    sizes: getBulkSizeDefaults(categorySlug),
    qualityIds: [] as string[],
    colourIds: [] as string[],
    thicknesses: useThickness ? getBulkThicknessDefaults(categorySlug) : ([] as string[]),
    qualityPrices: {} as Record<string, PriceRow>,
    comboPrices: {} as Record<string, PriceRow>,
  };
}

function toggle(ids: string[], id: string): string[] {
  return ids.includes(id) ? ids.filter((item) => item !== id) : [...ids, id];
}

function priceFor(prices: Record<string, PriceRow>, key: string): PriceRow {
  return prices[key] ?? { ...EMPTY_PRICE };
}

/** Creates every size × quality × thickness × colour that does not exist yet. */
export function BulkVariantsDialog({ open, onOpenChange, context }: { open: boolean; onOpenChange: (open: boolean) => void; context: VariantEditorContext }) {
  const [form, setForm] = useState(() => emptyForm(context.categorySlug, context.fields.thickness));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const { run, isPending } = useActionToast();
  const thicknessIns = form.thicknesses.map((value) => value.trim()).filter(Boolean);
  const comboCount =
    form.sizes.length * Math.max(1, form.qualityIds.length) * Math.max(1, form.colourIds.length) * Math.max(1, thicknessIns.length);
  const qualities = context.qualities.filter((quality) => quality.isActive);
  const colours = context.colours.filter((colour) => colour.isActive);
  const pricedQualities = qualities.filter((quality) => form.qualityIds.includes(quality.id));
  const comboPriceRows =
    form.qualityIds.length === 0
      ? form.sizes.flatMap((size) =>
          (thicknessIns.length ? thicknessIns : [""]).map((thickness) => ({
            key: comboKey(size.sizeLabel, thickness),
            label: thickness ? `${size.sizeLabel || "Size"} · ${thickness} in` : size.sizeLabel || "Size",
            sizeLabel: size.sizeLabel,
            thickness,
          })),
        )
      : [];

  useEffect(() => {
    if (open) {
      setForm(emptyForm(context.categorySlug, context.fields.thickness));
      setErrors({});
    }
  }, [open, context.categorySlug, context.fields.thickness]);

  function setQualityIds(qualityIds: string[]) {
    const qualityPrices = { ...form.qualityPrices };
    for (const id of qualityIds) qualityPrices[id] = priceFor(qualityPrices, id);
    for (const key of Object.keys(qualityPrices)) {
      if (!qualityIds.includes(key)) delete qualityPrices[key];
    }
    setForm({ ...form, qualityIds, qualityPrices });
  }

  function setQualityPrice(qualityId: string, changes: Partial<PriceRow>) {
    setForm({
      ...form,
      qualityPrices: { ...form.qualityPrices, [qualityId]: { ...priceFor(form.qualityPrices, qualityId), ...changes } },
    });
  }

  function setComboPrice(key: string, changes: Partial<PriceRow>) {
    setForm({
      ...form,
      comboPrices: { ...form.comboPrices, [key]: { ...priceFor(form.comboPrices, key), ...changes } },
    });
  }

  function save() {
    const qualityPrices = form.qualityIds.map((qualityId) => ({ qualityId, ...priceFor(form.qualityPrices, qualityId) }));
    const comboPrices =
      form.qualityIds.length === 0
        ? comboPriceRows.map((row) => ({
            sizeLabel: row.sizeLabel,
            thicknessIn: row.thickness,
            ...priceFor(form.comboPrices, row.key),
          }))
        : [];
    const input = {
      productId: context.productId,
      sizes: form.sizes,
      qualityIds: form.qualityIds,
      colourIds: form.colourIds,
      thicknessIns,
      qualityPrices,
      comboPrices,
    };
    run(
      () => bulkCreateVariantsAction(input),
      { loading: "Adding variants…", success: "Variants added", error: "Could not add the variants" },
      () => onOpenChange(false),
      setErrors,
    );
  }

  return (
    <FormDialog open={open} onOpenChange={onOpenChange} title="Add many variants" description={`${comboCount} combinations. Ones that already exist are skipped.`} submitLabel="Add variants" isPending={isPending} onSubmit={save}>
      <fieldset className="space-y-2">
        <legend className="mb-2 text-sm font-medium">Sizes</legend>
        {context.fields.dimensions ? (
          <div className="flex gap-2 px-3">
            <div className="grid min-w-0 flex-1 grid-cols-[1fr_5rem_5rem] gap-2 text-xs font-medium text-muted-foreground">
              <span>Name</span>
              <span>Length (in)</span>
              <span>Width (in)</span>
            </div>
            {/* Matches ListEditor’s three icon-sm buttons so columns stay aligned */}
            <div className="w-[6.5rem] shrink-0" aria-hidden />
          </div>
        ) : null}
        <ListEditor
          items={form.sizes}
          onChange={(sizes) => setForm({ ...form, sizes })}
          newItem={() => ({ sizeLabel: "", lengthIn: "", widthIn: "" })}
          addLabel="Add size"
          renderItem={(size, update, position) => (
            <div className={context.fields.dimensions ? "grid grid-cols-[1fr_5rem_5rem] gap-2" : undefined}>
              <Input aria-label={`Size ${position + 1}`} placeholder="e.g. King" value={size.sizeLabel} onChange={(event) => update({ ...size, sizeLabel: event.target.value })} />
              {context.fields.dimensions ? (
                <Input aria-label="Length in inches" placeholder="72" type="number" value={size.lengthIn} onChange={(event) => update({ ...size, lengthIn: event.target.value })} />
              ) : null}
              {context.fields.dimensions ? (
                <Input aria-label="Width in inches" placeholder="36" type="number" value={size.widthIn} onChange={(event) => update({ ...size, widthIn: event.target.value })} />
              ) : null}
            </div>
          )}
        />
        {errors.sizes ? <p className="text-xs text-destructive">{errors.sizes}</p> : null}
      </fieldset>
      {[
        { title: getQualityAxisLabelPlural(context.categorySlug), items: qualities, field: "qualityIds" as const },
        { title: "Colours", items: context.fields.colour ? colours : [], field: "colourIds" as const },
      ].map((group) =>
        group.items.length ? (
          <fieldset key={group.field} className="space-y-2">
            <legend className="mb-2 text-sm font-medium">{group.title}</legend>
            <div className="grid grid-cols-2 gap-2">
              {group.items.map((item) => (
                <Label key={item.id} className="flex cursor-pointer items-center gap-2 font-normal">
                  <Checkbox
                    checked={form[group.field].includes(item.id)}
                    onCheckedChange={() =>
                      group.field === "qualityIds"
                        ? setQualityIds(toggle(form.qualityIds, item.id))
                        : setForm({ ...form, colourIds: toggle(form.colourIds, item.id) })
                    }
                  />
                  {item.name}
                </Label>
              ))}
            </div>
          </fieldset>
        ) : null,
      )}
      {context.fields.thickness ? (
        <fieldset className="space-y-2">
          <legend className="mb-2 text-sm font-medium">Thicknesses (in)</legend>
          <ListEditor
            items={form.thicknesses}
            onChange={(thicknesses) => setForm({ ...form, thicknesses })}
            newItem={() => ""}
            addLabel="Add thickness"
            renderItem={(thickness, update, position) => (
              <Input
                aria-label={`Thickness ${position + 1}`}
                type="number"
                min={1}
                placeholder="e.g. 6"
                value={thickness}
                onChange={(event) => update(event.target.value)}
              />
            )}
          />
        </fieldset>
      ) : null}
      <fieldset className="space-y-3">
        <legend className="text-sm font-medium">Prices</legend>
        <p className="text-xs text-muted-foreground">
          {form.qualityIds.length
            ? "Each selected quality gets its own MRP and selling price."
            : context.categorySlug === CATEGORY_SLUGS.mattresses
              ? "Enter MRP and price for each size and thickness. No client mattress price sheet yet — fill these before adding."
              : "Enter MRP and price for each size and thickness."}
        </p>
        <div className="space-y-3">
          {form.qualityIds.length
            ? pricedQualities.map((quality, index) => {
                const row = priceFor(form.qualityPrices, quality.id);
                return (
                  <div key={quality.id} className="rounded-xl border border-border/70 bg-muted/30 p-3">
                    <p className="mb-3 text-sm font-medium">{quality.name}</p>
                    <div className="grid grid-cols-2 gap-3">
                      <FormField id={`bulk-mrp-${quality.id}`} label="MRP" error={errors[`qualityPrices.${index}.mrp`]}>
                        <MoneyInput id={`bulk-mrp-${quality.id}`} value={row.mrp} onValueChange={(mrp) => setQualityPrice(quality.id, { mrp })} />
                      </FormField>
                      <FormField id={`bulk-price-${quality.id}`} label="Price" error={errors[`qualityPrices.${index}.price`]}>
                        <MoneyInput id={`bulk-price-${quality.id}`} value={row.price} onValueChange={(price) => setQualityPrice(quality.id, { price })} />
                      </FormField>
                    </div>
                  </div>
                );
              })
            : comboPriceRows.map((combo, index) => {
                const row = priceFor(form.comboPrices, combo.key);
                return (
                  <div key={combo.key} className="rounded-xl border border-border/70 bg-muted/30 p-3">
                    <p className="mb-3 text-sm font-medium">{combo.label}</p>
                    <div className="grid grid-cols-2 gap-3">
                      <FormField id={`bulk-combo-mrp-${index}`} label="MRP" error={errors[`comboPrices.${index}.mrp`]}>
                        <MoneyInput id={`bulk-combo-mrp-${index}`} value={row.mrp} onValueChange={(mrp) => setComboPrice(combo.key, { mrp })} />
                      </FormField>
                      <FormField id={`bulk-combo-price-${index}`} label="Price" error={errors[`comboPrices.${index}.price`]}>
                        <MoneyInput id={`bulk-combo-price-${index}`} value={row.price} onValueChange={(price) => setComboPrice(combo.key, { price })} />
                      </FormField>
                    </div>
                  </div>
                );
              })}
        </div>
        {errors.qualityPrices || errors.comboPrices ? (
          <p className="text-xs text-destructive">{errors.qualityPrices || errors.comboPrices}</p>
        ) : null}
      </fieldset>
    </FormDialog>
  );
}
