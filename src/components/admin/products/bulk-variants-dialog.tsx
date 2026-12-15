"use client";

import { useState } from "react";
import { bulkCreateVariantsAction } from "@/app/admin/products/variant-actions";
import { FormDialog } from "@/components/admin/common/form-dialog";
import { FormField } from "@/components/admin/common/form-field";
import { MoneyInput } from "@/components/admin/common/money-input";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useActionToast } from "@/hooks/use-action-toast";
import { ListEditor } from "./list-editor";
import type { VariantEditorContext } from "./variants-tab";

type SizeRow = { sizeLabel: string; lengthIn: string; widthIn: string };
type PriceRow = { mrp: string; price: string };

/** Key for the single shared price when no qualities are selected. */
const NO_QUALITY = "";

const EMPTY_PRICE: PriceRow = { mrp: "", price: "" };
const EMPTY_FORM = {
  sizes: [{ sizeLabel: "", lengthIn: "", widthIn: "" }] as SizeRow[],
  qualityIds: [] as string[],
  colourIds: [] as string[],
  thicknesses: "",
  prices: { [NO_QUALITY]: { ...EMPTY_PRICE } } as Record<string, PriceRow>,
};

function toggle(ids: string[], id: string): string[] {
  return ids.includes(id) ? ids.filter((item) => item !== id) : [...ids, id];
}

function priceFor(prices: Record<string, PriceRow>, key: string): PriceRow {
  return prices[key] ?? { ...EMPTY_PRICE };
}

/** Creates every size × quality × thickness × colour that does not exist yet, with a price per quality. */
export function BulkVariantsDialog({ open, onOpenChange, context }: { open: boolean; onOpenChange: (open: boolean) => void; context: VariantEditorContext }) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const { run, isPending } = useActionToast();
  const thicknessIns = form.thicknesses.split(",").map((value) => value.trim()).filter(Boolean);
  const comboCount = form.sizes.length * Math.max(1, form.qualityIds.length) * Math.max(1, form.colourIds.length) * Math.max(1, thicknessIns.length);
  const qualities = context.qualities.filter((quality) => quality.isActive);
  const colours = context.colours.filter((colour) => colour.isActive);
  const pricedQualities = form.qualityIds.length
    ? qualities.filter((quality) => form.qualityIds.includes(quality.id))
    : [{ id: NO_QUALITY, name: "All combinations" }];

  function setQualityIds(qualityIds: string[]) {
    const prices = { ...form.prices };
    if (!qualityIds.length) {
      prices[NO_QUALITY] = priceFor(prices, NO_QUALITY);
    } else {
      delete prices[NO_QUALITY];
      for (const id of qualityIds) prices[id] = priceFor(prices, id);
      for (const key of Object.keys(prices)) {
        if (key !== NO_QUALITY && !qualityIds.includes(key)) delete prices[key];
      }
    }
    setForm({ ...form, qualityIds, prices });
  }

  function setPrice(qualityId: string, changes: Partial<PriceRow>) {
    setForm({
      ...form,
      prices: { ...form.prices, [qualityId]: { ...priceFor(form.prices, qualityId), ...changes } },
    });
  }

  function save() {
    const qualityPrices = form.qualityIds.length
      ? form.qualityIds.map((qualityId) => ({ qualityId, ...priceFor(form.prices, qualityId) }))
      : [{ qualityId: NO_QUALITY, ...priceFor(form.prices, NO_QUALITY) }];
    const input = {
      productId: context.productId,
      sizes: form.sizes,
      qualityIds: form.qualityIds,
      colourIds: form.colourIds,
      thicknessIns,
      qualityPrices,
    };
    run(
      () => bulkCreateVariantsAction(input),
      { loading: "Adding variants…", success: "Variants added", error: "Could not add the variants" },
      () => {
        onOpenChange(false);
        setForm(EMPTY_FORM);
      },
      setErrors,
    );
  }

  return (
    <FormDialog open={open} onOpenChange={onOpenChange} title="Add many variants" description={`${comboCount} combinations. Ones that already exist are skipped.`} submitLabel="Add variants" isPending={isPending} onSubmit={save}>
      <fieldset className="space-y-2">
        <legend className="mb-2 text-sm font-medium">Sizes</legend>
        <ListEditor
          items={form.sizes}
          onChange={(sizes) => setForm({ ...form, sizes })}
          newItem={() => ({ sizeLabel: "", lengthIn: "", widthIn: "" })}
          addLabel="Add size"
          renderItem={(size, update, position) => (
            <div className="grid grid-cols-[1fr_5rem_5rem] gap-2">
              <Input aria-label={`Size ${position + 1}`} placeholder="Size, e.g. King" value={size.sizeLabel} onChange={(event) => update({ ...size, sizeLabel: event.target.value })} />
              {context.fields.dimensions ? <Input aria-label="Length in inches" placeholder="L in" type="number" value={size.lengthIn} onChange={(event) => update({ ...size, lengthIn: event.target.value })} /> : <span />}
              {context.fields.dimensions ? <Input aria-label="Width in inches" placeholder="W in" type="number" value={size.widthIn} onChange={(event) => update({ ...size, widthIn: event.target.value })} /> : <span />}
            </div>
          )}
        />
        {errors.sizes ? <p className="text-xs text-destructive">{errors.sizes}</p> : null}
      </fieldset>
      {[
        { title: "Qualities", items: qualities, field: "qualityIds" as const },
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
        <FormField id="bulk-thickness" label="Thicknesses (in)" help="Separate with commas, e.g. 6, 8">
          <Input id="bulk-thickness" value={form.thicknesses} onChange={(event) => setForm({ ...form, thicknesses: event.target.value })} />
        </FormField>
      ) : null}
      <fieldset className="space-y-3">
        <legend className="text-sm font-medium">Prices</legend>
        <p className="text-xs text-muted-foreground">
          {form.qualityIds.length ? "Each selected quality gets its own MRP and selling price." : "One MRP and price for every combination."}
        </p>
        <div className="space-y-3">
          {pricedQualities.map((quality, index) => {
            const row = priceFor(form.prices, quality.id);
            return (
              <div key={quality.id} className="rounded-xl border border-border/70 bg-muted/30 p-3">
                <p className="mb-3 text-sm font-medium">{quality.name}</p>
                <div className="grid grid-cols-2 gap-3">
                  <FormField id={`bulk-mrp-${quality.id || "all"}`} label="MRP" error={errors[`qualityPrices.${index}.mrp`]}>
                    <MoneyInput id={`bulk-mrp-${quality.id || "all"}`} value={row.mrp} onValueChange={(mrp) => setPrice(quality.id, { mrp })} />
                  </FormField>
                  <FormField id={`bulk-price-${quality.id || "all"}`} label="Price" error={errors[`qualityPrices.${index}.price`]}>
                    <MoneyInput id={`bulk-price-${quality.id || "all"}`} value={row.price} onValueChange={(price) => setPrice(quality.id, { price })} />
                  </FormField>
                </div>
              </div>
            );
          })}
        </div>
        {errors.qualityPrices ? <p className="text-xs text-destructive">{errors.qualityPrices}</p> : null}
      </fieldset>
    </FormDialog>
  );
}
