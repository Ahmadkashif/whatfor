import { unzipSync } from "fflate";
import { afterEach, expect, test, vi } from "vitest";
import { addDays } from "@/engine/days";
import { register } from "@/instrumentation";
import { findTalk, getTalks } from "@/product/desk";
import { keepForgetting } from "@/product/timer";
import { db } from "@/server/db";
import { scoped } from "@/server/scoped";
import { Browser, signUp } from "./helpers";
import { bail, ready } from "./isolation-cases";

const kept = globalThis as { __forgetting?: NodeJS.Timeout };
const stop = () => { clearInterval(kept.__forgetting); delete kept.__forgetting; };
afterEach(() => { stop(); vi.useRealTimers(); vi.unstubAllEnvs(); vi.restoreAllMocks(); });
const story = (id: string) => (db().prepare("select story from talk where id = ?").get(id) as { story: string }).story;
/** Moves a conversation one day past the 90 that a new company starts with. Nothing else is written afterwards. */
const late = (id: string) => db().prepare("update talk set day = ?, outcome_note = 'SECRET-NOTE' where id = ?").run(addDays(new Date().toISOString().slice(0, 10), -91), id);

test("the clock erases an overdue reason with no visitor: at the start, and every hour", async () => {
  const p = await signUp(), a = await ready(p), b = await ready(p), young = await ready(p);
  vi.useFakeTimers({ toFake: ["setInterval", "clearInterval"] }); vi.stubEnv("NEXT_RUNTIME", "nodejs");
  late(a.id); await register(); expect(story(a.id)).toBe("");
  late(b.id); expect(story(b.id)).toBe(bail);
  vi.advanceTimersByTime(3_600_000); expect([story(b.id), story(young.id)]).toEqual(["", bail]);
});

test("the clock starts once, lets the server stop, and lives through an error", async () => {
  const first = keepForgetting(); expect(keepForgetting()).toBe(first); expect(first.hasRef()).toBe(false); stop();
  const p = await signUp(), t = await ready(p), said = vi.spyOn(console, "error").mockImplementation(() => {});
  vi.useFakeTimers({ toFake: ["setInterval", "clearInterval"] }); keepForgetting(); late(t.id);
  const broken = vi.spyOn(db(), "prepare").mockImplementation(() => { throw new Error("busy"); });
  vi.advanceTimersByTime(3_600_000); expect(said).toHaveBeenCalledOnce(); broken.mockRestore(); expect(story(t.id)).toBe(bail);
  vi.advanceTimersByTime(3_600_000); expect(story(t.id)).toBe("");
});

test("no read shows an overdue reason, even when the clock has not run", async () => {
  const p = await signUp(), t = await ready(p), ws = { id: p.ws, data: scoped(p.ws) }, all = { from: "2000-01-01", to: "9999-12-31" }, text = async (r: Response) => Buffer.from(await r.arrayBuffer());
  const { link } = await p.ok("POST", "/api/shares", { kind: "talk", id: t.id, do: "make", days: 1 });
  const again = () => { db().prepare("update talk set story = ?, erased_at = null where id = ?").run(bail, t.id); late(t.id); expect(story(t.id)).toBe(bail); };
  again(); expect(getTalks(ws, all)[0]!.story).toBe("");
  again(); expect(findTalk(ws, t.id)!.story).toBe("");
  again(); expect((await text(await p.get("/api/log?from=2020-01-01"))).toString()).not.toMatch(/grandson|SECRET-NOTE/);
  again(); const zip = unzipSync(await text(await p.get("/api/workspace/export"))); expect(Object.keys(zip)).toContain("talk.csv"); for (const f of Object.values(zip)) expect(Buffer.from(f).toString()).not.toMatch(/grandson|SECRET-NOTE/);
  again(); expect((await new Browser().call("POST", `/api/shared/${link.url.split("/s/")[1]}`, { story: "NEW-REASON", who: null, checked: null, pressed: [], like: null })).status).toBe(409); expect(story(t.id)).toBe("");
  again(); expect((await p.call("PUT", `/api/talks/${t.id}/outcome`, { outcome: "left", by: "Dana", note: "NEW-NOTE" })).status).toBe(409);
  await p.ok("PUT", `/api/talks/${t.id}/outcome`, { outcome: "left", by: "Dana", note: "" });
  again(); expect(JSON.stringify(await p.ok("DELETE", `/api/talks/${t.id}/outcome`))).not.toMatch(/grandson|SECRET-NOTE/);
});
