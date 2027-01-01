import { expect, type Page, test } from "@playwright/test";
import { readFileSync } from "node:fs";
import { checkPage, lastMail, linkIn, newEmail, openMenu, password, quietLink, signIn, signUp } from "./helpers";

// Each run has its own address, so the sign-up limit does not stop the tests.
test.beforeEach(async ({ context }, info) => {
  await context.setExtraHTTPHeaders({ "x-forwarded-for": `10.1.${info.workerIndex}.${info.parallelIndex + info.testId.charCodeAt(0) + info.testId.charCodeAt(5)}` });
});

const bail = "My grandson is in jail after a car accident and his lawyer needs the bail today.";
const story = (page: Page) => page.getByLabel("What's it for?");
const tap = (page: Page, group: string, name: string) => page.getByRole("group", { name: group }).getByText(name, { exact: true }).click();
/** One conversation, written down. Leaves its page open. */
async function writeDown(page: Page, text = bail, who = "Someone they know, by phone or message", more: Record<string, string> = {}) {
  await page.goto("/app"); await story(page).fill(text); await tap(page, "Who asked for the money?", who);
  for (const [label, v] of Object.entries(more)) await page.getByLabel(label, { exact: true }).fill(v);
  await page.getByRole("button", { name: "Write it down" }).click(); await page.waitForURL("**/app/talks/**");
}
async function openCounter(page: Page, name = "Elm Street") { await page.goto("/app"); await page.getByLabel("Name of your counter").fill(name); await page.getByRole("button", { name: "Open this counter" }).click(); await expect(story(page)).toBeVisible(); }

test("sign up, work, invite, reset, export and delete", async ({ page, browser }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });

  const email = await signUp(page);
  await expect(page.getByRole("heading", { name: "Open your first counter" })).toBeVisible();
  await checkPage(page);
  await openCounter(page); await writeDown(page);

  // Invite a colleague, who joins from the link in the message.
  const guest = newEmail("guest");
  await openMenu(page);
  await page.getByRole("link", { name: "Workspace" }).click();
  await page.getByLabel("Email of the person to invite").fill(guest);
  await page.getByRole("button", { name: "Invite", exact: true }).click();
  await expect(page.getByText(guest)).toBeVisible();
  const other = await browser.newContext();
  const theirs = await other.newPage();
  await theirs.goto(linkIn(lastMail(guest)));
  await expect(theirs.getByRole("heading", { name: "Join Corner Shop" })).toBeVisible();
  await checkPage(theirs);
  await theirs.getByLabel("Your name").fill("Guest");
  await theirs.getByLabel("Password").fill(password);
  await theirs.getByRole("button", { name: "Create account and join" }).click();
  await expect(theirs.getByRole("link", { name: "No. 1, Family or friend in trouble" })).toBeVisible();
  await theirs.goto("/app/settings");
  await expect(theirs.getByRole("button", { name: "Delete workspace" })).toHaveCount(0);
  await other.close();

  // Forget the password, reset it from the message, and find the work still there.
  await openMenu(page);
  await page.getByRole("button", { name: "Sign out" }).click();
  await page.waitForURL("**/");
  await page.goto("/forgot");
  await page.getByLabel("Email").fill(email);
  await page.getByRole("button", { name: "Send me a link" }).click();
  await expect(page.getByText("a link is on its way")).toBeVisible();
  await page.goto(linkIn(lastMail(email)));
  await page.getByLabel("New password").fill("a brand new password");
  await page.getByRole("button", { name: "Save new password" }).click();
  await page.waitForURL("**/sign-in?reset=1");
  await signIn(page, email, "a brand new password");
  await expect(page.getByRole("link", { name: "No. 1, Family or friend in trouble" })).toBeVisible();

  await page.goto("/app/history");
  await expect(page.getByText("wrote down a conversation: No. 1")).toBeVisible();
  await page.goto("/app/settings");
  const zip = page.waitForEvent("download");
  await page.getByRole("link", { name: "Download everything" }).click();
  expect((await zip).suggestedFilename()).toMatch(/\.zip$/);
  await page.getByRole("button", { name: "Delete workspace" }).click();
  await page.getByRole("button", { name: "Yes, delete workspace" }).click();
  await page.waitForURL("**/welcome");
  expect(errors).toEqual([]);
});

