import { personal } from "../lib/mode";
import Panel from "./Panel";
import { login, logout } from "./login";
import { createActionClient } from "../lib/supabase/server";
import { allowed } from "../lib/auth";
import { TreePine } from "lucide-react";
import Link from "next/link";
import { redirect } from "next/navigation";
export default async function Entry({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; code?: string }>;
}) {
  if (!personal())
    return (
      <main className="winter">
        <article className="holiday landing">
          <TreePine size={48} className="mx-auto" />
          <h1>My Secret Santa</h1>
          <p>
            Experimente um sorteio de amigo secreto com seis participantes
            fictícios.
          </p>
          <Link
            className="relative inline-block rounded-xl bg-amber-50 text-red-900 font-bold p-4 my-6"
            href="/demo"
          >
            Explorar demonstração
          </Link>
          <p>Os dados ficam nesta aba. Nenhuma mensagem será enviada.</p>
        </article>
      </main>
    );
  const { error, code } = await searchParams;
  if (code) redirect("/auth/callback?code=" + encodeURIComponent(code));
  const client = await createActionClient();
  const { data } = await client.auth.getUser();
  if (allowed(data.user) && error !== "logout") {
    if (error) redirect("/");
    return <Panel demo={false} />;
  }
  return (
    <main className="winter">
      <article className="holiday landing">
        <TreePine size={48} className="mx-auto" />
        <h1>My Secret Santa</h1>
        <p>
          Organize seu amigo secreto ou experimente um sorteio com dados
          fictícios.
        </p>
        {(error || data.user) && (
          <p role="alert">
            {error === "denied" || (!error && data.user)
              ? "Acesso exclusivo da conta organizadora."
              : error === "logout"
                ? "Não foi possível encerrar a sessão. Tente novamente."
                : "Não foi possível concluir o login. Tente novamente."}
          </p>
        )}
        <form className="access" action={data.user ? logout : login}>
          <button>{data.user ? "Sair" : "Entrar com Google"}</button>
        </form>
        <Link href="/demo" className="demo-entry">
          Acessar demonstração
        </Link>
        <p className="text-sm">Sem login · Dados fictícios apenas nesta aba</p>
      </article>
    </main>
  );
}
