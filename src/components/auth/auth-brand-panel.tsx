import Image from "next/image";
import { BrandMark } from "@/components/shared/brand-mark";
import { BRAND } from "@/constants/brand";

const PANEL_PHOTO = "/images/sofas/cover.jpg";

/** Left half of the sign-in screens on large displays: photo, promise and what the shop offers. */
export function AuthBrandPanel() {
  return (
    <aside className="relative hidden overflow-hidden bg-ink text-stone lg:flex lg:flex-col lg:justify-between lg:p-12">
      <Image src={PANEL_PHOTO} alt="" fill priority sizes="50vw" className="object-cover" />
      <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-ink via-ink/60 to-ink/10" />
      <div aria-hidden className="absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-ink/60 to-transparent" />
      <BrandMark tone="white" className="fade-up relative" />

      <div className="fade-up relative max-w-md space-y-8">
        <div className="space-y-3">
          <p className="font-heading text-4xl leading-[1.1] tracking-tight text-balance text-white">{BRAND.auth.headline}</p>
          <p className="text-sm text-white/75">{BRAND.tagline}</p>
        </div>
        <dl className="divide-y divide-white/15 border-y border-white/15 text-sm">
          {BRAND.auth.highlights.map((item) => (
            <div key={item.label} className="flex items-baseline gap-4 py-2.5">
              <dt className="w-24 shrink-0 font-medium text-white">{item.label}</dt>
              <dd className="text-white/70">{item.text}</dd>
            </div>
          ))}
        </dl>
      </div>
    </aside>
  );
}
