import type { ReactNode } from "react";
import { Clock3, MapPin, MessageCircle, Phone } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { formatPhone } from "@/lib/format";
import { getStoreInfo } from "@/services/settings/queries";

function ContactLine({ icon: Icon, children }: { icon: LucideIcon; children: ReactNode }) {
  return (
    <li className="flex gap-3">
      <Icon className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden />
      <span className="min-w-0">{children}</span>
    </li>
  );
}

const LINK_CLASS = "font-medium text-foreground hover:underline hover:underline-offset-4";

/** Showroom address and how to reach it, under the sign-in form. Shows only the details staff filled in. */
export async function AuthStoreContact() {
  const store = await getStoreInfo();
  if (!store.address && !store.phone && !store.whatsapp && !store.timings) return null;

  return (
    <section aria-labelledby="store-contact-title" className="w-full max-w-sm rounded-xl border border-border/70 bg-card/60 p-4 text-sm">
      <h2 id="store-contact-title" className="mb-3 font-sans text-xs font-medium uppercase tracking-[0.18em] text-muted-foreground">
        Visit or call us
      </h2>
      <ul className="space-y-2.5">
        {store.address ? (
          <ContactLine icon={MapPin}>
            <span className="block whitespace-pre-line">{store.address}</span>
            {store.mapUrl ? (
              <a href={store.mapUrl} target="_blank" rel="noreferrer" className={LINK_CLASS}>
                Open in Maps
              </a>
            ) : null}
          </ContactLine>
        ) : null}
        {store.phone ? (
          <ContactLine icon={Phone}>
            <a href={`tel:${store.phone}`} className={`${LINK_CLASS} tabular-nums`}>
              {formatPhone(store.phone)}
            </a>
          </ContactLine>
        ) : null}
        {store.whatsapp ? (
          <ContactLine icon={MessageCircle}>
            <a href={`https://wa.me/${store.whatsapp}`} target="_blank" rel="noreferrer" className={LINK_CLASS}>
              Chat on WhatsApp
            </a>
          </ContactLine>
        ) : null}
        {store.timings ? (
          <ContactLine icon={Clock3}>
            <span className="whitespace-pre-line text-muted-foreground">{store.timings}</span>
          </ContactLine>
        ) : null}
      </ul>
    </section>
  );
}
