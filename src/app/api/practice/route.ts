import { script } from "@/engine/scripts";
import { now } from "@/product/desk";
import { PracticeRound } from "@/product/model";
import { CUSTOMERS } from "@/product/practice";
import { api } from "@/server/api";
import { Oops } from "@/server/errors";

export const POST = api(async ({ ws, body }) => {
  const g = await body(PracticeRound), asked = g.picks.map((p) => ({ ...p, of: CUSTOMERS[p.id] }));
  if (asked.some((a) => !a.of) || new Set(g.picks.map((p) => p.id)).size !== g.picks.length) throw new Oops(400, "That is not a round of practice.");
  const missed = asked.filter((a) => a.pick !== a.of!.is), names = [...new Set(missed.map((a) => (a.of!.is === "none" ? "an ordinary reason" : script(a.of!.is).name)))];
  const round = ws.data.insert("practice", { person: g.person, day: now(ws), hits: asked.length - missed.length, total: asked.length, missed: names.join("; ") });
  ws.record("practice.done", `${asked.length - missed.length} of ${asked.length}`);
  return { round };
});
