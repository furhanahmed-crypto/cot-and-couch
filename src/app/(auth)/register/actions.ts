"use server";

import { redirect } from "next/navigation";
import { auth } from "@/lib/auth/server";
import { ensureProfile } from "@/lib/auth/profile";
import { ROUTES } from "@/constants/routes";

export type RegisterValues = { name: string; email: string; area: string };
/** `values` refill the form: React clears a form after its action runs. */
type RegisterState = { error: string; values: RegisterValues } | null;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MIN_PASSWORD_LENGTH = 8;

function validate(values: RegisterValues, password: string, hasAcceptedPrivacy: boolean): string | null {
  if (values.name.length < 2) return "Enter your name.";
  if (!EMAIL_PATTERN.test(values.email)) return "Enter a valid email address.";
  if (password.length < MIN_PASSWORD_LENGTH) return `Use at least ${MIN_PASSWORD_LENGTH} characters for your password.`;
  if (!hasAcceptedPrivacy) return "Please accept the privacy notice to continue.";
  return null;
}

export async function signUpWithEmail(_prev: RegisterState, formData: FormData): Promise<RegisterState> {
  const values: RegisterValues = {
    name: String(formData.get("name") ?? "").trim(),
    email: String(formData.get("email") ?? "").trim(),
    area: String(formData.get("area") ?? "").trim(),
  };
  const password = String(formData.get("password") ?? "");

  const invalid = validate(values, password, formData.get("privacy") === "on");
  if (invalid) return { error: invalid, values };

  const { error } = await auth.signUp.email({ email: values.email, password, name: values.name });
  if (error) {
    console.error("Sign-up failed:", error.message);
    return { error: error.message || "We couldn't create your account. Please try again.", values };
  }

  const { data: session } = await auth.getSession();
  if (!session?.user) redirect(ROUTES.login);

  await ensureProfile({
    authUserId: session.user.id,
    email: session.user.email,
    name: values.name,
    address: values.area || null,
  });

  redirect(ROUTES.home);
}
