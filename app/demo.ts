"use server";
import { workspace } from "../lib/workspace";
import { change, create } from "../lib/events";
import { actionSchema } from "../lib/validation";
import type { Action } from "./model";
export async function adminAction(input: Action, expected: number) {
  return applyAction(input, expected, 2);
}
async function applyAction(
  input: Action,
  expected: number,
  retries: number,
): Promise<ReturnType<typeof change> & { version: number }> {
  const db = await workspace();
  const parsed = actionSchema.safeParse(input);
  const original = { events: db.state.events, result: "", version: db.version };
  if (!parsed.success)
    return {
      ...original,
      error: "Confira os campos, valores e o telefone com DDI.",
    };
  const a = parsed.data;
  if (a.type !== "load" && a.type !== "sent" && db.version !== expected)
    return {
      ...original,
      error: "O painel mudou. Recarregue antes de prosseguir.",
    };
  if (!db.version && !db.state.events.length)
    db.state.events.push(create("Meu primeiro evento"));
  // A reveal can advance the version while the organizer is in WhatsApp.
  // Only merge confirmations for the same active round and participant.
  if (a.type === "sent") {
    const event = db.state.events.find((item) => item.id === a.id);
    if (
      !event?.active ||
      event.round !== a.round ||
      !a.key ||
      !event.people.some((person) => person.id === a.key)
    )
      return { ...original, error: "Confira o participante e a rodada atual." };
    if (event.sent.includes(a.key)) return { ...original, error: "" };
  }
  const r = change(db.state, a);
  if (r.error || (a.type === "load" && db.version))
    return { ...r, version: db.version };
  try {
    return { ...r, version: await db.save() };
  } catch {
    if (a.type === "sent" && retries > 0)
      return applyAction(input, expected, retries - 1);
    const fresh = await workspace();
    return {
      events: fresh.state.events,
      result: "",
      version: fresh.version,
      error: "Não foi possível salvar. Recarregue o painel.",
    };
  }
}
