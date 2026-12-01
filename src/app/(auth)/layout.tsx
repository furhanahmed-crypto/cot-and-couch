import { Suspense } from "react";
import { AuthBrandPanel } from "@/components/auth/auth-brand-panel";
import { AuthLogo } from "@/components/auth/auth-logo";
import { AuthStoreContact } from "@/components/auth/auth-store-contact";
import { ThemeToggle } from "@/components/shared/theme-toggle";

/**
 * Two halves on large screens (brand panel + form); the form alone on phones and tablets.
 * The original logo sits above the form and the showroom contact below it, on every screen size.
 */
export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid min-h-svh bg-background lg:grid-cols-[1.1fr_1fr]">
      <AuthBrandPanel />
      <div className="flex min-w-0 flex-col px-4 py-5 sm:px-8">
        <div className="flex justify-end">
          <ThemeToggle />
        </div>
        <main className="flex flex-1 flex-col items-center justify-center gap-8 py-8">
          <div className="flex w-full flex-col items-center">
            <AuthLogo />
            {children}
          </div>
          <Suspense fallback={null}>
            <AuthStoreContact />
          </Suspense>
        </main>
      </div>
    </div>
  );
}
