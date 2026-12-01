"use server";

import { redirect } from "next/navigation";
import { getAdminCredentials } from "@/lib/auth/admin-login";
import { auth } from "@/lib/auth/server";
import { ensureProfile } from "@/lib/auth/profile";
import { safeReturnTo } from "@/lib/auth/return-to";
import { recordLeadEvent } from "@/services/leads/mutations";

/** `email` refills the field: React clears a form after its action runs. */
type SignInState = { error: string; email?: string } | null;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Signs in with Neon Auth, makes sure a profile exists and logs the visit. Returns an error message or null. */
async function signIn(email: string, password: string): Promise<string | null> {
  const { error } = await auth.signIn.email({ email, password });
  if (error) {
    console.error("Sign-in failed:", error.message);
    return error.message || "That email and password don't match. Check them and try again.";
  }

  const { data: session } = await auth.getSession();
  if (!session?.user) return "We couldn't start your session. Please try again.";

  const profile = await ensureProfile({
    authUserId: session.user.id,
    email: session.user.email,
    name: session.user.name,
  });
  await recordLeadEvent({ profile, type: "login" });
  return null;
}

export async function signInWithEmail(_prev: SignInState, formData: FormData): Promise<SignInState> {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");

  if (!EMAIL_PATTERN.test(email)) return { error: "Enter a valid email address.", email };
  if (!password) return { error: "Enter your password.", email };

  const error = await signIn(email, password);
  if (error) return { error, email };
  redirect(safeReturnTo(formData.get("returnTo")));
}

/** Local development only: signs in with ADMIN_EMAIL / ADMIN_PASSWORD from .env.local. */
export async function signInAsAdmin(_prev: SignInState, formData: FormData): Promise<SignInState> {
  const credentials = getAdminCredentials();
  if (!credentials) return { error: "The admin shortcut is not set up. Add ADMIN_EMAIL and ADMIN_PASSWORD to .env.local." };

  const error = await signIn(credentials.email, credentials.password);
  if (error) return { error };
  redirect(safeReturnTo(formData.get("returnTo")));
}
