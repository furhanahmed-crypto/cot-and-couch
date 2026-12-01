import { AuthBrandPanel } from "@/components/auth/auth-brand-panel";
import { BrandMark } from "@/components/shared/brand-mark";
import { ThemeToggle } from "@/components/shared/theme-toggle";

/** Two halves on large screens (brand panel + form); the form alone on phones and tablets. */
export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid min-h-svh bg-background lg:grid-cols-[1.1fr_1fr]">
      <AuthBrandPanel />
      <div className="flex min-w-0 flex-col px-4 py-5 sm:px-8">
        <div className="flex items-center justify-between lg:justify-end">
          <BrandMark className="lg:hidden" compact />
          <ThemeToggle />
        </div>
        <main className="flex flex-1 items-center justify-center py-10">{children}</main>
      </div>
    </div>
  );
}
