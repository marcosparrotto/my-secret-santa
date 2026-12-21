import test from "node:test";
import assert from "node:assert/strict";
import { whatsappUrl } from "../app/whatsapp.ts";
import { standard } from "../app/model.ts";

for (const mobile of [false, true]) {
  test("Mensagem preserva emojis e link no " + (mobile ? "celular" : "computador"), () => {
    const message = standard.replace("{link}", "https://example.org/revelar#teste") + "\nA & B + 50%";
    const url = new URL(whatsappUrl("5500000000000", message, mobile));
    assert.equal(url.hostname, mobile ? "api.whatsapp.com" : "web.whatsapp.com");
    assert.equal(url.searchParams.get("text"), message);
    assert.equal(url.searchParams.get("phone"), "5500000000000");
    assert.equal(url.hash, "");
    assert.ok(url.searchParams.get("text").includes("🎄"));
  });
}
