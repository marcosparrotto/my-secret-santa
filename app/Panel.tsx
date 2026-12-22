"use client";
import { Send, useInvites } from "./send";
import Link from "next/link";
import { useState, useEffect } from "react";
import {
  Pencil,
  LockKeyhole,
  TreePine,
  LayoutGrid,
  Users,
  Shuffle,
  MessageCircle,
  History,
  Settings,
  CalendarDays,
  Gift,
  ArrowLeft,
  Volume2,
  VolumeX,
} from "lucide-react";
import { logout } from "./login";
import { adminAction } from "./demo";
import { change, seed } from "../lib/events";
import { actionSchema } from "../lib/validation";
async function act(a: Action, demo: boolean, version: number) {
  if (!demo) return adminAction(a, version);
  const raw = sessionStorage.getItem("santa-demo-v1");
  const data = raw ? JSON.parse(raw) : null;
  const state: ReturnType<typeof seed> = data
    ? {
        events: data.events,
        results: new Map(
          data.results.map(([id, pairs]: [string, [string, string][]]) => [
            id,
            new Map(pairs),
          ]),
        ),
      }
    : seed();
  const parsed = actionSchema.safeParse(a);
  if (!parsed.success)
    return {
      events: state.events,
      version,
      error: "Confira os valores e o telefone com DDI.",
      result: "",
    };
  const r = change(state, parsed.data);
  sessionStorage.setItem(
    "santa-demo-v1",
    JSON.stringify({
      events: r.events,
      results: Array.from(state.results, ([id, pairs]) => [id, [...pairs]]),
    }),
  );
  return { ...r, version };
}
import {
  Action,
  EventData,
  Person,
  blank,
  standard,
  date,
  amount,
  issue,
} from "./model";
const tabs = [
  "Meus eventos",
  "Visão geral",
  "Participantes",
  "Sorteio",
  "Mensagens",
  "Histórico",
  "Configurações",
];
const icons = [
  CalendarDays,
  LayoutGrid,
  Users,
  Shuffle,
  MessageCircle,
  History,
  Settings,
];
const empty = { name: "", id: "", phone: "", partner: "", me: false };
export default function Panel({ demo }: { demo: boolean }) {
  const [archive, setArchive] = useState(false),
    [loaded, ready] = useState(false);
  const [version, V] = useState(0);
  const [clock, tick] = useState(Date.now);
  useEffect(() => {
    const timer = setInterval(() => tick(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);
  const [list, L] = useState<EventData[]>([]),
    [id, I] = useState(""),
    [tab, T] = useState(1),
    [msg, M] = useState(""),
    [busy, B] = useState(false),
    [form, F] = useState<Person | null>(null),
    [search, Q] = useState(""),
    [guest, G] = useState(""),
    [phase, H] = useState(""),
    [sound, S] = useState(true),
    [preview, P] = useState(""),
    [text, X] = useState("");
  useEffect(() => {
    act({ type: "load", id: "" }, demo, 0)
      .then((r) => {
        L(r.events);
        ready(true);
        V(r.version);
        if (!r.events.some((x) => !x.archived)) T(0);
        if (r.error) M(r.error);
      })
      .catch(() =>
        M("Falha ao carregar. Atualize a página para entrar novamente."),
      );
  }, [demo]);
  const active = list.filter((x) => !x.archived);
  const visible = list.filter((x) => x.archived === archive);
  const e: EventData = active.find((x) => x.id === id) ||
    active[0] || {
      id: "",
      info: blank,
      people: [],
      archived: false,
      round: 0,
      active: false,
      closed: false,
      log: [],
      sent: [],
      views: {},
    };

  function editControl(item: EventData) {
    return item.active ? (
      <span className="flex items-center gap-2 text-sm">
        <LockKeyhole size={16} /> Edição bloqueada
      </span>
    ) : (
      <button
        type="button"
        className="soft"
        disabled={busy}
        onClick={() => {
          I(item.id);
          go(6);
        }}
      >
        <Pencil size={17} />
        Editar evento
      </button>
    );
  }
  function go(t: number) {
    X("");
    T(t);
    M("");
    F(null);
    Q("");
    P("");
    G("");
    H("");
    window.scrollTo(0, 0);
  }
  async function run(
    type: Action["type"],
    extra: Partial<Action> = {},
    next?: number,
  ) {
    B(true);
    M("");
    try {
      const r = await act(
        { type, id: e.id, round: e.round, ...extra },
        demo,
        version,
      );
      V(r.version);
      L(r.events);
      if (r.error) {
        M(r.error);
        return false;
      }
      if (type === "duplicate" || type === "new") {
        I(r.events[0].id);
        setArchive(false);
      }
      if (type === "archive" || type === "delete")
        M(
          type === "delete"
            ? "Evento excluído."
            : archive
              ? "Evento restaurado em Ativos."
              : "Evento movido para Arquivados.",
        );
      if (next !== undefined) go(next);
      else if (type === "save" || type === "extend") M("Alterações salvas.");
      if (type === "reveal") H(r.result);
      return true;
    } catch {
      M("Falha na conexão. Atualize o painel.");
      return false;
    } finally {
      B(false);
    }
  }
  const canSend =
    !demo &&
    e.active &&
    !e.closed &&
    !(Date.parse(e.info.until + "-03:00") <= clock);
  const invites = useInvites(e.id, e.round, tab === 4 && canSend);
  if (!loaded) return <main>{msg || "Carregando eventos…"}</main>;
  const i = e.info,
    people = e.people,
    n = people.length,
    locked = e.active,
    done = e.closed || Date.parse(i.until + "-03:00") <= clock;
  const sent = e.sent.length,
    seen = Object.keys(e.views).length,
    totalViews = Object.values(e.views).reduce(
      (sum, entries) => sum + entries.length,
      0,
    ),
    viewSummary =
      totalViews === 1 ? "1 visualização" : totalViews + " visualizações",
    owner = people.find((p) => p.me);
  const repeated = (p: Person) =>
    people.some((x) => x.id !== p.id && x.phone === p.phone);
  const who = (key: string) => people.find((x) => x.id === key);
  const rows = people.filter((p) =>
    (p.name + p.phone).toLowerCase().includes(search.toLowerCase()),
  );
  const find = (
    <input
      placeholder="Buscar nome ou telefone"
      aria-label="Buscar"
      value={search}
      onChange={(a) => Q(a.target.value)}
    />
  );
  const details = (
    <p>{[date(i.date), i.place, amount(i)].filter(Boolean).join(" · ")}</p>
  );
  const person = who(guest);
  async function open() {
    B(true);
    const audio = sound && window.AudioContext ? new AudioContext() : null;
    function tone(f: number) {
      if (!audio) return;
      const o = audio.createOscillator(),
        g = audio.createGain();
      o.frequency.value = f;
      g.gain.value = 0.1;
      g.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + 0.8);
      o.connect(g).connect(audio.destination);
      o.start();
      o.stop(audio.currentTime + 0.85);
    }
    for (const x of [3, 2, 1]) {
      H(String(x));
      tone(880);
      await new Promise((r) => setTimeout(r, 1000));
    }
    await run("reveal", { key: guest });
    [1046, 1318, 1568].forEach(tone);
    if (audio) setTimeout(() => audio.close(), 1200);
  }
  if (person)
    return (
      <main className="winter">
        <div className="line">
          <button disabled={busy} onClick={() => go(tab)}>
            <ArrowLeft /> Painel
          </button>
          <button
            disabled={busy}
            aria-label="Som"
            aria-pressed={sound}
            onClick={() => S(!sound)}
          >
            {sound ? <Volume2 /> : <VolumeX />}
          </button>
        </div>
        <article className="holiday">
          <small>✦ {i.name} ✦</small>
          <h1>Olá, {person.name}!</h1>
          {details}
          <p>{i.message}</p>
          <div className="stage" aria-live="polite">
            {!phase ? (
              <div className="box">
                <em />
                <b />
              </div>
            ) : busy ? (
              <h1>{phase}</h1>
            ) : msg ? (
              <p>{msg}</p>
            ) : (
              <>
                <p>Você tirou</p>
                <h1>{phase}</h1>
                {Array.from({ length: 40 }, (_, j) => (
                  <u
                    key={j}
                    style={{
                      left: ((j * 37) % 100) + "%",
                      animationDelay: j * 0.033 + "s",
                    }}
                  />
                ))}
              </>
            )}
          </div>
          <button disabled={busy} onClick={() => (phase ? H("") : open())}>
            {phase ? "Ocultar resultado" : "Revelar meu amigo secreto"}
          </button>
          <p>{i.notes}</p>
        </article>
      </main>
    );
  const summary = (
    <section>
      <h2>
        {n} participantes · {people.filter((x) => x.partner).length / 2} casais
      </h2>
      {details}
      <p>Sem autoatribuições, trocas recíprocas ou sorteios entre parceiros.</p>
      <p>
        Validade —{" "}
        {date(i.until) ||
          (i.date ? "24 horas após o encontro" : "Até encerramento manual")}
      </p>
      {people.some(repeated) && (
        <p>
          ⚠ Telefone compartilhado por{" "}
          {people
            .filter(repeated)
            .map((p) => p.name)
            .join(", ")}
        </p>
      )}
    </section>
  );
  return (
    <div className="shell">
      <aside>
        <h2>
          <TreePine /> My Secret Santa
        </h2>
        <nav>
          {tabs.map((label, j) => {
            const Icon = icons[j];
            return (
              <button
                key={label}
                className={tab === j ? "selected" : ""}
                onClick={() => go(j)}
                disabled={busy || (!active.length && j !== 0)}
              >
                <Icon size={18} />
                {label}
              </button>
            );
          })}
        </nav>
        {demo ? (
          <Link href="/" className="underline">
            Início
          </Link>
        ) : (
          <form className="access" action={logout}>
            <Link className="block underline mb-4" href="/demo">
              Acessar demonstração
            </Link>
            <button className="soft">Sair</button>
          </form>
        )}
      </aside>
      <main>
        <div className="line">
          <small>{demo ? "DEMONSTRAÇÃO LOCAL" : "PAINEL DO ORGANIZADOR"}</small>
          {active.length > 0 && (
            <select
              aria-label="Evento"
              value={e.id}
              onChange={(a) => {
                I(a.target.value);
                go(1);
              }}
            >
              {active.map((x) => (
                <option key={x.id} value={x.id}>
                  {x.info.name}
                </option>
              ))}
            </select>
          )}
        </div>
        <div className="line">
          <h1 className="min-w-0">
            {tab === 1
              ? i.name
              : tab === 6 && !locked
                ? "Editar evento"
                : tabs[tab]}
          </h1>
          {tab === 1 && editControl(e)}
        </div>
        <p>
          {demo
            ? "Demonstração nesta aba · Use dados fictícios. Nenhuma mensagem será enviada."
            : "Salvo no Supabase · Confirme cada envio no WhatsApp."}
        </p>
        {msg && <p role="alert">{msg}</p>}
        <fieldset disabled={busy} key={e.id + ":" + tab}>
          {tab === 0 && (
            <>
              <form
                onSubmit={(a) => {
                  a.preventDefault();
                  run(
                    "new",
                    {
                      info: {
                        ...blank,
                        name: String(new FormData(a.currentTarget).get("name")),
                      },
                    },
                    6,
                  );
                }}
              >
                <input name="name" placeholder="Nome do novo evento" required />
                <button>Novo evento</button>
              </form>
              <div className="flex gap-2 flex-wrap">
                {[false, true].map((flag) => (
                  <button
                    key={String(flag)}
                    aria-pressed={archive === flag}
                    className={archive === flag ? "" : "soft"}
                    onClick={() => {
                      setArchive(flag);
                      M("");
                    }}
                  >
                    {flag ? "Arquivados" : "Ativos"} (
                    {flag ? list.length - active.length : active.length})
                  </button>
                ))}
              </div>
              {!visible.length && (
                <section>
                  {archive
                    ? "Nenhum evento arquivado."
                    : "Nenhum evento ativo. Crie um evento ou restaure um em Arquivados."}
                </section>
              )}
              {visible.map((x) => (
                <section key={x.id}>
                  <h2>
                    {x.info.name} {x.archived ? "· Arquivado" : ""}
                  </h2>
                  <p>{x.people.length} participantes</p>
                  <div className="line">
                    {x.archived ? (
                      <button
                        style={{ background: "#9d2636" }}
                        onClick={() => {
                          const name = prompt(
                            "Excluir definitivamente “" +
                              x.info.name +
                              "”? Serão apagados participantes, resultados e histórico deste evento. Para confirmar, digite o nome do evento.",
                          );
                          if (name === null) return;
                          if (name !== x.info.name) {
                            M("Nome diferente. Nada foi excluído.");
                            return;
                          }
                          run("delete", {
                            id: x.id,
                            round: x.round,
                            key: name,
                          });
                        }}
                      >
                        Excluir definitivamente
                      </button>
                    ) : (
                      <>
                        <button
                          onClick={() => {
                            I(x.id);
                            go(1);
                          }}
                        >
                          Abrir
                        </button>
                        {editControl(x)}
                      </>
                    )}
                    <button
                      className="soft"
                      onClick={() => run("duplicate", { id: x.id }, 6)}
                    >
                      Duplicar
                    </button>
                    <button
                      className="soft"
                      onClick={() =>
                        run("archive", { id: x.id, round: x.round })
                      }
                    >
                      {x.archived ? "Restaurar" : "Arquivar"}
                    </button>
                  </div>
                </section>
              ))}
            </>
          )}
          {tab === 1 && (
            <>
              <article className="hero">
                <small>
                  {!locked
                    ? "EM PREPARAÇÃO"
                    : done
                      ? "ENCERRADO"
                      : "SORTEIO REALIZADO"}
                </small>
                <h2>
                  {locked
                    ? "Acompanhe a surpresa"
                    : "Tudo pronto para começar?"}
                </h2>
                {details}
                <button onClick={() => go(locked ? 4 : 3)}>
                  {locked ? "Ver mensagens" : "Revisar sorteio"}
                </button>
                <Gift className="art" />
              </article>
              <div className="stats">
                {["Participantes", "Envios", "Revelações"].map((s, j) => (
                  <button key={s} onClick={() => go([2, 4, 5][j])}>
                    {s}
                    <strong>
                      {[n, sent, seen][j]}
                      {j > 0 ? " / " + n : ""}
                    </strong>
                    {j > 0 && (
                      <progress max={n || 1} value={j === 1 ? sent : seen} />
                    )}
                  </button>
                ))}
              </div>
              {locked && (
                <section className="line">
                  <div>
                    <b>{viewSummary}</b>
                    <p>
                      Inclui suas consultas e aberturas repetidas. A barra de
                      revelações conta cada participante uma vez.
                    </p>
                  </div>
                  <button className="soft" onClick={() => go(5)}>
                    Ver histórico
                  </button>
                </section>
              )}
              {owner && locked && !done && (
                <button onClick={() => G(owner.id)}>Revelar meu amigo secreto</button>
              )}
              {summary}
              <button className="soft" onClick={() => go(2)}>
                Ver participantes
              </button>
            </>
          )}
          {tab === 2 && (
            <>
              {find}
              {!locked && !form && (
                <button onClick={() => F(empty)}>Adicionar participante</button>
              )}
              {form && (
                <form
                  onSubmit={(a) => {
                    a.preventDefault();
                    run("person", { key: form.id, person: form }, 2);
                  }}
                >
                  <label>
                    Nome
                    <input
                      required
                      value={form.name}
                      onChange={(a) => F({ ...form, name: a.target.value })}
                    />
                  </label>
                  <label>
                    WhatsApp com DDI
                    <input
                      required
                      type="tel"
                      value={form.phone}
                      onChange={(a) =>
                        F({ ...form, phone: a.target.value.replace(/\D/g, "") })
                      }
                    />
                  </label>
                  <label>
                    Parceiro(a)
                    <select
                      value={form.partner}
                      onChange={(a) => F({ ...form, partner: a.target.value })}
                    >
                      <option value="">Sem parceiro</option>
                      {people
                        .filter(
                          (p) =>
                            p.id !== form.id &&
                            (!p.partner || p.partner === form.id),
                        )
                        .map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.name}
                          </option>
                        ))}
                    </select>
                  </label>
                  <label>
                    <input
                      type="checkbox"
                      checked={form.me}
                      onChange={(a) => F({ ...form, me: a.target.checked })}
                    />{" "}
                    Este participante sou eu
                  </label>
                  <div className="line">
                    <button>Salvar pessoa</button>
                    <button
                      type="button"
                      className="soft"
                      onClick={() => F(null)}
                    >
                      Voltar
                    </button>
                  </div>
                </form>
              )}
              {rows.map((p) => (
                <section className="line" key={p.id}>
                  <div>
                    <b>
                      {p.name}
                      {p.me ? " · Você" : ""}
                    </b>
                    <p>
                      {p.phone}
                      {repeated(p) ? " · Compartilhado" : ""}{" "}
                      {p.partner ? " ♥ " + who(p.partner)?.name : ""}
                    </p>
                  </div>
                  {!locked && (
                    <div className="line">
                      <button
                        className="soft"
                        onClick={() => {
                          F(p);
                          window.scrollTo(0, 0);
                        }}
                      >
                        Editar
                      </button>
                      <button
                        className="soft"
                        onClick={() =>
                          confirm("Remover " + p.name + "?") &&
                          run("remove", { key: p.id }, 2)
                        }
                      >
                        Remover
                      </button>
                    </div>
                  )}
                </section>
              ))}
            </>
          )}
          {tab === 3 && (
            <>
              {summary}
              <section>
                {people.map((p) => (
                  <p key={p.id}>
                    {p.name} · {p.phone}{" "}
                    {p.partner ? " ♥ " + who(p.partner)?.name : ""}
                  </p>
                ))}
              </section>
              {!locked ? (
                <form
                  onSubmit={(a) => {
                    a.preventDefault();
                    run("draw", {}, 1);
                  }}
                >
                  <p>{issue(e) || "✓ Combinação possível"}</p>
                  <label>
                    <input required type="checkbox" /> Revisei os dados. Após o
                    sorteio, alterações exigem cancelamento, exceto prorrogar ou
                    encerrar.
                  </label>
                  <button disabled={!!issue(e)}>Confirmar sorteio</button>
                </form>
              ) : (
                <button
                  onClick={() => {
                    const key = seen
                      ? prompt(
                          "Já houve revelações. Digite CANCELAR para invalidar todos os links.",
                        )
                      : confirm("Cancelar e invalidar todos os links?")
                        ? "ok"
                        : null;
                    if (key) run("cancel", { key }, 2);
                  }}
                >
                  Cancelar sorteio
                </button>
              )}
            </>
          )}
          {tab === 4 && (
            <>
              {!locked && (
                <p>
                  Edite o modelo em Configurações e sorteie para liberar o
                  envio.
                </p>
              )}
              {demo && (
                <p>
                  Envio simulado. Para enviar pelo WhatsApp,{" "}
                  <Link href="/" className="underline">
                    entre com Google
                  </Link>
                  .
                </p>
              )}
              {locked && done && (
                <p>
                  Evento encerrado ou convite vencido. Confira a validade em
                  Configurações.
                </p>
              )}
              {canSend &&
                (invites.failed ? (
                  <section role="alert">
                    Não foi possível carregar os convites.{" "}
                    <button onClick={invites.retry}>Tentar novamente</button>
                  </section>
                ) : invites.urls === null ? (
                  <p role="alert">
                    Envio indisponível neste endereço. Abra o painel de
                    produção.
                  </p>
                ) : !invites.urls ? (
                  <p role="status">Preparando os links…</p>
                ) : (
                  <p>
                    Confira o destinatário e confirme o envio no WhatsApp.
                    Depois, registre aqui se enviou.
                  </p>
                ))}
              {find}
              {rows.map((p) => (
                <section key={p.id}>
                  <div className="line">
                    <b>
                      {p.name} ·{" "}
                      {e.sent.includes(p.id) ? "Enviado" : "Pendente"}
                      {locked && (
                        <span className="block text-sm font-normal">
                          Visualizações: {e.views[p.id]?.length ?? 0}
                        </span>
                      )}
                    </b>
                    <button
                      className="soft"
                      onClick={() => P(preview === p.id ? "" : p.id)}
                    >
                      Prévia
                    </button>
                  </div>
                  {canSend && (
                    <Send
                      key={e.id + ":" + e.round + ":" + p.id}
                      event={e.id}
                      round={e.round}
                      person={p}
                      info={i}
                      sent={e.sent.includes(p.id)}
                      url={invites.urls?.[p.id]}
                      preview={preview === p.id}
                      confirmSend={() => run("sent", { key: p.id })}
                    />
                  )}
                  {preview === p.id && (
                    <>
                      {!canSend && (
                        <pre>
                          {i.text
                            .replace(
                              /\{(nome|evento|data|local|valor|link)\}/g,
                              (_, k: string) =>
                                new Map([
                                  ["nome", p.name],
                                  ["evento", i.name],
                                  ["data", date(i.date)],
                                  ["local", i.place],
                                  ["valor", amount(i)],
                                  ["link", "[link individual simulado]"],
                                ]).get(k) || "",
                            )
                            .replace(/^(📅|📍|🎁) *$/gm, "")}
                        </pre>
                      )}
                      {locked && !done && (
                        <div className="line">
                          {demo && (
                            <button
                              onClick={() =>
                                confirm(
                                  "Simulação do WhatsApp. Confirmar envio para " +
                                    p.name +
                                    "?",
                                ) && run("sent", { key: p.id })
                              }
                            >
                              {e.sent.includes(p.id)
                                ? "Simular reenvio"
                                : "Simular envio"}
                            </button>
                          )}
                          <button className="soft" onClick={() => G(p.id)}>
                            Abrir como {p.name}
                          </button>
                        </div>
                      )}
                    </>
                  )}
                </section>
              ))}
            </>
          )}
          {tab === 5 && (
            <>
              <h2>{viewSummary} nesta rodada</h2>
              {people.map((p) => {
                const v = e.views[p.id] || [];
                return (
                  <section key={p.id}>
                    <b>
                      {p.name} ·{" "}
                      {v.length === 1
                        ? "1 visualização"
                        : v.length + " visualizações"}
                    </b>
                    {v.length > 0 && (
                      <p>
                        Primeira {v[0]} · Última {v.at(-1)}
                      </p>
                    )}
                  </section>
                );
              })}
              <h2>Atividade</h2>
              {e.log.map((l, j) => (
                <p key={j}>{l}</p>
              ))}
            </>
          )}
          {tab === 6 &&
            (locked ? (
              <section>
                <h2>Dados bloqueados</h2>
                <p>{date(i.until) || "Sem vencimento"}</p>
                {!e.closed && (
                  <>
                    <form
                      onSubmit={(a) => {
                        a.preventDefault();
                        run("extend", {
                          key: String(
                            new FormData(a.currentTarget).get("until"),
                          ),
                        });
                      }}
                    >
                      <input type="datetime-local" name="until" required />
                      <button>Prorrogar validade</button>
                    </form>
                    <button
                      onClick={() =>
                        confirm("Encerrar definitivamente os links?") &&
                        run("close")
                      }
                    >
                      Encerrar evento
                    </button>
                  </>
                )}
              </section>
            ) : (
              <form
                onSubmit={(a) => {
                  a.preventDefault();
                  run(
                    "save",
                    {
                      info: Object.fromEntries(
                        new FormData(a.currentTarget),
                      ) as typeof blank,
                    },
                    1,
                  );
                }}
              >
                {Object.keys(blank).map((key, j) => (
                  <label key={key}>
                    {
                      [
                        "Nome do evento",
                        "Data e hora · Brasília",
                        "Local",
                        "Mínimo (R$)",
                        "Máximo (R$)",
                        "Observações e regras",
                        "Mensagem do organizador",
                        "Validade · Brasília",
                        "Mensagem do WhatsApp",
                      ][j]
                    }
                    {j === 8 ? (
                      <textarea
                        name="text"
                        rows={8}
                        defaultValue={i.text}
                        onChange={(a) => X(a.target.value)}
                      />
                    ) : (
                      <input
                        name={key}
                        required={!j}
                        type={
                          [1, 7].includes(j)
                            ? "datetime-local"
                            : [3, 4].includes(j)
                              ? "number"
                              : "text"
                        }
                        min="0"
                        step={j === 3 || j === 4 ? "0.01" : undefined}
                        defaultValue={i[key as keyof typeof blank]}
                      />
                    )}
                  </label>
                ))}
                <p>
                  {text && !text.includes("{link}")
                    ? "Inclua {link}."
                    : "{nome} · {evento} · {data} · {local} · {valor} · {link}"}
                </p>
                <button
                  type="button"
                  className="soft"
                  onClick={(a) => {
                    a.currentTarget.form!.querySelector("textarea")!.value =
                      standard;
                    X(standard);
                  }}
                >
                  Restaurar padrão
                </button>
                <div className="line">
                  <button>Salvar evento</button>
                  <button type="button" className="soft" onClick={() => go(1)}>
                    Cancelar
                  </button>
                </div>
              </form>
            ))}
        </fieldset>
      </main>
    </div>
  );
}
