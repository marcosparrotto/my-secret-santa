import { PGlite } from "@electric-sql/pglite";
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
test("Somente a identidade Google confirmada do organizador pode salvar e ler", async () => {
  const db = new PGlite();
  const a = "00000000-0000-4000-8000-000000000001",
    b = "00000000-0000-4000-8000-000000000002";
  try {
    await db.exec(`create schema santa;revoke all on schema santa from public;
 create role authenticated;create role anon;create schema auth;
 create function auth.uid() returns uuid language sql stable as $$ select current_setting('test.uid')::uuid $$;
 create table auth.users(id uuid primary key,email text,email_confirmed_at timestamptz,raw_app_meta_data jsonb);
 create table auth.identities(user_id uuid,provider text,identity_data jsonb);
 insert into auth.users values ('${a}','admin@example.org',now(),'{"provider":"google"}'),('${b}','other@example.org',now(),'{"provider":"google"}');
 insert into auth.identities select id,'google',jsonb_build_object('email',email) from auth.users;`);
    await db.exec(
      readFileSync(
        "supabase/migrations/20261221012631_organizer_workspace.sql",
        "utf8",
      ),
    );
    await db.exec(
      `insert into santa.organizer(email) values ('admin@example.org');set role authenticated; set test.uid='${a}';insert into public.santa_workspace values ('${a}',1,repeat('x',80))`,
    );
    const read = async () =>
      (await db.query("select version from public.santa_workspace")).rows;
    assert.equal((await read()).length, 1);
    await db.exec(`set test.uid='${b}'`);
    assert.equal((await read()).length, 0);
    await assert.rejects(
      db.exec(
        `insert into public.santa_workspace values ('${b}',1,repeat('x',80))`,
      ),
      /row-level security/,
    );
    await db.exec("reset role;set role anon");
    await assert.rejects(read(), /permission denied/);
  } finally {
    await db.close();
  }
});
