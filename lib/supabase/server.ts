import { requirePersonal } from "../mode";
import "server-only";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

// Somente em Server Actions ou Route Handlers com cookies graváveis.
export async function createActionClient() {
  requirePersonal();
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key?.startsWith("sb_publishable_"))
    throw Error("Configure a URL e a chave publicável do Supabase.");
  const jar = await cookies();
  return createServerClient(url, key, {
    cookies: {
      getAll: () => jar.getAll(),
      setAll: (changes) => {
        for (const { name, value, options } of changes)
          jar.set(name, value, options);
      },
    },
  });
}
