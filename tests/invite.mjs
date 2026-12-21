import { ticket, match } from "../lib/invite.ts";
import test from "node:test";
import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
test("Link por pessoa e rodada, validade e cancelamento", () => {
  const key = randomBytes(32);
  const e = {
    id: "event",
    round: 1,
    active: true,
    closed: false,
    people: [{ id: "a" }, { id: "b" }],
    info: { until: "" },
  };
  const token = ticket(key, "org", e, "a");
  assert.equal(match(key, "org", [e], token).p.id, "a");
  assert.notEqual(ticket(key, "org", e, "b"), token);
  for (const changes of [
    { round: 2 },
    { active: false },
    { closed: true },
    { info: { until: "2000-01-01T00:00" } },
  ])
    assert.equal(match(key, "org", [{ ...e, ...changes }], token), undefined);
});
