import { inflateSync } from "node:zlib";
import { expect, test } from "vitest";
import { addDays, today } from "@/engine/days";
import { SCRIPTS } from "@/engine/scripts";
import { forget, month } from "@/product/desk";
import { es } from "@/product/words";
import { db } from "@/server/db";
import { scoped } from "@/server/scoped";
import { Browser, signUp } from "./helpers";
import { bail, place, ready, talkIn } from "./isolation-cases";

const now = today("America/New_York");
const pdfText = (b: Uint8Array) => { const s = Buffer.from(b).toString("latin1"); let out = ""; for (const m of s.matchAll(/stream\r?\n([\s\S]*?)\r?\nendstream/g)) { let t = ""; try { t = inflateSync(Buffer.from(m[1]!, "latin1")).toString("latin1"); } catch { continue; } for (const h of t.matchAll(/<([0-9A-Fa-f]+)>\s*Tj/g)) out += `${Buffer.from(h[1]!, "hex").toString("latin1")} `; } return out; };
const row = (id: string) => db().prepare("select * from talk where id = ?").get(id) as Record<string, string | number | null>;

test("the whole way: a reason, a stop, a pause, a decision by a named person, and back", async () => {
  const p = await signUp(), t = await ready(p), at = `/api/talks/${t.id}/outcome`;
  expect([t.no, t.advice, t.script, t.outcome]).toEqual([1, "stop", "family", null]);
  expect((await p.call("PUT", at, { outcome: "sent", by: "", note: "x" })).status).toBe(400);
  const res = await p.call("PUT", at, { outcome: "sent", by: "Dana", note: "" }); expect([res.status, (await res.json()).error]).toEqual([400, expect.stringContaining("what changed")]);
  await p.ok("PUT", at, { outcome: "paused", by: "Dana", note: "" });
  await p.ok("PATCH", `/api/talks/${t.id}`, talkIn(t.place_id, { checked: "yes" })); expect(row(t.id).advice).toBe("ask");
  await p.ok("PUT", at, { outcome: "left", by: "Dana", note: "Called him." });
  expect((await p.call("PATCH", `/api/talks/${t.id}`, talkIn(t.place_id))).status).toBe(409);
  await p.ok("DELETE", at); expect([row(t.id).outcome, row(t.id).outcome_by, row(t.id).outcome_note]).toEqual([null, null, ""]);
  expect((await ready(p)).no).toBe(2);
});

test("numbers and email addresses are taken out before anything is stored", async () => {
  const p = await signUp(), t = await ready(p, { story: "Send it to account 4400 1234 5678 9010, call +1 (555) 010-0199 or write jo.doe@example.com. It's $1,200 for June 2026." });
  expect(t.story).toBe("Send it to account [number removed], call [number removed] or write [email removed]. It's $1,200 for June 2026.");
  await p.ok("PUT", `/api/talks/${t.id}/outcome`, { outcome: "left", by: "Dana", note: "Card 4400123456789010" }); expect(row(t.id).outcome_note).toBe("Card [number removed]");
  expect((await p.post("/api/talks", talkIn(t.place_id, { ref: "Maria Lopez" }))).status).toBe(400);
});

test("the reason never reaches the history, and is erased on time with its marks and notes", async () => {
  const p = await signUp(), old = await ready(p), young = await ready(p);
  await p.ok("PATCH", `/api/talks/${old.id}`, talkIn(old.place_id, { amount: 100 })); await p.ok("PUT", `/api/talks/${old.id}/outcome`, { outcome: "left", by: "Dana", note: "SECRET-NOTE" });
  expect(JSON.stringify(db().prepare("select * from audit where workspace_id = ?").all(p.ws))).not.toMatch(/grandson|SECRET-NOTE/);
  await p.ok("PUT", "/api/house", { zone: "America/Chicago", rule: "Get a manager.", phone: "555-0100", keep_days: 30 });
  const set = db().prepare("update talk set day = ? where id = ?"), here = today("America/Chicago"); set.run(addDays(here, -31), old.id); set.run(addDays(here, -30), young.id);
  expect(forget()).toBe(1);
  const gone = row(old.id); expect([gone.story, gone.outcome_note, gone.advice, gone.script, gone.outcome]).toEqual(["", "", "stop", "family", "left"]); expect(String(gone.seen)).not.toContain("grandson"); expect(gone.erased_at).not.toBeNull();
  expect(row(young.id).story).toBe(bail); expect(forget()).toBe(0);
  await p.ok("DELETE", `/api/talks/${old.id}/outcome`); expect((await p.call("PATCH", `/api/talks/${old.id}`, talkIn(old.place_id))).status).toBe(409);
});

test("the sender's page changes the answers only, and only while it is open", async () => {
  const p = await signUp(), t = await ready(p), { link } = await p.ok("POST", "/api/shares", { kind: "talk", id: t.id, do: "make", days: 1 }), at = `/api/shared/${link.url.split("/s/")[1]}`, v = new Browser();
  await v.ok("POST", at, { story: "Es para mi nieto que está en la cárcel", who: "remote", checked: "no", pressed: ["secret"], like: "family", by: "Hacker", amount: 1, outcome: "sent" });
  const r = row(t.id); expect([r.advice, r.script, r.liked, r.by, r.amount, r.outcome]).toEqual(["stop", "family", "family", "SECRET-A", 450000, null]); expect(r.answered_at).not.toBeNull();
  await p.ok("PUT", `/api/talks/${t.id}/outcome`, { outcome: "left", by: "Dana", note: "" });
  expect((await v.post(at, { story: "x" })).status).toBe(409);
});

