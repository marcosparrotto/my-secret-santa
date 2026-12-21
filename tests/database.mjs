import { PGlite } from "@electric-sql/pglite";
import { readFileSync } from "node:fs";
import test from "node:test";
import assert from "node:assert/strict";
test("migração, isolamento e trocas recíprocas", async () => {
  const db = new PGlite();
  try {
    await db.exec(readFileSync("supabase/migrations/20261221011046_initial.sql", "utf8"));
    assert.equal(
      (
        await db.query(
          "select * from pg_tables where schemaname='santa' and rowsecurity",
        )
      ).rows.length,
      8,
    );
    await db.exec(
      "insert into santa.events(owner_id,name) values(gen_random_uuid(),'Teste');insert into santa.draws(event_id,snapshot) select id,'{}' from santa.events;insert into santa.draw_members select id,gen_random_uuid(),'{}' from santa.draws,generate_series(1,3);insert into santa.assignments select a.draw_id,a.id,b.id from santa.draw_members a join santa.draw_members b on a.id<>b.id limit 1",
    );
    await assert.rejects(
      db.exec(
        "insert into santa.assignments select draw_id,recipient,giver from santa.assignments",
      ),
      /no_reciprocal/,
    );
  } finally {
    await db.close();
  }
});
