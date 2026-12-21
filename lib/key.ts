import "server-only";
export function signingKey() {
  const key = Buffer.from(process.env.INVITE_KEY || "", "base64");
  if (
    key.length !== 32 ||
    key.equals(Buffer.from(process.env.WORKSPACE_KEY || "", "base64"))
  )
    throw Error("Chave de convite indisponível");
  return key;
}
