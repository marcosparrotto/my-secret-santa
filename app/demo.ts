"use server";
import { workspace } from "../lib/workspace";
import { change, create } from "../lib/events";
import { actionSchema } from "../lib/validation";
import type { Action } from "./model";
export async function adminAction(input: Action, expected: number) {
  const db = await workspace();
  const parsed = actionSchema.safeParse(input);
  const original = { events: db.state.events, result: "", version: db.version };
  if (!parsed.success)
    return {
      ...original,
      error: "Confira os campos, valores e o telefone com DDI.",
    };
  const a = parsed.data;
  if (a.type !== "load" && db.version !== expected)
    return {
      ...original,
      error: "O painel mudou. Recarregue antes de prosseguir.",
    };
  if (!db.version && !db.state.events.length)
    db.state.events.push(create("Meu primeiro evento"));
  const r = change(db.state, a);
  if (r.error || (a.type === "load" && db.version))
    return { ...r, version: db.version };
  try {
    return { ...r, version: await db.save() };
  } catch {
    const fresh = await workspace();
    return {
      events: fresh.state.events,
      result: "",
      version: fresh.version,
      error: "Não foi possível salvar. Recarregue o painel.",
    };
  }
}
