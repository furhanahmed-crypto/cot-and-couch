import type { StoreInfo } from "@/types/shop";
import { PdpContactDialog } from "./pdp-contact-dialog";
import { PdpVisitDialog } from "./pdp-visit-dialog";

type PdpCtaBarProps = { productId: string; productName: string; productUrl: string; storeInfo: StoreInfo };

/**
 * Visit and Contact. Phones: a bar fixed to the bottom of the screen.
 * Large screens: two floating buttons, bottom right, so the page stays uncluttered.
 * Each tap is saved on the customer's lead for staff follow-up.
 */
export function PdpCtaBar({ productId, productName, productUrl, storeInfo }: PdpCtaBarProps) {
  return (
    <div
      role="region"
      data-cta-bar
      aria-label="Contact the showroom"
      className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-2 gap-3 border-t border-border/70 bg-background/95 px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur lg:inset-x-auto lg:right-6 lg:bottom-6 lg:flex lg:flex-col lg:border-0 lg:bg-transparent lg:p-0 lg:backdrop-blur-none"
    >
      <PdpVisitDialog productId={productId} storeInfo={storeInfo} />
      <PdpContactDialog productId={productId} productName={productName} productUrl={productUrl} storeInfo={storeInfo} />
    </div>
  );
}
