import { readDay } from "@/engine/days";
import { script } from "@/engine/scripts";
import { getTalks, now, pressedOf, since } from "@/product/desk";
import type { PlaceRow } from "@/product/model";
import { advice, outcomes, pressed, who } from "@/product/words";
import { api, download } from "@/server/api";
import { Oops } from "@/server/errors";
import { csv } from "@/server/export";

const names = ["no", "day", "counter", "receipt", "amount", "reason", "who_asked", "called_back", "pressure", "page_said", "script", "what_happened", "decided_by", "note", "started_by"];
export const GET = api(({ ws, req }) => {
  const q = new URL(req.url).searchParams, from = q.get("from") ?? since(ws, 30), to = q.get("to") ?? now(ws), place = q.get("place") || undefined;
  if (readDay(from) !== from || readDay(to) !== to || to < from) throw new Oops(400, "Give a first and a last day.");
  if (place) ws.data.get<PlaceRow>("place", place, "That counter");
  const rows = getTalks(ws, { from, to, place }, 100000).map((t) => ({ no: t.no, day: t.day, counter: t.place, receipt: t.ref, amount: t.amount === null ? "" : (t.amount / 100).toFixed(2), reason: t.erased_at ? "(erased)" : t.story, who_asked: t.who ? who[t.who] : "", called_back: t.checked ?? "", pressure: pressedOf(t).map((p) => pressed[p]).join("; "), page_said: advice[t.advice].short, script: t.script ? script(t.script).name : "", what_happened: t.outcome ? outcomes[t.outcome][0] : "Open", decided_by: t.outcome_by ?? "", note: t.outcome_note, started_by: t.by }));
  return download(new TextEncoder().encode(csv(names, rows)), `Conversations, ${from} to ${to}.csv`, "text/csv");
}, { always: true });
