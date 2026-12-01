import { BRAND } from "@/constants/brand";

type AdminCredentials = { email: string; password: string };

/**
 * The temporary admin login, read from .env.local on the server only.
 * Off in production builds, so it can never sign anyone in on the live site.
 */
export function getAdminCredentials(): AdminCredentials | null {
  if (process.env.NODE_ENV === "production") return null;
  const email = process.env[BRAND.adminEnv.email]?.trim();
  const password = process.env[BRAND.adminEnv.password];
  return email && password ? { email, password } : null;
}

/** Comma-separated staff emails for `db:seed`, falling back to the admin email above. */
export function getSeedStaffEmails(): string[] {
  const fromEnv = process.env.SEED_STAFF_EMAILS?.split(",").map((email) => email.trim()).filter(Boolean) ?? [];
  if (fromEnv.length) return fromEnv;
  const adminEmail = process.env[BRAND.adminEnv.email]?.trim();
  return adminEmail ? [adminEmail] : [];
}
