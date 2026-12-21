const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
if (!url || !key?.startsWith("sb_publishable_")) {
  console.error("Configuração pendente. Confira .env.local.");
  process.exit(1);
}
const response = await fetch(new URL("/auth/v1/settings", url), {
  headers: { apikey: key },
  redirect: "error",
  signal: AbortSignal.timeout(10000),
});
if (!response.ok) throw Error("Supabase Auth HTTP " + response.status);
console.log(
  "Supabase Auth acessível. Google habilitado:",
  (await response.json()).external?.google === true,
);