test("the sheet is one page about the script, in both languages, for every script", async () => {
  const p = await signUp(); await ready(p); await p.ok("PUT", "/api/house", { zone: "America/Chicago", rule: "", phone: "555-0142", keep_days: 90 });
  const get = async (q: string) => { const res = await p.get(`/api/sheet?${q}`); expect(res.status).toBe(200); const b = new Uint8Array(await res.arrayBuffer()); expect(Buffer.from(b).toString("latin1").match(/\/Type \/Page\b/g)?.length ?? 1).toBe(1); return pdfText(b).replace(/\s+/g, " "); };
  for (const s of SCRIPTS) { const en = await get(`script=${s.id}`), spanish = await get(`script=${s.id}&lang=es`); expect(en).toContain(s.name); expect(en).toContain("877-908-3360"); expect(en).toContain("555-0142"); expect(spanish).toContain(es[s.id].name); expect(spanish).toContain("Antes de enviar dinero"); expect(en + spanish).not.toMatch(/SECRET-A counter|4,500|\?\?/); }
  expect(await get("script=nonsense")).toContain("Hang up.");
});

test("the month adds up, and the download holds the same rows", async () => {
  const p = await signUp(), a = await ready(p), b = await ready(p, { amount: 100050 }), c = await ready(p, { amount: null }); await ready(p, { story: "Monthly money for my mother's groceries.", who: "close", checked: null, amount: 20000 });
  await p.ok("PUT", `/api/talks/${a.id}/outcome`, { outcome: "left", by: "D", note: "" }); await p.ok("PUT", `/api/talks/${b.id}/outcome`, { outcome: "refused", by: "D", note: "" }); await p.ok("PUT", `/api/talks/${c.id}/outcome`, { outcome: "sent", by: "D", note: "=Called him" });
  const m = month({ id: p.ws, data: scoped(p.ws) }, now.slice(0, 7));
  expect([m.talks, m.amountKept, m.amountKeptN]).toEqual([4, 550050, 2]); expect(m.byAdvice.stop).toEqual({ sent: 1, paused: 0, left: 1, refused: 1, none: 0 }); expect(m.byAdvice.clear.none).toBe(1); expect(m.scripts).toEqual([{ id: "family", name: expect.any(String), n: 3, notSent: 2 }]); expect(m.places[0]).toMatchObject({ talks: 4, stops: 3, sentAnyway: 1, open: 1 });
  const csv = await (await p.get(`/api/log?from=${now}&to=${now}`)).text(); expect(csv.trim().split("\n")).toHaveLength(5); expect(csv).toContain("1000.50"); expect(csv).toContain("'=Called him");
  for (const q of ["from=2026-02-31", `from=${now}&to=2020-01-01`]) expect((await p.get(`/api/log?${q}`)).status).toBe(400);
});

test("practice is marked by the server, and a round can't be made up", async () => {
  const p = await signUp(); const { round } = await p.ok("POST", "/api/practice", { person: "Theo", picks: [{ id: 0, pick: "family" }, { id: 1, pick: "bank" }, { id: 2, pick: "bank" }] });
  expect(round).toMatchObject({ person: "Theo", hits: 2, total: 3, missed: "an ordinary reason" });
  for (const picks of [[{ id: 99, pick: "none" }], [{ id: 0, pick: "family" }, { id: 0, pick: "family" }], []]) expect((await p.post("/api/practice", { person: "Theo", picks })).status).toBe(400);
});

test("counters: one name each, kept while they have a log, and only as many as the plan has", async () => {
  const p = await signUp(), t = await ready(p); await p.ok("POST", "/api/places", place("Second"));
  expect((await p.post("/api/places", place("Second"))).status).toBe(409); expect((await p.call("DELETE", `/api/places/${t.place_id}`)).status).toBe(409);
  for (let k = 3; k <= 10; k++) await p.ok("POST", "/api/places", place(`No. ${k}`));
  expect((await p.post("/api/places", place("Eleventh"))).status).toBe(402);
});

test("the sample fills every page and holds nothing in the future", async () => {
  const s = new Browser(); await s.ok("POST", "/api/sample"); const id = (db().prepare("select id from workspace where sample = 1 order by created_at desc").get() as { id: string }).id, all = db().prepare("select * from talk where workspace_id = ? order by no").all(id) as { day: string; advice: string; outcome: string | null; story: string; no: number }[];
  expect(all.length).toBeGreaterThan(80); expect(all.some((t) => t.day > today("America/Chicago"))).toBe(false); expect(all.filter((t) => !t.outcome).length).toBe(1); expect(all.filter((t) => t.outcome === "paused").length).toBe(1);
  const plainStops = all.filter((t) => /groceries|birthday|reunion|uniform|plane tickets/i.test(t.story) && t.advice !== "clear"); expect(plainStops).toEqual([]);
  for (const a of ["stop", "ask", "clear"]) expect(all.some((t) => t.advice === a), a).toBe(true);
  const log = db().prepare("select at from audit where workspace_id = ? order by id").all(id) as { at: string }[]; expect(log.length).toBeGreaterThan(160); expect(log.every((l) => l.at <= new Date().toISOString())).toBe(true);
});
