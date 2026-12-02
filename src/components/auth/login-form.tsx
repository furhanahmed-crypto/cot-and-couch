"use client";

import { useActionState } from "react";
import { Loader2, ShieldCheck } from "lucide-react";
import { signInAsAdmin, signInWithEmail } from "@/app/(auth)/login/actions";
import { AUTH_CONTROL, AUTH_FIELD, AUTH_FORM_STACK, AuthFormError, AuthFormShell } from "@/components/auth/auth-form-shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { BRAND } from "@/constants/brand";
import { ROUTES } from "@/constants/routes";
import { cn } from "@/lib/utils";

/** This screen is also shown at protected URLs (see proxy.ts): send people back to the page they asked for. */
function withReturnTo(action: (formData: FormData) => void) {
  return (formData: FormData) => {
    formData.set("returnTo", `${window.location.pathname}${window.location.search}`);
    action(formData);
  };
}

export function LoginForm({ showAdminShortcut }: { showAdminShortcut: boolean }) {
  const [state, formAction, isPending] = useActionState(signInWithEmail, null);
  const [adminState, adminAction, isAdminPending] = useActionState(signInAsAdmin, null);
  const isBusy = isPending || isAdminPending;

  return (
    <AuthFormShell
      title={BRAND.auth.loginTitle}
      description={BRAND.auth.loginDescription}
      footer={{ prompt: `New to ${BRAND.name}?`, linkLabel: "Create an account", href: ROUTES.register }}
    >
      <form action={withReturnTo(formAction)} className={AUTH_FORM_STACK}>
        <div className={AUTH_FIELD}>
          <Label htmlFor="email">Email</Label>
          <Input id="email" name="email" type="email" autoComplete="email" placeholder="you@example.com" defaultValue={state?.email} key={state?.email} className={AUTH_CONTROL} required />
        </div>
        <div className={AUTH_FIELD}>
          <Label htmlFor="password">Password</Label>
          <Input id="password" name="password" type="password" autoComplete="current-password" className={AUTH_CONTROL} required />
        </div>
        <AuthFormError message={state?.error} />
        <Button type="submit" size="lg" className={cn(AUTH_CONTROL, "w-full text-base")} disabled={isBusy}>
          {isPending ? <Loader2 className="animate-spin" aria-hidden /> : null}
          {isPending ? "Signing in…" : "Sign in"}
        </Button>
      </form>

      {showAdminShortcut ? (
        <form action={withReturnTo(adminAction)} className="mt-3 space-y-3">
          <AuthFormError message={adminState?.error} />
          <Button type="submit" variant="outline" size="lg" className={cn(AUTH_CONTROL, "w-full")} disabled={isBusy}>
            {isAdminPending ? <Loader2 className="animate-spin" aria-hidden /> : <ShieldCheck aria-hidden />}
            Sign in as admin
            <span className="text-xs font-normal text-muted-foreground">(local only)</span>
          </Button>
        </form>
      ) : null}
    </AuthFormShell>
  );
}
