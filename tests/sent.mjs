import test from "node:test";
import assert from "node:assert/strict";
import { registerHooks } from "node:module";

const hooks = registerHooks({
  resolve(id, ctx, next) {
    if (id === "../lib/workspace")
      return {
        shortCircuit: true,
        url: "data:text/javascript,export const workspace=()=>globalThis.fakeWorkspace()",
      };
    return next(
      id.startsWith(".") && !id.endsWith(".ts") && !id.endsWith(".js") ? id + ".ts" : id,
      ctx,
    );
  },
});
let data, version, conflicts;
export async function workspace() {
  const state = structuredClone(data);
  return {
    state,
    version,
    async save() {
      if (conflicts-- > 0) {
        data.events[0].views["1"] = ["hoje"];
        version++;
        throw Error("conflito");
      }
      data = state;
      return ++version;
    },
  };
}
globalThis.fakeWorkspace = workspace;
const { adminAction } = await import("../app/demo.ts");
const { seed } = await import("../lib/events.ts");
hooks.deregister();
test("Confirmação após revelação preserva visualizações e não duplica o envio", async () => {
  data = seed();
  version = 4;
  conflicts = 1;
  const event = data.events[0];
  event.active = true;
  event.round = 2;
  const action = { type: "sent", id: event.id, key: "0", round: 2 };
  assert.ok((await adminAction({ ...action, round: 1 }, 3)).error);
  assert.ok((await adminAction({ ...action, type: "close" }, 3)).error);
  assert.equal((await adminAction(action, 3)).error, "");
  assert.equal((await adminAction(action, 3)).error, "");
  assert.deepEqual(data.events[0].sent, ["0"]);
  assert.deepEqual(data.events[0].views["1"], ["hoje"]);
  assert.equal(data.events[0].log.length, 1);
  assert.equal(version, 6);
  conflicts = 5;
  assert.ok((await adminAction({ ...action, key: "2" }, 6)).error);
  assert.deepEqual(data.events[0].sent, ["0"]);
});
