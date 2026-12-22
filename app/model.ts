export const standard =
  "🎄 *{evento}*\nOlá, {nome}! O sorteio foi realizado!\n📅 {data}\n📍 {local}\n🎁 {valor}\nRevele seu amigo secreto: {link}\n🤫 Guarde segredo!";
export type Person = {
  id: string;
  name: string;
  phone: string;
  partner: string;
  me: boolean;
};
export const blank = {
  name: "",
  date: "",
  place: "",
  min: "",
  max: "",
  notes: "",
  message: "",
  until: "",
  text: standard,
};
export type Info = typeof blank;
export type EventData = {
  id: string;
  info: Info;
  people: Person[];
  archived: boolean;
  round: number;
  active: boolean;
  closed: boolean;
  log: string[];
  sent: string[];
  recent?: Record<string, number[]>;
  operations?: Record<string, string>;
  views: Record<string, string[]>;
};
export type Action = {
  type:
    | "load"
    | "new"
    | "duplicate"
    | "archive"
    | "delete"
    | "save"
    | "person"
    | "remove"
    | "draw"
    | "cancel"
    | "close"
    | "extend"
    | "sent"
    | "reveal";
  id: string;
  key?: string;
  info?: Info;
  person?: Person;
  round?: number;
};
export function date(s: string) {
  return s
    ? new Date(s + "-03:00").toLocaleString("pt-BR", {
        dateStyle: "short",
        timeStyle: "short",
        timeZone: "America/Sao_Paulo",
      })
    : "";
}
export function amount(i: Info) {
  const value = [i.min, i.max]
    .filter(Boolean)
    .map((n) =>
      Number(n).toLocaleString("pt-BR", { style: "currency", currency: "BRL" }),
    )
    .join(" a ");
  if (i.min && !i.max) return "Mínimo: " + value;
  if (i.max && !i.min) return "Máximo: " + value;
  return value;
}
export function issue(e: EventData) {
  if (e.people.length < 3) return "Cadastre pelo menos três pessoas.";
  if (e.people.length === 3 && e.people.some((p) => p.partner))
    return "Adicione mais uma pessoa ou desfaça o casal.";
  if (!e.info.text.includes("{link}")) return "Inclua {link} na mensagem.";
  return "";
}
