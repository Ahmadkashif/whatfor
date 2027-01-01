import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, expect, test, vi } from "vitest";
import { addDays } from "@/engine/days";
import { forget } from "@/product/desk";
import { db } from "@/server/db";
import { scoped } from "@/server/scoped";
import type { Workspace } from "@/server/workspace";
import { type Person, signUp } from "./helpers";
import { bail, ready } from "./isolation-cases";

let seen: Workspace;
vi.mock("@/server/page", () => ({ pageWorkspace: async () => seen }));
const trial = { on: false };
vi.mock("@/server/plans", async (real) => { const was = await real<typeof import("@/server/plans")>(); return { ...was, standing: (id: string) => ({ ...was.standing(id), ...(trial.on && { state: "trial", billing: true, trialEndsAt: "2027-01-29T01:00:00.000Z" }) }) }; });
vi.mock("next/navigation", async (real) => ({ ...(await real<object>()), useRouter: () => ({ refresh() {}, push() {} }), usePathname: () => "/app" }));
afterEach(() => { vi.useRealTimers(); trial.on = false; });

const clock = (now: string) => vi.useFakeTimers({ toFake: ["Date"], now: new Date(now) });
const rules = (zone: string, keep_days = 30) => ({ zone, rule: "Get a manager.", phone: "", keep_days });
const row = (id: string) => db().prepare("select day, story, erased_at from talk where id = ?").get(id) as { day: string; story: string; erased_at: string | null };
async function company(zone?: string) { const p = await signUp(); if (zone) await p.ok("PUT", "/api/house", rules(zone)); return p; }
const as = (p: Person) => { seen = { id: p.ws, name: "Workshop", role: "owner", userId: p.userId, userName: "x", sample: false, data: scoped(p.ws) } as Workspace; };

test("a reason stays through its last evening, by each company's own clock", async () => {
  // 1:00 UTC on January 15 is the evening of January 14 in New York and Honolulu. In Puerto Rico and New York the day turns an hour apart.
  clock("2027-01-15T01:00:00Z");
  const made: { t: { id: string }; keep: number; zone?: string }[] = []; for (const zone of ["America/New_York", "Pacific/Honolulu", "America/Puerto_Rico", undefined]) { const p = await company(zone), t = await ready(p); expect([zone, row(t.id).day]).toEqual([zone, "2027-01-14"]); made.push({ t, keep: zone ? 30 : 90, zone }); }
  for (const { t, keep } of made) db().prepare("update talk set day = ? where id = ?").run(addDays("2027-01-14", -keep), t.id);
  expect(forget()).toBe(0); for (const { t } of made) expect(row(t.id).story).toBe(bail);
  const left = () => made.filter(({ t }) => row(t.id).story).map((m) => m.zone);
  clock("2027-01-15T04:30:00Z"); expect(forget()).toBe(1); expect(left()).toEqual(["America/New_York", "Pacific/Honolulu", undefined]);
  clock("2027-01-15T05:30:00Z"); expect(forget()).toBe(2); expect(left()).toEqual(["Pacific/Honolulu"]);
  clock("2027-01-15T10:30:00Z"); expect(forget()).toBe(1); expect(left()).toEqual([]);
});

test("the history, the trial's last day and the export's name follow the company's clock", async () => {
  clock("2027-01-15T01:00:00Z"); const p = await company("America/Los_Angeles"); await ready(p); as(p); trial.on = true;
  db().prepare("update audit set at = '2027-01-15T01:00:00.000Z' where workspace_id = ?").run(p.ws);
  const text = (el: React.ReactNode) => renderToStaticMarkup(el).replaceAll("\u202f", " ");
  const log = text(await (await import("@/app/app/history/page")).default()); expect(log).toContain("Jan 14, 2027, 5:00 PM PST"); expect(log).not.toContain("UTC");
  expect(text(await (await import("@/app/app/layout")).default({ children: null }))).toContain("Free trial until Thu, Jan 28, 2027.");
  expect(text(await (await import("@/app/app/settings/page")).default())).toContain("until Thu, Jan 28, 2027");
  expect((await p.get("/api/workspace/export")).headers.get("content-disposition")).toContain("2027-01-14.zip");
});

test("a new zone doesn't move a day that was written down", async () => {
  clock("2027-01-15T01:00:00Z"); const p = await company("America/New_York"), t = await ready(p);
  await p.ok("PUT", "/api/house", rules("Pacific/Honolulu")); expect(row(t.id).day).toBe("2027-01-14"); clock("2027-01-15T12:00:00Z"); await p.ok("PUT", "/api/house", rules("America/New_York")); expect(row(t.id).day).toBe("2027-01-14");
});
