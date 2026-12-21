"use server";
import { redirect } from "next/navigation";
import { createActionClient } from "../lib/supabase/server";
import { site } from "../lib/auth";
export async function login() {
  const client = await createActionClient();
  const { data, error } = await client.auth.signInWithOAuth({
    provider: "google",
    options: {
      redirectTo: site() + "/auth/callback",
      queryParams: { prompt: "select_account" },
    },
  });
  if (error || !data.url) redirect("/?error=login");
  redirect(data.url);
}
export async function logout() {
  const client = await createActionClient();
  const { error } = await client.auth.signOut({ scope: "local" });
  if (error) redirect("/?error=logout");
  redirect("/");
}