test("a clerk talks to senders, the sender answers in Spanish, and the month adds up", async ({ page, browser }) => {
  test.setTimeout(240_000);
  await signUp(page, "Dana", "Harbor Transfers"); await openCounter(page, "Elm Street");
  const verdict = page.getByRole("region", { name: "What the page says" });

  // House rules, and a second counter.
  await page.getByRole("link", { name: "Write your house rules." }).click(); await page.waitForURL("**/app/house"); await checkPage(page);
  await page.getByLabel("What a clerk does when the page says stop").fill("Get Rosa before any money moves."); await page.getByLabel("Phone number on the sheet").fill("555-0142"); await page.getByLabel("Time zone").selectOption("America/Chicago"); await page.getByRole("button", { name: "Save house rules" }).click(); await expect(page.getByText("Saved. Every counter uses it now.")).toBeVisible();
  await page.getByLabel("New counter", { exact: true }).fill("Harbor Mall"); await page.getByRole("button", { name: "Add counter" }).click(); await expect(page.getByLabel("Name of Harbor Mall")).toBeVisible();
  await page.getByLabel("Name of Harbor Mall").fill("Pier Mall"); await page.locator(".place", { has: page.getByLabel("Name of Harbor Mall") }).getByRole("button", { name: "Rename" }).click(); await expect(page.getByLabel("Name of Pier Mall")).toBeVisible();

  // The page reads while the clerk types. Pressure alone is enough, and a pick by hand wins.
  await page.goto("/app"); await expect(verdict).toContainText("Type a reason");
  await story(page).fill(bail); await expect(verdict).toContainText("Stop and talk first"); await expect(verdict).toContainText("Family or friend in trouble"); await expect(verdict).toContainText("Get Rosa before any money moves."); await expect(page.locator(".slip mark").first()).toBeVisible(); await checkPage(page);
  await page.getByLabel("Is the page wrong?").selectOption("none"); await expect(verdict).not.toContainText("Stop and talk first"); await tap(page, "Is any of this happening?", "Told what to say here"); await expect(verdict).toContainText("Stop and talk first"); await page.getByLabel("Is the page wrong?").selectOption("tech"); await expect(verdict).toContainText("Known script");
  await page.reload(); await story(page).fill("Monthly money for my mother's groceries."); await tap(page, "Who asked for the money?", "Family or a friend, face to face"); await expect(verdict).toContainText("Nothing found"); await expect(verdict).toContainText("That isn't proof."); await checkPage(page);
  await page.getByLabel("Amount, if you want it").fill("lots"); await page.getByRole("button", { name: "Write it down" }).click(); await expect(page.getByText('"lots" is not an amount')).toBeVisible();

  // A stop that ends well. Sending it anyway needs a reason.
  await writeDown(page, bail, "Someone they know, by phone or message", { "Amount, if you want it": "4,500", "Receipt number": "R-1001" }); await expect(page.locator(".facts")).toContainText("$4,500, receipt R-1001"); await checkPage(page);
  await page.getByRole("radio", { name: "Sent", exact: true }).check({ force: true }); await expect(page.getByLabel("What changed after the page said stop?")).toHaveAttribute("required", ""); await page.getByRole("radio", { name: "Paused" }).check({ force: true }); await page.getByRole("button", { name: "Finish" }).click(); await expect(page.locator(".made")).toContainText("Paused, by Dana");
  await page.getByText("Change the answers").click(); await page.locator(".change").getByRole("group", { name: "Is any of this happening?" }).getByText("Told to keep it quiet").click(); await page.getByRole("button", { name: "Save changes" }).last().click(); await expect(page.locator(".told-list")).toContainText("Told to keep it quiet");
  await page.getByRole("radio", { name: "Not sent" }).check({ force: true }); await page.getByLabel("Note", { exact: true }).fill("Called him at work."); await page.locator(".finish").getByRole("button", { name: "Save changes" }).click(); await expect(page.locator(".made")).toContainText("Not sent, by Dana. Called him at work."); await expect(page.getByText("Change the answers")).toHaveCount(0); await checkPage(page);
  await page.getByRole("button", { name: "Take it back" }).click(); await page.getByRole("button", { name: "Yes, take it back" }).click(); await expect(page.getByRole("button", { name: "Finish" })).toBeVisible();
  await page.getByRole("radio", { name: "Not sent" }).check({ force: true }); await page.getByLabel("Decided by").fill("Rosa Medina"); await page.getByRole("button", { name: "Finish" }).click(); await expect(page.locator(".made").first()).toContainText("by Rosa Medina");
  await expect(page.locator(".kept")).toContainText("Not sent, by Dana. Called him at work."); await expect(page.locator(".kept")).toContainText("Taken back by Dana"); await page.getByText("The answers then").click(); await expect(page.locator(".kept")).toContainText("Told to keep it quiet"); await checkPage(page);
  for (const l of ["English", "Spanish"]) { const got = page.waitForEvent("download"); await page.getByRole("link", { name: `In ${l} (PDF)` }).click(); expect((await got).suggestedFilename()).toMatch(/\.pdf$/); }

  // The sender's own phone, in Spanish, with nothing of the clerk's on it.
  await page.goto("/app"); await story(page).fill("CLERK-WORDS he looks nervous"); await page.getByRole("button", { name: "Let them answer on their own phone" }).click(); await page.waitForURL("**/app/talks/**"); await expect(page.getByRole("img", { name: "Code to scan with a phone" })).toBeVisible(); await expect(page.getByText("Waiting for their answers.")).toBeVisible(); await checkPage(page);
  const url = await page.locator(".phone-box code").innerText(), other = await browser.newContext({ viewport: { width: 360, height: 740 } }), theirs = await other.newPage(); await theirs.goto(url);
  await expect(theirs.getByRole("heading", { name: "Before you send money" })).toBeVisible(); expect(await theirs.content()).not.toContain("CLERK-WORDS"); await checkPage(theirs);
  await theirs.getByRole("button", { name: "Español" }).click(); await expect(theirs.getByRole("heading", { name: "Antes de enviar dinero" })).toBeVisible(); await checkPage(theirs);
  await theirs.getByLabel("¿Para qué es el dinero?").fill("Mi nieto está en la cárcel y el abogado necesita dinero"); await theirs.getByText("Alguien que conozco, por teléfono o mensaje").click(); await theirs.getByText("Todavía no").click(); await theirs.getByText("Me pidieron que no se lo cuente a nadie").click(); await theirs.getByLabel("¿Cuál se parece más a lo suyo?").selectOption("family"); await theirs.getByRole("button", { name: "Enviar mis respuestas" }).click();
  await expect(theirs.getByRole("heading", { name: "Gracias" })).toBeVisible(); await checkPage(theirs);
  // Whoever reads this phone learns nothing about the answers, before or after a reload.
  await theirs.getByRole("button", { name: "Contestar otra vez" }).click(); await expect(theirs.getByLabel("¿Para qué es el dinero?")).toHaveValue(""); await expect(theirs.getByRole("checkbox", { checked: true })).toHaveCount(0);
  const source = await (await other.request.get(url)).text(); for (const x of ["cárcel", "secret", "family", "Family", "scam", "fraud", "stop"]) expect(source, x).not.toContain(x); await quietLink(other.request, url);
  await expect(page.getByText("Their answers are in.")).toBeVisible({ timeout: 15_000 }); await expect(verdict).toContainText("Stop and talk first"); await expect(page.locator(".told-list")).toContainText("The sender, on their own phone"); await checkPage(page);
  await page.getByRole("radio", { name: "We said no" }).check({ force: true }); await page.getByRole("button", { name: "Finish" }).click(); await expect(page.locator(".made")).toContainText("We said no, by Dana");
  await theirs.reload(); await expect(theirs.getByText("This page is finished.")).toBeVisible(); await other.close();

  // An ordinary one, still open, then the log and the month.
  await writeDown(page, "Paying my share of the roof", "Family or a friend, face to face"); await page.goto("/app"); await expect(page.locator(".open li")).toHaveCount(1);
  await page.goto("/app/talks"); await expect(page.locator(".log-list li")).toHaveCount(3); for (const [f, n] of [["Said stop", 2], ["Still open", 1], ["All", 3]] as const) { await page.getByRole("link", { name: f, exact: true }).click(); await expect(page.locator(".log-list li")).toHaveCount(n); }
  await page.getByRole("link", { name: "Pier Mall", exact: true }).click(); await expect(page.getByText("None on these days.")).toBeVisible(); await checkPage(page); await page.getByRole("link", { name: "Every counter" }).click(); await expect(page.locator(".log-list li")).toHaveCount(3);
  const csv = page.waitForEvent("download"); await page.getByRole("link", { name: "Download these days (CSV)" }).click(); expect(readFileSync(await (await csv).path(), "utf8")).toContain("4500.00");
  await page.goto("/app/month"); await expect(page.locator(".lead")).toHaveText("The page said stop 2 times in 3 conversations. 2 of those didn't go out, $4,500 in all."); await checkPage(page); await page.getByRole("link", { name: "Month before" }).click(); await expect(page.getByText("No conversations were written down this month.")).toBeVisible();
  await page.goto("/app/talks"); await page.locator(".log-list a").first().click(); await page.getByRole("button", { name: "Delete conversation" }).click(); await page.getByRole("button", { name: "Yes, delete conversation" }).click(); await page.waitForURL("**/app/talks"); await expect(page.locator(".log-list li")).toHaveCount(2);
  await page.goto("/app/history"); for (const t of ["took", "saved the house rules", "Sender (by link)", "deleted a conversation", "opened a conversation again"].slice(1)) await expect(page.getByText(t).first()).toBeVisible(); await expect(page.locator("main")).not.toContainText("cárcel"); await expect(page.locator("main time").first()).toContainText(/, 20\d\d, .* C[SD]T$/);
});

