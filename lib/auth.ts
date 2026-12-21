import "server-only";
import type { User } from "@supabase/supabase-js";
export function allowed(u: User | null) {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  return Boolean(
    email &&
    u?.email_confirmed_at &&
    u.email?.toLowerCase() === email &&
    u.app_metadata.provider === "google" &&
    u.identities?.some(
      (i) =>
        i.provider === "google" &&
        i.identity_data?.email?.toLowerCase() === email,
    ),
  );
}
export function site() {
  return (
    process.env.SITE_URL?.replace(/\/$/, "") ||
    (process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? "https://" + process.env.VERCEL_PROJECT_PRODUCTION_URL
      : "http://localhost:3000")
  );
}
