import test from "node:test";
import assert from "node:assert/strict";
import { draw } from "../lib/draw.ts";
for (let n = 3; n <= 30; n++)
  test(n + " participantes", () => {
    const ids = Array.from({ length: n }, (_, i) => String(i));
    for (let k = 0; k <= Math.floor(n / 2); k++) {
      const pairs = Array.from({ length: k }, (_, i) =>
        ids.slice(i * 2, i * 2 + 2),
      );
      if (n === 3 && k) {
        assert.throws(() => draw(ids, pairs));
        continue;
      }
      for (let r = 0; r < 20; r++) {
        const d = draw(ids, pairs);
        assert.deepEqual(new Set(d.values()), new Set(ids));
        for (const id of ids) {
          assert.notEqual(d.get(id), id);
          assert.notEqual(d.get(d.get(id)), id);
        }
        for (const [a, b] of pairs) {
          assert.notEqual(d.get(a), b);
          assert.notEqual(d.get(b), a);
        }
      }
    }
  });
test("entradas inválidas", () => {
  for (const list of [
    ["a", "b"],
    ["a", "a", "c"],
    Array.from({ length: 31 }, (_, i) => String(i)),
  ])
    assert.throws(() => draw(list, []));
  for (const c of [
    [
      ["a", "b"],
      ["b", "c"],
    ],
    [["a", "a"]],
    [["a", "x"]],
  ])
    assert.throws(() => draw(["a", "b", "c", "d"], c));
});
