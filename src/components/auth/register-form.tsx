"use client";

import Link from "next/link";
import { useActionState } from "react";
import { Loader2 } from "lucide-react";
import { signUpWithEmail } from "@/app/(auth)/register/actions";
import { AuthFormError, AuthFormShell } from "@/components/auth/auth-form-shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { BRAND } from "@/constants/brand";
import { ROUTES } from "@/constants/routes";

export function RegisterForm() {
  const [state, formAction, isPending] = useActionState(signUpWithEmail, null);
  const values = state?.values;

  return (
    <AuthFormShell
      title={BRAND.auth.registerTitle}
      description={BRAND.auth.registerDescription}
      footer={{ prompt: "Already have an account?", linkLabel: "Sign in", href: ROUTES.login }}
    >
      {/* key: refill the fields after a failed attempt */}
      <form action={formAction} key={JSON.stringify(values)} className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="name">Full name</Label>
          <Input id="name" name="name" autoComplete="name" defaultValue={values?.name} className="h-11" required minLength={2} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="email">Email</Label>
          <Input id="email" name="email" type="email" autoComplete="email" placeholder="you@example.com" defaultValue={values?.email} className="h-11" required />
        </div>
        <div className="space-y-2">
          <Label htmlFor="password">Password</Label>
          <Input id="password" name="password" type="password" autoComplete="new-password" placeholder="At least 8 characters" className="h-11" required minLength={8} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="area">
            Area or pincode <span className="font-normal text-muted-foreground">(optional)</span>
          </Label>
          <Input id="area" name="area" autoComplete="postal-code" placeholder={`e.g. ${BRAND.locality} or 500019`} defaultValue={values?.area} className="h-11" />
        </div>

        <label className="flex items-start gap-2.5 text-sm">
          <input type="checkbox" name="privacy" required className="mt-0.5 size-4 shrink-0 accent-primary" />
          <span>
            I agree to the{" "}
            <Link href={ROUTES.privacy} className="underline underline-offset-4">
              privacy notice
            </Link>
          </span>
        </label>

        <AuthFormError message={state?.error} />
        <Button type="submit" size="lg" className="h-11 w-full text-base" disabled={isPending}>
          {isPending ? <Loader2 className="animate-spin" aria-hidden /> : null}
          {isPending ? "Creating account…" : "Create account"}
        </Button>
      </form>
    </AuthFormShell>
  );
}
