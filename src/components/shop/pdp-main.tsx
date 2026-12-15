"use client";

import { useState } from "react";
import { ShoppingCart } from "lucide-react";
import { addToCartAction } from "@/app/(shop)/cart/actions";
import { PdpAddons } from "@/components/shop/pdp-addons";
import { NO_CUSTOM_SIZE, PdpCustomSize, type CustomSize } from "@/components/shop/pdp-custom-size";
import { PdpGallery } from "@/components/shop/pdp-gallery";
import { PdpNotes } from "@/components/shop/pdp-notes";
import { PdpOptions } from "@/components/shop/pdp-options";
import { PdpPrice } from "@/components/shop/pdp-price";
import { WishlistButton } from "@/components/shop/wishlist-button";
import { Button } from "@/components/ui/button";
import { isAdditionalStorage } from "@/constants/addons";
import { getCategoryNotes, getQualityAxisLabel, getSizeAxisLabel } from "@/constants/categories";
import { useActionToast } from "@/hooks/use-action-toast";
import { getAddonUnitPrice, getUnitTotal, listOfferedAddons } from "@/lib/pricing";
import { pickVariant, toChoice, type VariantAxis } from "@/lib/variant-picker";
import { useShopStore } from "@/stores/shop-store";
import type { ProductDetail } from "@/types/catalogue";

type PdpMainProps = { product: ProductDetail; initialQualityId?: string };

function toInches(value: string): number | null {
  return value.trim() === "" ? null : Number(value);
}

export function PdpMain({ product, initialQualityId }: PdpMainProps) {
  const { variants } = product;
  const [variantId, setVariantId] = useState(
    () => variants.find((variant) => variant.qualityId === initialQualityId)?.id ?? variants[0]?.id,
  );
  const [chosenAddonIds, setChosenAddonIds] = useState<string[]>([]);
  const [customSize, setCustomSize] = useState<CustomSize>(NO_CUSTOM_SIZE);
  const setCartCount = useShopStore((state) => state.setCartCount);
  const { run, isPending } = useActionToast();

  const variant = variants.find((item) => item.id === variantId) ?? variants[0];
  if (!variant) return <p className="text-muted-foreground">This product isn&apos;t available to order right now. Ask the showroom for details.</p>;

  const offeredAddons = listOfferedAddons(product.addons, variant);
  const storageAddons = offeredAddons.filter((addon) => isAdditionalStorage(addon.name));
  const otherAddons = offeredAddons.filter((addon) => !isAdditionalStorage(addon.name));
  // A chosen add-on that the new size or quality does not offer is simply dropped.
  const selectedAddons = offeredAddons.filter((addon) => chosenAddonIds.includes(addon.id));
  const addonTotal = getUnitTotal(0, selectedAddons.map((addon) => getAddonUnitPrice(addon, variant) ?? 0));
  const canCustomSize = variant.lengthIn !== null;
  const qualityTitle = getQualityAxisLabel(product.categorySlug);

  function selectOption(axis: VariantAxis, value: string) {
    const next = pickVariant(variants, { ...toChoice(variant), [axis]: value }, axis);
    if (next) setVariantId(next.id);
  }

  function toggleAddon(addonId: string) {
    setChosenAddonIds((ids) => (ids.includes(addonId) ? ids.filter((id) => id !== addonId) : [...ids, addonId]));
  }

  function addToCart() {
    const isCustom = canCustomSize && customSize.isOn;
    const input = {
      variantId: variant.id,
      addonIds: selectedAddons.map((addon) => addon.id),
      customLengthIn: isCustom ? toInches(customSize.lengthIn) : null,
      customWidthIn: isCustom ? toInches(customSize.widthIn) : null,
    };
    run(
      () => addToCartAction(input),
      { loading: "Adding to cart…", success: "Added to cart", error: "Could not add to cart" },
      (data) => setCartCount(data.cartCount),
    );
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:items-start lg:gap-12">
      <div className="lg:sticky lg:top-24">
        <PdpGallery images={product.images.map((image) => image.url)} alt={product.name} />
      </div>
      <div className="space-y-6">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 space-y-2">
            {product.brandName ? <p className="text-xs uppercase tracking-wide text-muted-foreground">{product.brandName}</p> : null}
            <h1 className="font-heading text-3xl leading-tight tracking-tight text-balance break-words md:text-4xl">{product.name}</h1>
            {product.description ? <p className="text-pretty text-muted-foreground">{product.description}</p> : null}
          </div>
          <WishlistButton productId={product.id} className="size-10 shrink-0" />
        </div>

        <PdpPrice price={variant.price} mrp={variant.mrp} addonTotal={addonTotal} />

        <div className="space-y-6 border-y border-border/70 py-6">
          <PdpOptions
            variants={variants}
            selected={variant}
            qualities={product.qualities}
            colours={product.colours}
            onSelect={selectOption}
            sizeTitle={getSizeAxisLabel(product.categorySlug)}
            qualityTitle={qualityTitle}
          />
          <PdpAddons legend="Additional storage" addons={storageAddons} variant={variant} selectedIds={chosenAddonIds} onToggle={toggleAddon} />
          <PdpAddons legend="Additional options" addons={otherAddons} variant={variant} selectedIds={chosenAddonIds} onToggle={toggleAddon} />
          {canCustomSize ? <PdpCustomSize value={customSize} onChange={setCustomSize} /> : null}
        </div>

        <Button type="button" size="lg" className="h-12 w-full text-base" disabled={isPending} onClick={addToCart}>
          <ShoppingCart className="size-4" />
          {isPending ? "Adding…" : "Add to cart"}
        </Button>
        <PdpNotes notes={getCategoryNotes(product.categorySlug)} />
      </div>
    </div>
  );
}
