"use server";
import { workspace, visitorWorkspace } from "../lib/workspace";
import { ticket } from "../lib/invite";
import { signingKey } from "../lib/key";
import { site } from "../lib/auth";
export async function prepare(event: string, round: number) {
  const db = await workspace();
  const e = db.state.events.find((x) => x.id === event && x.round === round);
  if (
    !e ||
    !e.active ||
    e.closed ||
    Date.parse(e.info.until + "-03:00") <= Date.now()
  )
    throw Error("Convite indisponível");
  if (!site().startsWith("https://") || !process.env.INVITE_DATABASE_URL)
    return null;
  const key = signingKey();
  const visitor = await visitorWorkspace();
  if (visitor.owner_id !== db.owner_id || visitor.version !== db.version)
    throw Error("Atualize os convites");
  return Object.fromEntries(
    e.people.map(({ id }) => [
      id,
      new URL("/revelar#" + ticket(key, db.owner_id, e, id), site()).href,
    ]),
  );
}
