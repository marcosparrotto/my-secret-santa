import { personal } from "./lib/mode";
import { createServerClient } from "@supabase/ssr";
import { NextRequest, NextResponse } from "next/server";
export async function proxy(req: NextRequest) {
  if (!personal()) return NextResponse.next();
  let res = NextResponse.next({ request: req });
  const client = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll: () => req.cookies.getAll(),
        setAll: (changes) => {
          for (const c of changes) req.cookies.set(c.name, c.value);
          res = NextResponse.next({ request: req });
          for (const c of changes) res.cookies.set(c.name, c.value, c.options);
        },
      },
    },
  );
  await client.auth.getClaims();
  res.headers.set("Cache-Control", "private, no-store");
  return res;
}
export const config = { matcher: ["/"] };
