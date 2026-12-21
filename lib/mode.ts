export function personal() {
  return (
    process.env.APP_MODE === "personal" &&
    (!process.env.VERCEL || process.env.VERCEL_ENV === "production")
  );
}
export function requirePersonal() {
  if (!personal()) throw Error("Painel pessoal desativado");
}
