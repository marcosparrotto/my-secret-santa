import test from "node:test";
import assert from "node:assert/strict";
import { amount, blank } from "../app/model.ts";

test("Valor do presente distingue mínimo, máximo, faixa e ausência de preço", () => {
  const format = (min, max) => amount({ ...blank, min, max }).replaceAll("\u00a0", " ");
  assert.equal(format("50", ""), "Mínimo: R$ 50,00");
  assert.equal(format("", "80"), "Máximo: R$ 80,00");
  assert.equal(format("50", "80"), "R$ 50,00 a R$ 80,00");
  assert.equal(format("", ""), "");
});
