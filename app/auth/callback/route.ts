import { personal } from "../../../lib/mode";
import { NextRequest, NextResponse } from "next/server";
import { createActionClient } from "../../../lib/supabase/server";
import { allowed, site } from "../../../lib/auth";
export async function GET(req: NextRequest) {
  if (!personal()) return new NextResponse(null, { status: 404 });
  const code = req.nextUrl.searchParams.get("code");
  const client = await createActionClient();
  let path = "/?error=login";
  if (code) {
    const { error } = await client.auth.exchangeCodeForSession(code);
    if (!error) {
      const { data } = await client.auth.getUser();
      if (allowed(data.user)) path = "/";
      else {
        await client.auth.signOut({ scope: "local" });
        path = "/?error=denied";
      }
    }
  }
  const res = NextResponse.redirect(new URL(path, site()));
  res.headers.set("Cache-Control", "private, no-store");
  return res;
}
