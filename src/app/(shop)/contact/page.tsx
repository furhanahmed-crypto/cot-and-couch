import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { Clock3, MapPin, MessageCircle, Phone } from "lucide-react";
import { EnquiryForm } from "@/components/shop/contact/enquiry-form";
import { BRAND } from "@/constants/brand";
import { ROUTES } from "@/constants/routes";
import { getStoreInfo } from "@/services/settings/queries";

export const metadata: Metadata = {
  title: "Contact us",
  description: `Ask ${BRAND.name} about beds, sofas and mattresses, or plan a showroom visit in ${BRAND.locality}.`,
  alternates: { canonical: ROUTES.contact },
};

async function ContactContent() {
  const store = await getStoreInfo();
  const whatsappHref = store.whatsapp
    ? `https://wa.me/${store.whatsapp}?text=${encodeURIComponent(`Hi ${BRAND.name}, I have a question.`)}`
    : null;

  return (
    <div className="fade-up mx-auto grid w-full max-w-5xl gap-10 px-4 py-12 md:grid-cols-[1fr_1.1fr] md:px-6 md:py-16 lg:gap-14">
      <aside className="space-y-6">
        <header className="space-y-3">
          <p className="text-xs font-medium uppercase tracking-[0.2em] text-muted-foreground">Get in touch</p>
          <h1 className="font-heading text-3xl tracking-tight sm:text-4xl">Contact us</h1>
          <p className="text-sm text-pretty text-muted-foreground md:text-base">
            Send a message and we will call or WhatsApp you back. Prefer a chat now? Use WhatsApp or call the showroom.
          </p>
        </header>

        <ul className="space-y-4 text-sm text-muted-foreground">
          {store.address ? (
            <li className="flex gap-3">
              <MapPin className="mt-0.5 size-4 shrink-0 text-foreground" aria-hidden />
              <span>
                {store.mapUrl ? (
                  <a href={store.mapUrl} target="_blank" rel="noreferrer" className="text-foreground underline-offset-4 hover:underline">
                    {store.address}
                  </a>
                ) : (
                  store.address
                )}
              </span>
            </li>
          ) : null}
          {store.phone ? (
            <li className="flex gap-3">
              <Phone className="mt-0.5 size-4 shrink-0 text-foreground" aria-hidden />
              <a href={`tel:${store.phone.replace(/\s/g, "")}`} className="text-foreground underline-offset-4 hover:underline">
                {store.phone}
              </a>
            </li>
          ) : null}
          {store.timings ? (
            <li className="flex gap-3">
              <Clock3 className="mt-0.5 size-4 shrink-0 text-foreground" aria-hidden />
              <span>{store.timings}</span>
            </li>
          ) : null}
        </ul>

        <div className="flex flex-wrap gap-3">
          {whatsappHref ? (
            <a
              href={whatsappHref}
              target="_blank"
              rel="noreferrer"
              className="btn-elevated btn-primary inline-flex h-10 items-center gap-2 rounded-full px-5 text-sm font-medium"
            >
              <MessageCircle className="size-4" aria-hidden />
              Chat on WhatsApp
            </a>
          ) : null}
          <Link href={ROUTES.about} className="btn-elevated btn-outline inline-flex h-10 items-center rounded-full px-5 text-sm font-medium">
            About us
          </Link>
        </div>
      </aside>

      <section className="rounded-xl border border-border bg-card p-6 md:p-8" aria-labelledby="enquiry-heading">
        <h2 id="enquiry-heading" className="mb-6 font-heading text-xl text-foreground">
          Send a message
        </h2>
        <EnquiryForm />
      </section>
    </div>
  );
}

export default function ContactPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto w-full max-w-5xl px-4 py-12 md:px-6 md:py-16">
          <p className="text-sm text-muted-foreground">Loading…</p>
        </div>
      }
    >
      <ContactContent />
    </Suspense>
  );
}
