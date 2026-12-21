import "server-only";
import postgres from "postgres";
import { requirePersonal } from "./mode";
let connection: ReturnType<typeof postgres> | undefined;
export function guestDatabase() {
  requirePersonal();
  const value = process.env.INVITE_DATABASE_URL;
  if (!value) throw Error("Convites desativados");
  const url = new URL(value);
  if (
    !/^santa_delivery(\.[a-z0-9]+)?$/.test(url.username) ||
    url.search ||
    !url.hostname.endsWith(".pooler.supabase.com")
  )
    throw Error("Use a conexão exclusiva dos convites.");
  return (connection ??= postgres(value, {
    ssl: { rejectUnauthorized: true },
    prepare: false,
    max: 1,
    idle_timeout: 10,
    connect_timeout: 5,
  }));
}
