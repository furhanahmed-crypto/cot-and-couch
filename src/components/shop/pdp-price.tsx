import { discountPercent, formatPrice } from "@/lib/format";

type PdpPriceProps = { price: number; mrp: number | null; addonTotal: number };

/** Selling price (with chosen add-ons), MRP and saving for the selected option. */
export function PdpPrice({ price, mrp, addonTotal }: PdpPriceProps) {
  const hasDiscount = mrp !== null && mrp > price;
  return (
    <div className="space-y-1">
      <p className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <span className="text-3xl font-semibold tracking-tight">{formatPrice(price + addonTotal)}</span>
        {hasDiscount ? (
          <>
            <span className="text-base text-muted-foreground line-through">{formatPrice(mrp + addonTotal)}</span>
            <span className="rounded-full bg-secondary px-2 py-0.5 text-xs font-medium">Save {discountPercent(mrp, price)}%</span>
          </>
        ) : null}
      </p>
      {addonTotal > 0 ? <p className="text-xs text-muted-foreground">Includes {formatPrice(addonTotal)} in add-ons</p> : null}
    </div>
  );
}
