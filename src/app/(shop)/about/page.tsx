import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { MapPin, MessageCircle, Phone } from "lucide-react";
import { BRAND } from "@/constants/brand";
import { ROUTES } from "@/constants/routes";
import { getStoreInfo } from "@/services/settings/queries";

export const metadata: Metadata = {
  title: "About us",
  description: BRAND.about.lead,
  alternates: { canonical: ROUTES.about },
};

async function AboutContent() {
  const store = await getStoreInfo();
  const whatsappHref = store.whatsapp
    ? `https://wa.me/${store.whatsapp}?text=${encodeURIComponent(`Hi ${BRAND.name}, I would like to know more about your showroom.`)}`
    : null;

  return (
    <article className="fade-up mx-auto w-full max-w-3xl space-y-10 px-4 py-12 md:px-6 md:py-16">
      <header className="space-y-4">
        <p className="text-xs font-medium uppercase tracking-[0.2em] text-muted-foreground">
          About {BRAND.name}
        </p>
        <h1 className="font-heading text-3xl tracking-tight text-balance sm:text-4xl md:text-5xl">
          {BRAND.about.headline}
        </h1>
        <p className="max-w-2xl text-base text-pretty text-muted-foreground md:text-lg">{BRAND.about.lead}</p>
      </header>

      <div className="space-y-5 text-sm leading-relaxed text-muted-foreground md:text-base">
        {BRAND.about.paragraphs.map((paragraph) => (
          <p key={paragraph.slice(0, 32)}>{paragraph}</p>
        ))}
      </div>

      <section className="space-y-4 rounded-xl border border-border bg-card p-6" aria-labelledby="about-visit">
        <h2 id="about-visit" className="font-heading text-xl text-foreground">
          Visit the showroom
        </h2>
        <ul className="space-y-3 text-sm text-muted-foreground">
          {store.address ? (
            <li className="flex gap-3">
              <MapPin className="mt-0.5 size-4 shrink-0 text-foreground" aria-hidden />
              {store.mapUrl ? (
                <a href={store.mapUrl} target="_blank" rel="noreferrer" className="underline-offset-4 hover:underline">
                  {store.address}
                </a>
              ) : (
                store.address
              )}
            </li>
          ) : null}
          {store.phone ? (
            <li className="flex gap-3">
              <Phone className="mt-0.5 size-4 shrink-0 text-foreground" aria-hidden />
              <a href={`tel:${store.phone.replace(/\s/g, "")}`} className="underline-offset-4 hover:underline">
                {store.phone}
              </a>
            </li>
          ) : null}
          {store.timings ? <li className="pl-7 text-muted-foreground/80">{store.timings}</li> : null}
        </ul>
        <div className="flex flex-wrap gap-3 pt-2">
          <Link
            href={ROUTES.contact}
            className="btn-elevated btn-primary inline-flex h-10 items-center rounded-full px-5 text-sm font-medium"
          >
            Contact us
          </Link>
          {whatsappHref ? (
            <a
              href={whatsappHref}
              target="_blank"
              rel="noreferrer"
              className="btn-elevated btn-outline inline-flex h-10 items-center gap-2 rounded-full px-5 text-sm font-medium"
            >
              <MessageCircle className="size-4" aria-hidden />
              WhatsApp
            </a>
          ) : null}
        </div>
      </section>
    </article>
  );
}

export default function AboutPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto w-full max-w-3xl space-y-4 px-4 py-12 md:px-6 md:py-16">
          <p className="text-sm text-muted-foreground">Loading…</p>
        </div>
      }
    >
      <AboutContent />
    </Suspense>
  );
}
