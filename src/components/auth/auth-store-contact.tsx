import type { ReactNode } from "react";
import { Clock3, MapPin, MessageCircle, Phone } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { formatPhone } from "@/lib/format";
import { cn } from "@/lib/utils";
import { getStoreInfo } from "@/services/settings/queries";
import type { StoreInfo } from "@/types/shop";

/** "panel": glass card over the photo on large screens. "card": plain card under the form on phones. */
type ContactTone = "panel" | "card";

const TONES = {
  panel: {
    section: "rounded-2xl border border-white/15 bg-black/30 p-5 text-white shadow-2xl shadow-black/20 backdrop-blur-md",
    heading: "text-white/60",
    icon: "border-white/20 text-white",
    muted: "text-white/65",
    link: "text-white hover:text-white",
    pill: "border-white/25 text-white hover:bg-white/15",
  },
  card: {
    section: "rounded-xl border border-border/70 bg-card/60 p-4",
    heading: "text-muted-foreground",
    icon: "border-border text-muted-foreground",
    muted: "text-muted-foreground",
    link: "text-foreground",
    pill: "border-border text-foreground hover:bg-secondary",
  },
} as const;

function ContactLine({ icon: Icon, iconClass, children }: { icon: LucideIcon; iconClass: string; children: ReactNode }) {
  return (
    <li className="flex gap-3">
      <span className={cn("grid size-7 shrink-0 place-items-center rounded-full border", iconClass)}>
        <Icon className="size-3.5" aria-hidden />
      </span>
      <span className="min-w-0 pt-1">{children}</span>
    </li>
  );
}

function ContactDetails({ store, tone }: { store: StoreInfo; tone: ContactTone }) {
  const style = TONES[tone];
  const linkClass = cn("font-medium underline-offset-4 hover:underline", style.link);
  const pillClass = cn("inline-flex h-8 items-center gap-1.5 rounded-full border px-3 text-xs font-medium transition-colors", style.pill);

  return (
    <section aria-labelledby={`store-contact-${tone}`} className={cn("w-full text-sm", style.section)}>
      <h2 id={`store-contact-${tone}`} className={cn("mb-3 font-sans text-xs font-medium uppercase tracking-[0.18em]", style.heading)}>
        Visit or call us
      </h2>
      <ul className="space-y-2.5">
        {store.address ? (
          <ContactLine icon={MapPin} iconClass={style.icon}>
            <span className="block whitespace-pre-line">{store.address}</span>
            {store.mapUrl ? (
              <a href={store.mapUrl} target="_blank" rel="noreferrer" className={linkClass}>
                Open in Maps
              </a>
            ) : null}
          </ContactLine>
        ) : null}
        {store.timings ? (
          <ContactLine icon={Clock3} iconClass={style.icon}>
            <span className={cn("whitespace-pre-line", style.muted)}>{store.timings}</span>
          </ContactLine>
        ) : null}
      </ul>
      {store.phone || store.whatsapp ? (
        <div className="mt-4 flex flex-wrap gap-2">
          {store.phone ? (
            <a href={`tel:${store.phone}`} className={cn(pillClass, "tabular-nums")}>
              <Phone className="size-3.5" aria-hidden /> {formatPhone(store.phone)}
            </a>
          ) : null}
          {store.whatsapp ? (
            <a href={`https://wa.me/${store.whatsapp}`} target="_blank" rel="noreferrer" className={pillClass}>
              <MessageCircle className="size-3.5" aria-hidden /> WhatsApp
            </a>
          ) : null}
        </div>
      ) : null}
    </section>
  );
}

/** Showroom address and how to reach it. Shows only the details staff filled in. */
export async function AuthStoreContact({ tone, className }: { tone: ContactTone; className?: string }) {
  const store = await getStoreInfo();
  if (!store.address && !store.phone && !store.whatsapp && !store.timings) return null;
  return (
    <div className={className}>
      <ContactDetails store={store} tone={tone} />
    </div>
  );
}
