"use client";
import { useState, useEffect } from "react";
import { prepare } from "./prepare";
import { amount, date, Info, Person } from "./model";
export function Send({
  person,
  event,
  round,
  info,
  sent,
  confirmSend,
}: {
  person: Person;
  event: string;
  round: number;
  info: Info;
  sent: boolean;
  confirmSend: () => void;
}) {
  const [url, U] = useState(""),
    [error, E] = useState(false),
    [pending, P] = useState(false);
  const storage = "santa:" + event + ":" + round + ":" + person.id;
  useEffect(() => {
    let live = true;
    prepare(event, round, person.id)
      .then((x) => {
        if (live) U(x);
      })
      .catch(() => {
        if (live) E(true);
      });
    if (sessionStorage.getItem(storage)) queueMicrotask(() => P(true));
    return () => {
      live = false;
    };
  }, [event, round, person.id, storage]);
  const message = info.text
    .replace(
      /\{(nome|evento|data|local|valor|link)\}/g,
      (_, k: string) =>
        new Map([
          ["nome", person.name],
          ["evento", info.name],
          ["data", date(info.date)],
          ["local", info.place],
          ["valor", amount(info)],
          ["link", url || "[link individual]"],
        ]).get(k) || "",
    )
    .replace(/^(📅|📍|🎁) *$/gm, "");
  return (
    <>
      <pre>{message}</pre>
      {error ? (
        <p>Recarregue o painel para conferir a validade do convite.</p>
      ) : !url ? (
        <p>
          Envio disponível após configurar o domínio HTTPS e a chave do servidor
          na Vercel.
        </p>
      ) : pending ? (
        <div>
          <p>Você enviou a mensagem para {person.name}?</p>
          <div className="line">
            <button
              onClick={() => {
                sessionStorage.removeItem(storage);
                P(false);
                confirmSend();
              }}
            >
              Sim, enviei
            </button>
            <button
              className="soft"
              onClick={() => {
                sessionStorage.removeItem(storage);
                P(false);
              }}
            >
              Ainda não
            </button>
          </div>
        </div>
      ) : (
        <a
          className="inline-block rounded-xl bg-green-800 text-white p-3 mb-3"
          target="_blank"
          rel="noopener noreferrer"
          href={
            "https://wa.me/" +
            person.phone +
            "?text=" +
            encodeURIComponent(message)
          }
          onClick={() => {
            sessionStorage.setItem(storage, "1");
            P(true);
          }}
        >
          {sent ? "Reenviar" : "Enviar"} pelo WhatsApp
        </a>
      )}
    </>
  );
}
