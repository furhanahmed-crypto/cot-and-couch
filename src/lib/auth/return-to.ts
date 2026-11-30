import { ROUTES } from "@/constants/routes";

/** Placeholder origin, only used to resolve a relative path. */
const BASE = "http://app.invalid";

/** Where to go after sign-in. Only paths inside this app: never another site (open redirect). */
export function safeReturnTo(value: unknown): string {
  if (typeof value !== "string" || !value.startsWith("/")) return ROUTES.home;
  const url = new URL(value, BASE);
  if (url.origin !== BASE) return ROUTES.home;
  if (url.pathname === ROUTES.login || url.pathname === ROUTES.register) return ROUTES.home;
  return `${url.pathname}${url.search}`;
}
