import test from "node:test";
import assert from "node:assert/strict";
import { whatsappUrl } from "../app/whatsapp.ts";
import { standard } from "../app/model.ts";

test("Abre wa.me com o telefone no caminho", () => {
  const url = new URL(whatsappUrl("5500000000000", "Olá"));
  assert.equal(url.origin, "https://wa.me");
  assert.equal(url.pathname, "/5500000000000");
});

test("Preserva emojis, caracteres especiais e link individual no texto", () => {
  const message = standard.replace("{link}", "https://example.org/revelar#teste") + "\nA & B + 50%";
  const url = new URL(whatsappUrl("5500000000000", message));
  assert.equal(url.searchParams.get("text"), message);
  assert.equal(url.hash, "");
  assert.ok(message.includes("🎄"));
});