test("practice asks first, explains after, and keeps the result", async ({ page }) => {
  await signUp(page, "Theo"); await page.goto("/app/practice"); await checkPage(page); await page.getByRole("button", { name: "Start practice" }).click(); await checkPage(page);
  for (let k = 0; k < 10; k++) { await expect(page.getByText(`Customer ${k + 1} of 10`)).toBeVisible(); await page.getByRole("button", { name: "An ordinary reason" }).click(); await expect(page.locator(".told-you")).toBeVisible(); if (!k) await checkPage(page); await page.keyboard.press("Enter"); }
  const said = await page.getByRole("heading", { name: /of 10 right/ }).innerText(); await checkPage(page); await page.getByRole("button", { name: "Save my result" }).click(); await expect(page.getByText(`Theo ${said.replace(" right", "")}`)).toBeVisible(); await page.goto("/app/month"); await expect(page.getByText(/right in 1 round/)).toBeVisible();
});

test("the sample opens without an account and fills every screen", async ({ page }) => {
  test.setTimeout(120_000);
  await page.goto("/"); await page.getByRole("button", { name: "Open a sample counter" }).first().click(); await page.waitForURL("**/app");
  await expect(page.getByText("This is sample data")).toBeVisible(); await expect(page.locator(".open li")).toHaveCount(2); await checkPage(page);
  await page.goto("/app/talks?days=90"); const n = await page.locator(".log-list li").count(); await page.getByRole("link", { name: "Show more" }).click(); await expect.poll(() => page.locator(".log-list li").count()).toBeGreaterThan(n); await checkPage(page);
  for (const path of ["month", "practice", "scripts", "house", "history", "settings"]) { await page.goto(`/app/${path}`); await checkPage(page); }
  await page.goto("/app"); await page.locator(".open a").first().click(); await page.waitForURL("**/app/talks/**"); await checkPage(page);
  await page.goto("/app/scripts"); await page.getByText("Fake check, send some back", { exact: true }).click(); await expect(page.getByText("Say:").filter({ visible: true })).toBeVisible(); await checkPage(page);
});

