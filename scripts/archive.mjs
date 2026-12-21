import { chromium, expect } from "@playwright/test";
const b = await chromium.launch({ channel: "chrome" });
try {
  const p = await b.newPage({ viewport: { width: 375, height: 810 } });
  p.setDefaultTimeout(4000);
  await p.goto("http://localhost:3000/demo");
  const click = (name) => p.getByRole("button", { name, exact: true }).click();
  await click("Meus eventos");
  await click("Arquivar");
  await click("Arquivados (1)");
  await expect(p.getByLabel("Evento", { exact: true })).toHaveCount(0);
  await click("Restaurar");
  await click("Ativos (1)");
  await click("Arquivar");
  await click("Arquivados (1)");
  for (const answer of ["errado", "Natal em família"]) {
    p.once("dialog", (d) => d.accept(answer));
    await click("Excluir definitivamente");
    await expect(
      p.getByText(
        answer === "errado"
          ? "Nome diferente. Nada foi excluído."
          : "Evento excluído.",
      ),
    ).toBeVisible();
  }
  await p.reload();
  await expect(p.getByText("Arquivados (0)")).toBeVisible();
  await p.getByPlaceholder("Nome do novo evento").fill("Teste");
  await click("Novo evento");
  await expect(p.getByLabel("Nome do evento")).toHaveValue("Teste");
  console.log("OK");
} finally {
  await b.close();
}
