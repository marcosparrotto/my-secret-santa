import { test } from "node:test";
import assert from "node:assert/strict";
import { allow } from "../lib/limits.ts";
import { ticket, validToken } from "../lib/invite.ts";
import { randomBytes } from "node:crypto";
import { personal } from "../lib/mode.ts";
import { actionSchema } from "../lib/validation.ts";
test("Demonstração padrão e isolamento de previews", () => {
  delete process.env.APP_MODE;
  assert.equal(personal(), false);
  process.env.APP_MODE = "personal";
  process.env.VERCEL = "1";
  process.env.VERCEL_ENV = "preview";
  assert.equal(personal(), false);
  process.env.VERCEL_ENV = "production";
  assert.equal(personal(), true);
});
test("Limite de leituras e renovação da janela", () => {
  assert.ok(allow("test", 1, 0));
  assert.equal(allow("test", 1, 1), false);
  assert.ok(allow("test", 1, 60000));
});
test("Convite assinado antes de consultar o banco", () => {
  const key = randomBytes(32);
  const token = ticket(key, "owner", { id: "test", round: 1 }, "guest");
  assert.ok(validToken(key, token));
  assert.equal(validToken(randomBytes(32), token), false);
  assert.equal(validToken(key, token.slice(1)), false);
});
test("Validação recusa atributos inesperados e datas sem formato", () => {
  assert.equal(
    actionSchema.safeParse({ type: "load", id: "", owner: "other" }).success,
    false,
  );
  assert.equal(
    actionSchema.safeParse({ type: "extend", id: "event", key: "invalid" })
      .success,
    false,
  );
});
