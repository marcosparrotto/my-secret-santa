import { type Action, blank, type EventData, issue, date } from "../app/model";
import { draw } from "./draw";
const randomUUID = () => crypto.randomUUID();
export function create(name: string): EventData {
  return {
    id: randomUUID(),
    info: { ...blank, name },
    people: [],
    active: false,
    closed: false,
    archived: false,
    round: 0,
    log: [],
    sent: [],
    views: {},
  };
}
export function seed() {
  const e = create("Natal em família");
  Object.assign(e.info, {
    date: new Date().getFullYear() + 1 + "-12-24T19:00",
    place: "Casa da vovó",
    min: "100",
    max: "150",
  });
  e.people = ["Ana", "Bruno", "Clara", "Daniel", "Elisa", "Felipe"].map(
    (name, i) => ({
      id: String(i),
      name,
      phone: "550000000000" + i,
      partner: i < 4 ? String(i ^ 1) : "",
      me: !i,
    }),
  );
  return { events: [e], results: new Map<string, Map<string, string>>() };
}

export function change(
  { events, results }: ReturnType<typeof seed>,
  a: Action,
) {
  const e = events.find((x) => x.id === a.id);
  const now = new Date().toLocaleString("pt-BR", {
    timeZone: "America/Sao_Paulo",
  });
  let result = "",
    error = "";
  try {
    const t = a.type;
    if ((t === "new" || t === "duplicate") && events.length >= 100)
      throw Error("Limite de eventos atingido.");
    if (t === "new" || t === "duplicate") {
      const n = create(a.info?.name.trim() || "");
      if (t === "duplicate" && e) {
        n.info = {
          ...e.info,
          name: e.info.name + " (cópia)",
          date: "",
          until: "",
        };
        n.people = structuredClone(e.people);
      } else if (!n.info.name) throw Error("Informe o nome.");
      events.unshift(n);
    } else if (t !== "load") {
      if (!e || a.round !== e.round)
        throw Error("Evento atualizado. Confira a rodada.");
      const log = (s: string) =>
        e.log.unshift(now + " · #" + e.round + " · " + s);
      const k = a.key || "",
        p = e.people.find((x) => x.id === k);
      const deadline = Date.parse(e.info.until + "-03:00");
      if (t === "delete") {
        if (!e.archived || k !== e.info.name)
          throw Error("Arquive o evento e confirme o nome para excluir.");
        results.delete(e.id);
        events.splice(events.indexOf(e), 1);
      } else if (t === "archive") e.archived = !e.archived;
      else if (t === "cancel" && e.active) {
        if (Object.keys(e.views).length && k !== "CANCELAR")
          throw Error("Já houve revelações. Digite CANCELAR.");
        results.delete(e.id);
        e.active = false;
        e.closed = false;
        e.views = {};
        e.sent = [];
        log("Sorteio cancelado e links invalidados");
      } else if (t === "extend" && e.active && !e.closed) {
        if (!(Date.parse(k + "-03:00") > Math.max(Date.now(), deadline || 0)))
          throw Error("Escolha uma data posterior ao prazo atual.");
        e.info.until = k;
        log("Prazo prorrogado até " + date(k));
      } else if (t === "close" && e.active) {
        e.closed = true;
        log("Encerrado");
      } else if ((t === "sent" || t === "reveal") && e.active && p) {
        if (e.closed || deadline <= Date.now())
          throw Error("Evento encerrado.");
        if (t === "sent") {
          if (!e.sent.includes(k)) e.sent.push(k);
          log("Envio confirmado para " + p.name);
        } else {
          result =
            e.people.find((x) => x.id === results.get(e.id)?.get(k))?.name ||
            "";
          if (!result) throw Error("Simulação indisponível.");
          (e.views[k] ??= []).push(now);
          log("Revelação pelo link de " + p.name);
        }
      } else if (e.active) throw Error("Evento bloqueado.");
      else if (t === "save" && a.info) {
        const i = a.info;
        if (
          !i.name.trim() ||
          !i.text.includes("{link}") ||
          (i.min && i.max && +i.min > +i.max)
        )
          throw Error("Confira nome, valores e {link}.");
        e.info = { ...i };
      } else if (t === "remove") {
        e.people = e.people.filter((x) => x.id !== k);
        for (const x of e.people) if (x.partner === k) x.partner = "";
      } else if (t === "person" && a.person) {
        const v = a.person;
        if (
          !v.name.trim() ||
          !/^\d{10,15}$/.test(v.phone) ||
          (!p && e.people.length >= 30)
        )
          throw Error(
            "Confira nome e telefone (10 a 15 dígitos). Limite de 30 pessoas.",
          );
        const id = p?.id || randomUUID();
        const mate = e.people.find((x) => x.id === v.partner);
        if (
          v.partner &&
          (!mate || mate.id === id || (mate.partner && mate.partner !== id))
        )
          throw Error("Parceiro indisponível.");
        for (const x of e.people) {
          if (x.partner === id) x.partner = "";
          if (v.me) x.me = false;
        }
        if (mate) mate.partner = id;
        const row = { ...v, id, name: v.name.trim() };
        if (p) Object.assign(p, row);
        else e.people.push(row);
      } else if (t === "draw") {
        if (issue(e)) throw Error(issue(e));
        const limit =
          e.info.until ||
          (e.info.date
            ? new Date(Date.parse(e.info.date + "Z") + 86400000)
                .toISOString()
                .slice(0, 16)
            : "");
        if (limit && Date.parse(limit + "-03:00") <= Date.now())
          throw Error("Atualize a validade em Configurações.");
        results.set(
          e.id,
          draw(
            e.people.map((x) => x.id),
            e.people
              .filter((x) => x.partner && x.id < x.partner)
              .map((x) => [x.id, x.partner]),
          ),
        );
        e.info.until = limit;
        e.active = true;
        e.round++;
        log("Sorteio de " + e.people.length + " participantes");
      } else throw Error("Ação indisponível. Atualize o painel.");
    }
  } catch (err) {
    error = (err as Error).message;
  }
  return { events, result, error };
}
