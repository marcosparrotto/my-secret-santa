"use client";
import { useEffect, useState } from "react";
import { visit } from "../guest";
import { date, amount, blank } from "../model";
export default function Reveal() {
  const [card, C] = useState<Awaited<ReturnType<typeof visit>>>(),
    [phase, H] = useState(""),
    [sound, S] = useState(true),
    [error, E] = useState(false);
  useEffect(() => {
    const load = () => {
      C(undefined);
      H("");
      visit(location.hash.slice(1))
        .then(C)
        .catch(() => E(true));
    };
    load();
    window.addEventListener("hashchange", load);
    window.addEventListener("pageshow", load);
    return () => {
      window.removeEventListener("hashchange", load);
      window.removeEventListener("pageshow", load);
    };
  }, []);
  async function open() {
    const token = location.hash.slice(1);
    const audio = sound && window.AudioContext ? new AudioContext() : null;
    function bell(f: number) {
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
    try {
      for (const x of [3, 2, 1]) {
        H(String(x));
        bell(880);
        await new Promise((r) => setTimeout(r, 1000));
      }
      if (token !== location.hash.slice(1)) return;
      const next = await visit(token, crypto.randomUUID());
      if (token === location.hash.slice(1)) {
        C(next);
        H("");
        if (next) [1046, 1318, 1568].forEach(bell);
      }
    } catch {
      E(true);
    } finally {
      if (audio) setTimeout(() => audio.close(), 1200);
    }
  }
  if (error || !card)
    return (
      <main>
        {error
          ? "Não foi possível consultar o convite. Atualize a página."
          : card === null
            ? "Convite inválido ou encerrado."
            : "Carregando convite…"}
      </main>
    );
  return (
    <main className="winter">
      <button disabled={!!phase} onClick={() => S(!sound)}>
        Som {sound ? "ligado" : "desligado"}
      </button>
      <article className="holiday">
        <small>✦ {card.name} ✦</small>
        <h1>Olá, {card.guest}!</h1>
        <p>
          {[date(card.date), card.place, amount({ ...blank, ...card })]
            .filter(Boolean)
            .join(" · ")}
        </p>
        <p>{card.message}</p>
        <div className="stage" aria-live="polite">
          {phase ? (
            <h1>{phase}</h1>
          ) : card.result ? (
            <>
              <p>Você tirou</p>
              <h1>{card.result}</h1>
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
          ) : (
            <div className="box">
              <em />
              <b />
            </div>
          )}
        </div>
        <button
          disabled={!!phase}
          onClick={() => (card.result ? C({ ...card, result: "" }) : open())}
        >
          {card.result ? "Ocultar resultado" : "Revelar meu amigo secreto"}
        </button>
        <p>{card.notes}</p>
      </article>
    </main>
  );
}