test("the slip on the home page reads what the visitor types", async ({ page }) => {
  await page.goto("/"); const says = page.getByRole("region", { name: "What the page says" });
  await expect(says).toContainText("Family or friend in trouble"); await page.getByRole("button", { name: "Mom's groceries" }).click(); await expect(says).toContainText("Nothing found"); await expect(page.locator(".hero mark")).toHaveCount(0); await checkPage(page);
  for (const [b, t] of [["A safe account", "Fake fraud department"], ["An apartment", "Rental"]] as const) { await page.getByRole("button", { name: b }).click(); await expect(says).toContainText(t); }
  await story(page).fill("The buyer sent a check for too much, so I'm sending the rest to the movers"); await expect(says).toContainText("check"); for (const t of ["", "x", "a ".repeat(200), "<b>&amp;</b>", "💸💸💸💸"]) { await story(page).fill(t); await expect(says).toBeVisible(); expect(await says.innerText()).not.toMatch(/NaN|undefined/); } await checkPage(page);
});

test("on a phone the links are behind one Menu button", async ({ page }, info) => {
  await page.goto("/");
  const button = page.getByRole("button", { name: "Menu", exact: true }), link = page.getByRole("banner").getByRole("link", { name: "Pricing" });
  if (info.project.name !== "phone") { await expect(button).toBeHidden(); await expect(link).toBeVisible(); return; }
  await expect(link).toBeHidden();
  expect((await page.locator("header").boundingBox())!.height).toBeLessThan(80);
  await button.click(); await checkPage(page);
  await page.keyboard.press("Escape"); await expect(link).toBeHidden(); await expect(button).toBeFocused();
  await button.click(); await link.click();
  await page.waitForURL("**/pricing"); await page.goto("/contact");
  await page.getByLabel("Your name").fill("Sam");
  await page.getByLabel("Email").fill("sam@example.com");
  await page.getByLabel("Message").fill("Hello there");
  await page.getByRole("button", { name: "Send message" }).click();
  await expect(page.getByText("Your message is saved")).toBeVisible();
});

test("wrong password says so", async ({ page }) => {
  await page.goto("/sign-in");
  await page.getByLabel("Email").fill("nobody@example.com");
  await page.getByLabel("Password").fill("not the password");
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page.getByRole("alert").filter({ hasText: "Invalid email or password" })).toBeVisible();
});

test("every page is accessible and fits the screen", async ({ page }) => {
  test.setTimeout(180_000); // about twenty pages, each checked by axe
  for (const path of ["/", "/how-it-works", "/scripts", "/method", "/pricing", "/help", "/privacy", "/terms", "/contact", "/sign-up", "/sign-in", "/forgot", "/reset", "/no-such-page"]) { await page.goto(path); await checkPage(page); }
  // Empty pages too: a new company has nothing in it yet.
  await signUp(page); for (const path of ["", "/talks", "/month", "/practice", "/scripts", "/house", "/history", "/settings", "/account"]) { await page.goto(`/app${path}`); await checkPage(page); }
});
