import Link from "next/link";
import { MessageCircle, Phone } from "lucide-react";
import { BRAND } from "@/constants/brand";
import { ROUTES } from "@/constants/routes";
import { cn } from "@/lib/utils";
import { getStoreInfo } from "@/services/settings/queries";

const FAB =
  "grid size-12 place-items-center rounded-full border border-border bg-card/95 text-foreground shadow-lg backdrop-blur outline-none transition duration-300 ease-[cubic-bezier(0.2,0.7,0,1)] hover:-translate-y-1 hover:shadow-xl focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none motion-reduce:hover:translate-y-0";

/**
 * Fixed Contact + WhatsApp buttons on every shop page (bottom right, above Back to top).
 * WhatsApp uses Admin → Store; Contact opens the enquiry page.
 */
export async function ShopFloatingActions() {
  const store = await getStoreInfo();
  const whatsappHref = store.whatsapp
    ? `https://wa.me/${store.whatsapp}?text=${encodeURIComponent(`Hi ${BRAND.name}, I have a question.`)}`
    : null;

  return (
    <div
      data-shop-fab
      className="pointer-events-none fixed right-4 z-30 flex flex-col items-end gap-2 md:right-6"
    >
      <Link href={ROUTES.contact} className={cn(FAB, "pointer-events-auto")} aria-label="Contact us">
        <Phone className="size-4" aria-hidden />
      </Link>
      {whatsappHref ? (
        <a
          href={whatsappHref}
          target="_blank"
          rel="noreferrer"
          className={cn(FAB, "pointer-events-auto bg-primary text-primary-foreground")}
          aria-label="Chat on WhatsApp"
        >
          <MessageCircle className="size-4" aria-hidden />
        </a>
      ) : null}
    </div>
  );
}
