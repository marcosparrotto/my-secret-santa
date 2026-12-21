"use server";
import { visitorWorkspace } from "../lib/workspace";
import { personal } from "../lib/mode";
import { signingKey } from "../lib/key";
import { allow } from "../lib/limits";
import { match, validToken } from "../lib/invite";
export async function visit(token: string, operation?: string) {
  if (!personal() || !process.env.INVITE_DATABASE_URL) return null;
  const key = signingKey();
  if (!validToken(key, token)) return null;
  if (
    operation !== undefined &&
    (typeof operation !== "string" ||
      !/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(
        operation,
      ))
  )
    return null;
  if (!allow(token, 20)) throw Error("Aguarde um minuto.");
  for (let attempt = 0; attempt < 3; attempt++) {
    const db = await visitorWorkspace();
    const hit = match(key, db.owner_id, db.state.events, token);
    if (!hit) return null;
    const { e, p } = hit;
    const { name, date, place, min, max, message, notes } = e.info;
    const card = { name, date, place, min, max, message, notes, guest: p.name };
    if (!operation) return { ...card, result: "" };
    const result = e.people.find(
      (x) => x.id === db.state.results.get(e.id)?.get(p.id),
    )?.name;
    if (!result) return null;
    const now = new Date().toLocaleString("pt-BR", {
      timeZone: "America/Sao_Paulo",
    });
    const ops = (e.operations ??= {});
    if (ops[p.id] !== operation) {
      const activity = (e.recent ??= {});
      const times = (activity[p.id] ?? []).filter(
        (t) => Date.now() - t < 60000,
      );
      if (times.length >= 6) throw Error("Aguarde um minuto.");
      activity[p.id] = [...times, Date.now()];
      ops[p.id] = operation;
      (e.views[p.id] ??= []).push(now);
      e.log.unshift(
        now + " · #" + e.round + " · Revelação pelo link de " + p.name,
      );
      try {
        await db.save();
      } catch {
        continue;
      }
    }
    return { ...card, result };
  }
  throw Error("Tente novamente");
}
