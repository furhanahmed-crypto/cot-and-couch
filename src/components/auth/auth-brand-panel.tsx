import { Suspense } from "react";
import Image from "next/image";
import { BRAND } from "@/constants/brand";
import { AuthStoreContact } from "./auth-store-contact";

const PANEL_PHOTO = "/images/sofas/cover.jpg";

/**
 * Left half of the sign-in screens on large displays, exactly one screen tall: the showroom
 * contact as a glass card at the top, the promise and what the shop offers at the bottom.
 */
export function AuthBrandPanel() {
  return (
    <aside className="relative hidden h-svh overflow-hidden bg-ink text-stone lg:flex lg:flex-col lg:justify-between lg:gap-8 lg:p-10 xl:p-12">
      <Image src={PANEL_PHOTO} alt="" fill priority sizes="50vw" className="object-cover" />
      <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-ink via-ink/55 to-ink/10" />
      <div aria-hidden className="absolute inset-x-0 top-0 h-64 bg-gradient-to-b from-ink/70 to-transparent" />

      <Suspense fallback={null}>
        <AuthStoreContact tone="panel" className="fade-up relative w-full max-w-sm" />
      </Suspense>

      <div className="fade-up-delay relative max-w-md space-y-6">
        <div className="space-y-3">
          <p className="font-heading text-4xl leading-[1.1] tracking-tight text-balance text-white xl:text-[2.75rem]">{BRAND.auth.headline}</p>
          <p className="text-sm text-white/75">{BRAND.tagline}</p>
        </div>
        <dl className="grid grid-cols-2 gap-x-6 gap-y-3 border-t border-white/15 pt-5 text-sm">
          {BRAND.auth.highlights.map((item) => (
            <div key={item.label} className="space-y-0.5">
              <dt className="font-medium text-white">{item.label}</dt>
              <dd className="text-xs leading-snug text-white/65">{item.text}</dd>
            </div>
          ))}
        </dl>
      </div>
    </aside>
  );
}
