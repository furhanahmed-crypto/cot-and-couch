import { Suspense } from "react";
import { AuthBrandPanel } from "@/components/auth/auth-brand-panel";
import { AuthLogo } from "@/components/auth/auth-logo";
import { AuthStoreContact } from "@/components/auth/auth-store-contact";
import { ThemeToggle } from "@/components/shared/theme-toggle";

/**
 * Large screens: exactly one screen tall, no page scroll. The brand panel (photo, showroom
 * contact, promise) on the left; logo and form centred on the right. Only the form column can
 * scroll, as a fallback on very short windows or long pages such as the privacy notice.
 * Phones and tablets: the form alone, with the showroom contact below it.
 */
export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid min-h-svh bg-background lg:h-svh lg:grid-cols-[1.1fr_1fr] lg:overflow-hidden">
      <AuthBrandPanel />
      <div className="relative flex min-w-0 flex-col px-4 py-5 sm:px-8 lg:h-svh lg:overflow-y-auto lg:py-4">
        <div className="flex justify-end lg:absolute lg:top-4 lg:right-4 lg:z-10">
          <ThemeToggle />
        </div>
        <main className="flex flex-1 flex-col items-center justify-center gap-8 py-8 lg:py-[clamp(0.5rem,2svh,2rem)]">
          <div className="flex w-full flex-col items-center">
            <AuthLogo />
            {children}
          </div>
          <Suspense fallback={null}>
            <AuthStoreContact tone="card" className="w-full max-w-sm lg:hidden" />
          </Suspense>
        </main>
      </div>
    </div>
  );
}
