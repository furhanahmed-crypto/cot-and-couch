import type { Metadata } from "next";
import { LoginForm } from "@/components/auth/login-form";
import { getAdminCredentials } from "@/lib/auth/admin-login";

export const metadata: Metadata = { title: "Sign in", alternates: { canonical: "/login" } };

export default function LoginPage() {
  // Only a yes/no reaches the browser; the credentials stay on the server.
  return <LoginForm showAdminShortcut={getAdminCredentials() !== null} />;
}
