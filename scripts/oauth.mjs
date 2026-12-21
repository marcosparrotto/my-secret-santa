import { chromium, expect } from "@playwright/test";
process.loadEnvFile(".env.local");
const browser = await chromium.launch({ channel: "chrome" });
try {
  const p = await browser.newPage();
  p.setDefaultTimeout(10000);
  await p.goto("http://localhost:3000/auth/callback?code=invalid");
  await expect(p.getByText(/Não foi possível concluir/)).toBeVisible();
  await expect(p.getByText("Participantes")).toHaveCount(0);
  await p.goto("http://localhost:3000");
  await p.route("https://accounts.google.com/**", (r) =>
    r.fulfill({ status: 200, body: "Mock Google" }),
  );
  await p.getByRole("button", { name: "Entrar com Google" }).click();
  await p.waitForURL("https://accounts.google.com/**");
  const url = new URL(p.url());
  expect(url.searchParams.get("redirect_uri")).toBe(
    new URL("/auth/v1/callback", process.env.NEXT_PUBLIC_SUPABASE_URL).href,
  );
  console.log("OAuth OK até o redirecionamento ao Google");
} finally {
  await browser.close();
}
