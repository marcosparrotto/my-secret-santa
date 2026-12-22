import { chromium, expect } from "@playwright/test";
const browser = await chromium.launch({ channel: "chrome" });
try {
  for (const width of [375, 1300]) {
    const p = await browser.newPage({ viewport: { width, height: 840 } });
    p.setDefaultTimeout(5000);
    await p.goto("http://localhost:3000/demo");
    const click = async (name) => {
      await p.getByRole("button", { name, exact: true }).first().click();
      expect(
        await p.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      ).toBeTruthy();
    };
    await click("Editar evento");
    await p.getByLabel("Local", { exact: true }).fill("Sala de teste");
    await click("Salvar evento");
    await expect(
      p.getByRole("article").getByText(/Sala de teste/),
    ).toBeVisible();
    await click("Participantes");
    await click("Adicionar participante");
    await p.getByLabel("Nome", { exact: true }).fill("Gabi");
    await p.getByLabel("WhatsApp com DDI").fill("5500000000001");
    await click("Salvar pessoa");
    await expect(p.getByText("Gabi", { exact: true })).toBeVisible();
    await click("Sorteio");
    await p.getByRole("checkbox").check();
    await click("Confirmar sorteio");
    await expect(p.getByText("Edição bloqueada")).toBeVisible();
    await expect(p.getByRole("button", { name: "Editar evento" })).toHaveCount(
      0,
    );
    await click("Revelar meu amigo secreto");
    await click("Revelar meu amigo secreto");
    await click("Ocultar resultado");
    await click("Revelar meu amigo secreto");
    await click("Ocultar resultado");
    await click("Painel");
    await expect(p.getByText("2 visualizações", { exact: true })).toBeVisible();
    await expect(p.locator(".stats strong").last()).toHaveText("1 / 7");
    await click("Ver histórico");
    await expect(p.getByText("Ana · 2 visualizações")).toBeVisible();
    await click("Mensagens");
    await click("Prévia");
    p.on("dialog", (d) => d.accept("CANCELAR"));
    await click("Simular envio");
    await expect(p.getByText("Simular reenvio")).toBeVisible();
    await click("Configurações");
    await expect(p.getByText("Dados bloqueados")).toBeVisible();
    await click("Sorteio");
    await click("Cancelar sorteio");
    await expect(p.getByText("Adicionar participante")).toBeVisible();
    await click("Meus eventos");
    await click("Duplicar");
    await expect(p.getByLabel("Nome do evento")).toHaveValue(
      "Natal em família (cópia)",
    );
    await click("Salvar evento");
    await expect(p.getByText("Revisar sorteio")).toBeVisible();
    await click("Meus eventos");
    await p
      .locator("section")
      .filter({
        has: p.getByRole("heading", { name: "Natal em família", exact: true }),
      })
      .getByRole("button", { name: "Editar evento" })
      .click();
    await expect(p.getByLabel("Nome do evento")).toHaveValue(
      "Natal em família",
    );
    await p.getByLabel("Nome do evento").fill("Teste de edição");
    await click("Salvar evento");
    await expect(
      p.getByRole("heading", { name: "Teste de edição" }),
    ).toBeVisible();
    console.log("OK", width);
  }
} finally {
  await browser.close();
}
