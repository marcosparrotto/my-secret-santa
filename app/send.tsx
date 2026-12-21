"use client";
import { useState, useEffect } from "react";
import { whatsappUrl } from "./whatsapp";
import { prepare } from "./prepare";
import { amount, date, Info, Person } from "./model";
export function useInvites(event: string, round: number, enabled: boolean) {
  const [attempt, retry] = useState(0);
  const request = enabled ? event + ":" + round + ":" + attempt : "";
  const [loaded, set] = useState<{
    request: string;
    urls: Record<string, string> | null;
    error: boolean;
  }>();
  useEffect(() => {
    if (!request) return;
    let current = true;
    prepare(event, round)
      .then((urls) => {
        if (current) set({ request, urls, error: false });
      })
      .catch(() => {
        if (current) set({ request, urls: null, error: true });
      });
    return () => {
      current = false;
    };
  }, [event, round, request]);
  const active = loaded?.request === request ? loaded : undefined;
  return {
    urls: active?.urls,
    failed: active?.error,
    retry: () => retry((x) => x + 1),
  };
}
export function Send({
  url,
  preview,
  person,
  event,
  round,
  info,
  sent,
  confirmSend,
}: {
  url?: string;
  preview: boolean;
  person: Person;
  event: string;
  round: number;
  info: Info;
  sent: boolean;
  confirmSend: () => Promise<boolean>;
}) {
  const [copyStatus, setCopyStatus] = useState("");
  const mobile =
    typeof window !== "undefined" &&
    /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent);
  const storage = "santa:" + event + ":" + round + ":" + person.id;
  const [pending, P] = useState(
    () => typeof window !== "undefined" && !!sessionStorage.getItem(storage),
  );
  const [saving, setSaving] = useState(false);
  const [failed, setFailed] = useState(false);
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
      {preview && <pre>{message}</pre>}
      {pending ? (
        <div>
          {failed && (
            <p role="alert">
              Não foi possível confirmar. Tente novamente sem reenviar a
              mensagem.
            </p>
          )}
          <p>Você enviou a mensagem para {person.name}?</p>
          <div className="line">
            <button
              type="button"
              disabled={saving}
              onClick={async () => {
                setSaving(true);
                setFailed(false);
                const saved = await confirmSend();
                setSaving(false);
                if (!saved) {
                  setFailed(true);
                  return;
                }
                sessionStorage.removeItem(storage);
                P(false);
              }}
            >
              {saving ? "Salvando…" : "Sim, enviei"}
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
      ) : !url ? (
        <button disabled>Enviar pelo WhatsApp</button>
      ) : (
        <a
          className="inline-flex rounded-xl bg-green-800 text-white p-3 mt-3 font-semibold"
          target="_blank"
          rel="noopener noreferrer"
          href={whatsappUrl(person.phone, message, mobile)}
          onClick={() => {
            sessionStorage.setItem(storage, "1");
            P(true);
          }}
        >
          {sent ? "Reenviar" : "Enviar"} pelo WhatsApp
        </a>
      )}
      {!pending && !sent && (
        <button
          type="button"
          className="soft"
          onClick={() => {
            setFailed(false);
            sessionStorage.setItem(storage, "1");
            P(true);
          }}
        >
          Já enviei pelo WhatsApp
        </button>
      )}
      {url && (
        <div>
          <button
            type="button"
            className="soft"
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(message);
                setCopyStatus("Mensagem copiada!");
              } catch {
                setCopyStatus("Abra a prévia e copie o texto manualmente.");
              }
            }}
          >
            Copiar mensagem
          </button>
          <span role="status">{copyStatus}</span>
        </div>
      )}
    </>
  );
}
