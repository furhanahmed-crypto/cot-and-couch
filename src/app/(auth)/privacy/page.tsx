import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { BRAND } from "@/constants/brand";
import { ROUTES } from "@/constants/routes";
import { getStoreInfo } from "@/services/settings/queries";

export const metadata: Metadata = { title: "Privacy notice", alternates: { canonical: "/privacy" } };

async function StoreNotice() {
  const storeInfo = await getStoreInfo();
  return (
    <>
      <p>{storeInfo.privacyNotice}</p>
      <p>
        To see or delete your data, call or WhatsApp us on {storeInfo.phone}.
      </p>
    </>
  );
}

export default function PrivacyPage() {
  return (
    <article className="fade-up w-full max-w-lg space-y-6 text-sm leading-relaxed text-muted-foreground">
      <h1 className="font-heading text-3xl tracking-tight text-foreground sm:text-4xl">Privacy notice</h1>
      <Suspense fallback={<p>Loading the notice…</p>}>
        <StoreNotice />
      </Suspense>
      <ul className="list-disc space-y-2 pl-5">
        <li>What we keep: your name, email, area (if you add it) and what you view, shortlist and ask about.</li>
        <li>Why: to show you relevant products and to follow up on visit, call and callback requests.</li>
        <li>Your shortlist and cart are saved to your {BRAND.name} account.</li>
        <li>We only send offers on WhatsApp if you ask us to.</li>
      </ul>
      <Link href={ROUTES.register} className="inline-block font-medium text-foreground underline underline-offset-4">
        Back to sign-up
      </Link>
    </article>
  );
}
