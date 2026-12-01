import Link from "next/link";
import type { ReactNode } from "react";

type AuthFormShellProps = {
  title: string;
  description: string;
  footer: { prompt: string; linkLabel: string; href: string };
  children: ReactNode;
};

/** Title, description and the "switch screen" link shared by sign-in and sign-up. */
export function AuthFormShell({ title, description, footer, children }: AuthFormShellProps) {
  return (
    <div className="fade-up w-full max-w-sm">
      <header className="mb-8 space-y-2">
        <h1 className="font-heading text-3xl tracking-tight sm:text-4xl">{title}</h1>
        <p className="text-sm text-pretty text-muted-foreground">{description}</p>
      </header>
      {children}
      <p className="mt-8 text-center text-sm text-muted-foreground">
        {footer.prompt}{" "}
        <Link href={footer.href} className="font-medium text-foreground underline underline-offset-4">
          {footer.linkLabel}
        </Link>
      </p>
    </div>
  );
}

/** Error line under a form, announced to screen readers. */
export function AuthFormError({ message }: { message?: string | null }) {
  if (!message) return null;
  return (
    <p role="alert" className="rounded-lg border border-destructive/30 bg-destructive/5 px-3 py-2.5 text-sm text-destructive">
      {message}
    </p>
  );
}
