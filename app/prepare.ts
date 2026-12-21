"use server";
import { workspace, visitorWorkspace } from "../lib/workspace";
import { ticket, match } from "../lib/invite";
import { signingKey } from "../lib/key";
import { site } from "../lib/auth";
export async function prepare(event: string, round: number, id: string) {
  const db = await workspace();
  const e = db.state.events.find((x) => x.id === event && x.round === round);
  if (!e || !e.people.some((p) => p.id === id))
    throw Error("Convite indisponível");
  if (!site().startsWith("https://") || !process.env.INVITE_DATABASE_URL)
    return "";
  const key = signingKey();
  const token = ticket(key, db.owner_id, e, id);
  const visitor = await visitorWorkspace();
  if (!match(key, visitor.owner_id, visitor.state.events, token))
    throw Error("Convite inválido");
  return new URL("/revelar#" + token, site()).href;
}
