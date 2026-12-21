import "server-only";
import { guestDatabase } from "./guest-db";
import { type SupabaseClient } from "@supabase/supabase-js";
import { createCipheriv, createDecipheriv, randomBytes } from "node:crypto";
import { createActionClient } from "./supabase/server";
import { allowed } from "./auth";
import type { EventData } from "../app/model";
type State = { events: EventData[]; results: Map<string, Map<string, string>> };
function key() {
  return Buffer.from(process.env.WORKSPACE_KEY || "", "base64");
}
function seal(state: State, bind: string) {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", key(), iv);
  cipher.setAAD(Buffer.from(bind));
  const content = JSON.stringify({
    events: state.events,
    results: Array.from(state.results, ([id, m]) => [id, [...m]]),
  });
  const body = Buffer.concat([cipher.update(content, "utf8"), cipher.final()]);
  return Buffer.concat([iv, cipher.getAuthTag(), body]).toString("base64");
}
function unseal(payload: string, bind: string): State {
  const b = Buffer.from(payload, "base64");
  const cipher = createDecipheriv("aes-256-gcm", key(), b.subarray(0, 12));
  cipher.setAAD(Buffer.from(bind));
  cipher.setAuthTag(b.subarray(12, 28));
  const data = JSON.parse(
    Buffer.concat([cipher.update(b.subarray(28)), cipher.final()]).toString(),
  );
  return {
    events: data.events,
    results: new Map(
      data.results.map(([id, pairs]: [string, [string, string][]]) => [
        id,
        new Map(pairs),
      ]),
    ),
  };
}
export async function workspace() {
  const client = await createActionClient();
  const {
    data: { user },
  } = await client.auth.getUser();
  if (!user || !allowed(user)) throw Error("Acesso restrito");
  const owner_id = user.id;
  return read(client, owner_id);
}
export async function visitorWorkspace() {
  const sql = guestDatabase();
  const rows =
    await sql`select owner_id, version, payload from public.santa_workspace limit 2`;
  if (rows.length !== 1) throw Error("Convite indisponível");
  const { owner_id, version, payload } = rows[0];
  const state = unseal(payload, owner_id + ":" + version);
  return {
    owner_id,
    version,
    state,
    async save() {
      const next = seal(state, owner_id + ":" + (version + 1));
      const changed =
        await sql`update public.santa_workspace set version=version+1,payload=${next} where owner_id=${owner_id} and version=${version} returning version`;
      if (changed.length !== 1) throw Error("Atualização concorrente");
    },
  };
}
async function read(client: SupabaseClient, owner_id: string) {
  const table = () => client.from("santa_workspace");
  const { data, error } = await table()
    .select("version,payload")
    .eq("owner_id", owner_id)
    .maybeSingle();
  if (error) throw Error("Falha na leitura");
  const version = data?.version ?? 0;
  const state: State = data
    ? unseal(data.payload, owner_id + ":" + version)
    : { events: [], results: new Map() };
  return {
    owner_id,
    state,
    version,
    async save() {
      const row = {
        owner_id,
        version: version + 1,
        payload: seal(state, owner_id + ":" + (version + 1)),
      };
      const op = version
        ? table().update(row).eq("owner_id", owner_id).eq("version", version)
        : table().insert(row);
      const saved = await op.select("version").single();
      if (saved.error || !saved.data)
        throw Error("Não foi possível salvar. Recarregue o painel.");
      return saved.data.version as number;
    },
  };
}
