import { renderToStaticMarkup } from "react-dom/server";
import { expect, test, vi } from "vitest";
import { addDays, today } from "@/engine/days";
import { findTalk, forget, getKept } from "@/product/desk";
import { db } from "@/server/db";
import { scoped } from "@/server/scoped";
import type { Workspace } from "@/server/workspace";
import { join, type Person, signUp } from "./helpers";
import { bail, ready, talkIn } from "./isolation-cases";

let seen: Workspace;
vi.mock("@/server/page", () => ({ pageWorkspace: async () => seen }));
vi.mock("next/navigation", async (real) => ({ ...(await real<object>()), useRouter: () => ({ refresh() {}, push() {} }) }));

const first = { outcome: "refused", by: "Teller Ann", note: "Called the family, it was a scam" };
/** A conversation that was finished, seen by the owner and by a member. */
async function finished() {
  const owner = await signUp(), m = await join(owner), t = await ready(owner), at = `/api/talks/${t.id}`; await owner.ok("PUT", `${at}/outcome`, first);
  return { owner, m, t, at, end: `${at}/outcome`, ws: { id: owner.ws, data: scoped(owner.ws) } };
}
const error = async (res: Response) => [res.status, (await res.json()).error];
const log = (p: Person, action: string) => db().prepare("select user_name, subject, before, after from audit where workspace_id = ? and action = ? order by id desc").get(p.ws, action) as { user_name: string; subject: string; before: string; after: string };
async function page(p: Person, role: "owner" | "member", id: string) {
  const { default: Page } = await import("@/app/app/talks/[id]/page"); seen = { id: p.ws, role, userName: "x", data: scoped(p.ws) } as Workspace;
  return renderToStaticMarkup(await Page({ params: Promise.resolve({ id }), searchParams: Promise.resolve({}) })).replaceAll("&#x27;", "'");
}

test("what happened can't be written over, only taken back first", async () => {
  const { m, t, end, ws } = await finished();
  expect(await error(await m.call("PUT", end, { outcome: "left", by: "Someone", note: "" }))).toEqual([409, "What happened is already written down. Take that back first, then write it again."]);
  expect(findTalk(ws, t.id)).toMatchObject({ outcome: "refused", outcome_by: "Teller Ann", outcome_note: first.note });
});

test("taking it back keeps what was written, with the answers, who did it and when", async () => {
  const { m, t, at, end, ws } = await finished(), before = findTalk(ws, t.id)!;
  await m.ok("DELETE", end); await m.ok("PATCH", at, talkIn(t.place_id, { story: "Paying for a new roof.", by: "Other", checked: "yes", amount: 100 })); await m.ok("PUT", end, { outcome: "left", by: "Bo", note: "Second" });
  const [k, ...more] = getKept(ws, t.id); expect(more).toEqual([]);
  expect(k).toMatchObject({ outcome: "refused", outcome_by: "Teller Ann", outcome_note: first.note, outcome_at: before.outcome_at, story: bail, by: "SECRET-A", amount: 450000, ref: "R-1", checked: "no", advice: "stop", script: "family", place: "SECRET-A counter", taken_by: m.email.split("@")[0] });
  await m.ok("DELETE", end); expect(getKept(ws, t.id).map((x) => x.outcome_by)).toEqual(["Bo", "Teller Ann"]);
  await m.ok("DELETE", end); expect(getKept(ws, t.id)).toHaveLength(2);
});

test("the page shows it to everybody in the workspace, and says who can delete", async () => {
  const { owner, m, t, at, end } = await finished(); expect(await page(owner, "member", t.id)).not.toContain("Written down before");
  await m.ok("DELETE", end); await m.ok("PATCH", at, talkIn(t.place_id, { story: "Paying for a new roof." }));
  const html = await page(owner, "member", t.id); for (const x of ["Written down before", "We said no", "Teller Ann", first.note, bail, `Taken back by ${m.email.split("@")[0]}`, `Only an owner can delete a conversation. Ask ${owner.email.split("@")[0]}.`]) expect(html).toContain(x);
  expect(html).not.toContain("Delete conversation"); const own = await page(owner, "owner", t.id); expect(own).toContain("Delete conversation"); expect(own).not.toContain("Only an owner");
});

test("the kept words are erased on the same day as the conversation's own, and never reach the history", async () => {
  const { owner, m, t, at, end, ws } = await finished(); await m.ok("DELETE", end); await m.ok("PATCH", at, talkIn(t.place_id, { story: "Paying for a new roof." }));
  db().prepare("update talk set day = ? where id = ?").run(addDays(today("America/New_York"), -92), t.id); expect(forget()).toBe(1);
  expect(getKept(ws, t.id)[0]).toMatchObject({ story: "", outcome_note: "", outcome: "refused", outcome_by: "Teller Ann", advice: "stop" });
  const html = await page(owner, "owner", t.id); expect(html).toContain("Erased after the days you set"); expect(html).not.toMatch(/grandson|it was a scam/);
  for (const table of ["talk", "talk_kept", "audit"]) expect(JSON.stringify(db().prepare(`select * from ${table} where workspace_id = ?`).all(owner.ws))).not.toMatch(/grandson|it was a scam/);
});

test("a member can't delete a conversation and hears whom to ask, and an owner's delete takes the kept words along", async () => {
  const { owner, m, t, at, end, ws } = await finished(); await m.ok("DELETE", end);
  expect(await error(await m.call("DELETE", at))).toEqual([403, `Only an owner can delete a conversation. Ask ${owner.email.split("@")[0]}.`]); expect(findTalk(ws, t.id)).toBeDefined();
  await m.ok("PUT", end, first); await owner.ok("DELETE", at); expect(db().prepare("select count(*) n from talk_kept where workspace_id = ?").get(owner.ws)).toEqual({ n: 0 });
  expect(JSON.parse(log(owner, "talk.deleted").before)).toMatchObject({ outcome: "refused", outcome_by: "Teller Ann" });
});

test("a paused or open conversation stays free, and the history has the old outcome", async () => {
  const owner = await signUp(), m = await join(owner), t = await ready(owner), at = `/api/talks/${t.id}`, ws = { id: owner.ws, data: scoped(owner.ws) };
  await m.ok("PUT", `${at}/outcome`, { outcome: "paused", by: "Ann", note: "" }); await m.ok("PATCH", at, talkIn(t.place_id, { by: "Bo" })); await m.ok("PUT", `${at}/outcome`, { outcome: "paused", by: "Cy", note: "" });
  expect([log(m, "talk.finished").before, log(m, "talk.finished").after].map((x) => JSON.parse(x))).toEqual([{ outcome: "paused", outcome_by: "Ann" }, { outcome: "paused", outcome_by: "Cy" }]);
  await m.ok("DELETE", `${at}/outcome`); expect(getKept(ws, t.id)).toEqual([]);
});
