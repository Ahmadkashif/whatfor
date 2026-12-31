// Takes the pictures in docs/screenshots and the example sheet from a running server. usage: node tools/shots.mjs [address] [folder]
import { mkdirSync } from "node:fs";
import { chromium } from "@playwright/test";
const at = process.argv[2] ?? "http://127.0.0.1:5203", out = process.argv[3] ?? "docs/screenshots", browser = await chromium.launch({ channel: process.env.PW_CHANNEL }); mkdirSync(out, { recursive: true });
for (const [size, viewport] of [["", { width: 1280, height: 800 }], ["-phone", { width: 360, height: 740 }]]) {
  const page = await browser.newPage({ viewport, deviceScaleFactor: size ? 2 : 1 }); page.on("pageerror", (e) => console.log("ERROR", page.url(), e.message));
  const shot = async (name, path, fullPage = true) => { if (path) await page.goto(path.startsWith("http") ? path : at + path); await page.waitForTimeout(350); await page.screenshot({ path: `${out}/${name}${size}.png`, fullPage }); const wide = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth); if (wide > 0) console.log("WIDE", name + size, wide); };
  await shot("home", "/", false);
  if (process.env.ALL) await shot("home-all", "/");
  if (!size || process.env.ALL) for (const n of ["how-it-works", "method", "pricing", ...(process.env.ALL ? ["help", "contact", "scripts"] : [])]) await shot(n, `/${n}`);
  await page.goto(at); await page.getByRole("button", { name: "Open a sample counter" }).first().click(); await page.waitForURL("**/app"); await page.locator(".open li").first().waitFor();
  await page.getByLabel("What's it for?").fill("The buyer sent a check for too much, so I'm sending the rest to the movers."); await page.getByText("Someone they've never met").click(); await page.getByText("Not yet").click(); await shot("counter");
  if (!size) { const got = page.waitForEvent("download"); await page.locator(".open a").last().click(); await page.waitForURL("**/app/talks/**"); await page.getByRole("link", { name: "In Spanish (PDF)" }).click(); await (await got).saveAs(`${out}/sheet-spanish.pdf`); }
  if (!size || process.env.ALL) for (const n of ["talks", "month", "practice", ...(process.env.ALL ? ["house", "history", "settings", "scripts"] : [])]) await shot(n, `/app/${n}`, n !== "talks");
  await page.goto(`${at}/app`); await page.getByRole("button", { name: "Let them answer on their own phone" }).click(); await page.waitForURL("**/app/talks/**"); await page.locator(".qr").waitFor(); await shot("code");
  if (size) { await page.goto(await page.locator(".phone-box code").innerText()); await shot("sender-start"); await page.getByRole("button", { name: "Español" }).click(); await page.getByText("Una empresa, un banco o una oficina").click(); await page.getByText("Todavía no").click(); await page.getByText("Me dijeron qué decir aquí").click(); await page.getByLabel("¿Alguna de estas historias se parece a la suya?").selectOption("bank"); await page.getByRole("button", { name: "Mostrar mis respuestas" }).click(); await page.locator(".told").waitFor(); await shot("sender"); }
}
await browser.close();
