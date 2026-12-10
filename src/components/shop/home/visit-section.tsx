import { Clock3, MapPin, MessageCircle, Phone } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { BRAND } from "@/constants/brand";
import { getStoreInfo } from "@/services/settings/queries";
import { HomeSectionHeader } from "./home-section-header";

type Detail = { icon: LucideIcon; label: string; body: string; href?: string };

/** Google Maps embed for the showroom address (no API key needed). */
function toMapEmbedUrl(address: string): string {
  return `https://maps.google.com/maps?q=${encodeURIComponent(address)}&z=15&output=embed`;
}

/** Map on one side, address / phone / hours as a timeline on the other. Hidden until staff add an address. */
export async function VisitSection() {
  const store = await getStoreInfo();
  if (!store.address) return null;
  const whatsappText = encodeURIComponent(`Hi ${BRAND.name}, I'd like to visit the ${BRAND.locality} showroom.`);

  const details: Detail[] = [
    { icon: MapPin, label: "Address", body: store.address, href: store.mapUrl || undefined },
    ...(store.phone ? [{ icon: Phone, label: "Call", body: store.phone, href: `tel:${store.phone.replace(/\s/g, "")}` }] : []),
    ...(store.timings ? [{ icon: Clock3, label: "Open", body: store.timings }] : []),
  ];

  return (
    <section id="visit" className="scroll-mt-24 space-y-10">
      <HomeSectionHeader eyebrow="Visit the showroom" title={`Come and try it at ${store.name}`} lead="Every range is on the floor. Bring the family, sit on the sofas and lie on the mattresses before you choose." />
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
        <div className="overflow-hidden rounded-3xl border border-border bg-muted">
          <iframe title={`Map to ${store.name}`} src={toMapEmbedUrl(store.address)} className="h-72 w-full border-0 sm:h-96 lg:h-full lg:min-h-96" loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
        </div>
        <div className="flex flex-col justify-between gap-8 rounded-3xl border border-border bg-card p-6 md:p-8">
          <ol className="space-y-1 border-l border-border pl-5">
            {details.map((item) => (
              <li key={item.label} className="relative py-3">
                <span aria-hidden className="absolute top-5 -left-[1.6rem] size-2.5 rounded-full border-2 border-card bg-primary" />
                <div className="flex gap-3">
                  <item.icon className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />
                  <div className="min-w-0 text-sm">
                    <p className="text-xs font-medium uppercase tracking-wide text-primary">{item.label}</p>
                    {item.href ? (
                      <a href={item.href} target={item.href.startsWith("http") ? "_blank" : undefined} rel="noreferrer" className="mt-1 block leading-relaxed underline-offset-4 hover:underline">
                        {item.body}
                      </a>
                    ) : (
                      <p className="mt-1 leading-relaxed">{item.body}</p>
                    )}
                  </div>
                </div>
              </li>
            ))}
          </ol>
          <div className="grid gap-2 sm:grid-cols-2">
            {store.mapUrl ? (
              <a href={store.mapUrl} target="_blank" rel="noreferrer" className={buttonVariants({ size: "lg" })}>
                <MapPin className="size-4" /> Get directions
              </a>
            ) : null}
            {store.whatsapp ? (
              <a href={`https://wa.me/${store.whatsapp}?text=${whatsappText}`} target="_blank" rel="noreferrer" className={buttonVariants({ variant: "outline", size: "lg" })}>
                <MessageCircle className="size-4" /> WhatsApp us
              </a>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  );
}
