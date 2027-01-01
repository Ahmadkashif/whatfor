import { addDays, today } from "../engine/days.ts";
import type { PressureId } from "../engine/pressure.ts";
import { type ScriptId, script } from "../engine/scripts.ts";
import { type Advice, talk } from "../engine/talk.ts";
import { db } from "../server/db.ts";
import { Oops } from "../server/errors.ts";
import type { Scoped } from "../server/scoped.ts";
import type { AnswersIn, HouseRow, KeptRow, NewTalk, PlaceRow, PracticeRow, TalkRow } from "./model.ts";
import { start } from "./model.ts";
import { keep, type Outcome, type Seen } from "./words.ts";

/** The part of a workspace these functions need, so that a sender's link can use them too. */
export type Desk = { id: string; data: Scoped };
export type House = Omit<HouseRow, "id">;
export const getHouse = (ws: Desk): House => ws.data.list<HouseRow>("house", { limit: 1 })[0] ?? start;
export const houseSet = (ws: Desk) => ws.data.count("house") > 0;
export function saveHouse(ws: Desk, g: House) { const old = ws.data.list<HouseRow>("house", { limit: 1 })[0]; return old ? ws.data.update<HouseRow>("house", old.id, g) : ws.data.insert<HouseRow>("house", g); }
export const getPlaces = (ws: Desk) => ws.data.list<PlaceRow>("place", { order: "name" });
export const now = (ws: Desk) => today(getHouse(ws).zone);
/** The day of a moment on the company's own calendar. */
export const dayOf = (ws: Desk, at: string) => today(getHouse(ws).zone, Date.parse(at));
export function placeNamed(ws: Desk, name: string, except?: string) {
  const old = db().prepare("select id from place where workspace_id = ? and name = ?").get(ws.id, name) as { id: string } | undefined;
  if (old && old.id !== except) throw new Oops(409, `You already have a counter called ${name}.`);
}

/** After a trial with many counters, a smaller plan goes on with the ones that were added first. */
export function placeInPlan(ws: Desk, id: string, plan: { name: string; limits: Record<string, number> }) {
  const max = plan.limits.counters!, first = db().prepare("select id from place where workspace_id = ? order by created_at, rowid limit ?").all(ws.id, max) as { id: string }[];
  if (ws.data.find("place", id) && !first.some((p) => p.id === id)) throw new Oops(402, `Your ${plan.name} plan covers ${max === 1 ? "one counter" : `${max} counters`}, and this one was added later. Choose a bigger plan to use it.`, "plan_limit");
}

const answersOf = (g: AnswersIn) => {
  const t = talk(g.story, g);
  return { story: g.story, who: g.who, checked: g.checked, pressed: JSON.stringify(g.pressed), liked: g.like, advice: t.advice, script: t.script?.id ?? null, seen: JSON.stringify(keep(t)) };
};
/** Rubs out the reasons that are older than each company said to keep them, for one company or for all. Each goes by its own day, so a reason stays through its last evening. The answer and what happened stay. */
export function forget(only?: string) {
  const d = db(), at = new Date().toISOString(); d.pragma("secure_delete = ON"); // the old text is overwritten in the database file too
  const all = only ? [only] : (d.prepare("select distinct workspace_id id from talk where erased_at is null").all() as { id: string }[]).map((w) => w.id);
  const house = d.prepare("select keep_days, zone from house where workspace_id = ?"), due = d.prepare("select id, seen from talk where workspace_id = ? and erased_at is null and day < ?"), wipe = d.prepare("update talk set story = '', outcome_note = '', seen = ?, erased_at = ? where id = ?"), wipeKept = d.prepare("update talk_kept set story = '', outcome_note = '' where talk_id = ?");
  let n = 0;
  for (const id of all) {
    const h = (house.get(id) as Pick<HouseRow, "keep_days" | "zone"> | undefined) ?? start, old = due.all(id, addDays(today(h.zone), -h.keep_days)) as { id: string; seen: string }[];
    if (old.length) d.transaction(() => { for (const t of old) { wipe.run(JSON.stringify({ ...(JSON.parse(t.seen) as Seen), tells: [] }), at, t.id); wipeKept.run(t.id); } })();
    n += old.length;
  }
  return n;
}
/** One conversation, never with a reason that is overdue. Every page and address reads it here. */
export function findTalk(ws: Desk, id: string) { forget(ws.id); return ws.data.find<TalkRow>("talk", id); }
export function getTalk(ws: Desk, id: string) { forget(ws.id); return ws.data.get<TalkRow>("talk", id, "That conversation"); }
export function newTalk(ws: Desk, g: NewTalk, day = now(ws)): TalkRow {
  ws.data.get<PlaceRow>("place", g.place, "That counter");
  const no = (db().prepare("select coalesce(max(no), 0) + 1 n from talk where workspace_id = ?").get(ws.id) as { n: number }).n;
  return ws.data.insert<TalkRow>("talk", { place_id: g.place, no, day, by: g.by, ref: g.ref, amount: g.amount, ...answersOf(g) });
}
export const closed = (t: TalkRow) => !!t.outcome && t.outcome !== "paused";
const open = (t: TalkRow) => { if (closed(t)) throw new Oops(409, "What happened is already written down. Take that back first, then change the answers."); if (t.erased_at) throw new Oops(409, "The reason was erased after the days you set. It can't be changed any more."); };
export function changeTalk(ws: Desk, id: string, g: NewTalk): TalkRow {
  open(getTalk(ws, id)); ws.data.get<PlaceRow>("place", g.place, "That counter");
  return ws.data.update<TalkRow>("talk", id, { place_id: g.place, by: g.by, ref: g.ref, amount: g.amount, ...answersOf(g) });
}
/** The sender's own answers take the place of the clerk's. */
export function answered(t: TalkRow, g: AnswersIn) {
  if (closed(t)) throw new Oops(409, "The clerk has already finished this one. Please ask at the counter.");
  if (t.erased_at) throw new Oops(409, "This page has ended. Please ask at the counter.");
  return { ...answersOf(g), answered_at: new Date().toISOString() };
}
export function finish(ws: Desk, id: string, g: { outcome: Outcome; by: string; note: string }): TalkRow {
  const t = getTalk(ws, id);
  if (closed(t)) throw new Oops(409, "What happened is already written down. Take that back first, then write it again.");
  if (t.erased_at && g.note) throw new Oops(409, "The reason and notes of this one were erased after the days you set, so a new note can't be kept. Leave it empty.");
  if (g.outcome === "sent" && t.advice === "stop" && !g.note && !t.erased_at) throw new Oops(400, "The page said stop. Write in the note what changed before the money went out.");
  return ws.data.update<TalkRow>("talk", id, { outcome: g.outcome, outcome_by: g.by, outcome_note: g.note, outcome_at: new Date().toISOString() });
}
/** Opens a conversation again. What was written down stays below it, with who took it back. */
export function takeBack(ws: Desk, id: string, by: string): TalkRow {
  const t = getTalk(ws, id);
  return db().transaction(() => {
    if (closed(t)) ws.data.insert("talk_kept", { talk_id: t.id, place: ws.data.get<PlaceRow>("place", t.place_id).name, by: t.by, ref: t.ref, amount: t.amount, story: t.story, who: t.who, checked: t.checked, pressed: t.pressed, advice: t.advice, script: t.script, answered_at: t.answered_at, outcome: t.outcome, outcome_by: t.outcome_by, outcome_note: t.outcome_note, outcome_at: t.outcome_at, taken_by: by, created_at: new Date().toISOString() });
    return ws.data.update<TalkRow>("talk", t.id, { outcome: null, outcome_by: null, outcome_note: "", outcome_at: null });
  })();
}
/** What was written down and taken back, newest first. Read the conversation first, because that erases what is overdue. */
export const getKept = (ws: Desk, id: string) => ws.data.list<KeptRow>("talk_kept", { where: { talk_id: id }, desc: true });

export type Filter = { from: string; to: string; place?: string; show?: "all" | "open" | "stop" };
export function getTalks(ws: Desk, f: Filter, limit = 5000): (TalkRow & { place: string })[] {
  forget(ws.id);
  const more = { all: "", open: " and (t.outcome is null or t.outcome = 'paused')", stop: " and t.advice = 'stop'" }[f.show ?? "all"];
  return db().prepare(`select t.*, p.name place from talk t join place p on p.id = t.place_id where t.workspace_id = ? and t.day between ? and ?${more} and (? is null or t.place_id = ?) order by t.no desc limit ?`).all(ws.id, f.from, f.to, f.place ?? null, f.place ?? null, limit) as (TalkRow & { place: string })[];
}
export const seenOf = (t: TalkRow) => JSON.parse(t.seen) as Seen;
export const pressedOf = (t: Pick<TalkRow, "pressed">) => JSON.parse(t.pressed) as PressureId[];

type Count = Record<Outcome | "none", number>;
export type Month = {
  talks: number; amountKept: number; amountKeptN: number; byAdvice: Record<Advice, Count>;
  scripts: { id: ScriptId; name: string; n: number; notSent: number }[]; places: { id: string; name: string; talks: number; stops: number; sentAnyway: number; open: number }[];
  people: { person: string; rounds: number; hits: number; total: number; last: string }[];
};
export function month(ws: Desk, m: string): Month {
  const all = getTalks(ws, { from: `${m}-01`, to: `${m}-31` }, 100000), empty = (): Count => ({ sent: 0, paused: 0, left: 0, refused: 0, none: 0 }), byAdvice = { stop: empty(), ask: empty(), clear: empty() };
  for (const t of all) byAdvice[t.advice][t.outcome ?? "none"]++;
  const notSent = all.filter((t) => t.outcome === "left" || t.outcome === "refused"), kept = notSent.filter((t) => t.advice === "stop" && t.amount !== null), by = Map.groupBy(all.filter((t) => t.script && t.advice === "stop"), (t) => t.script!);
  const practice = db().prepare("select * from practice where workspace_id = ? and day between ? and ? order by day").all(ws.id, `${m}-01`, `${m}-31`) as PracticeRow[];
  return {
    talks: all.length, amountKept: kept.reduce((n, t) => n + t.amount!, 0), amountKeptN: kept.length, byAdvice,
    scripts: [...by].map(([id, ts]) => ({ id, name: script(id).name, n: ts.length, notSent: ts.filter((t) => notSent.includes(t)).length })).sort((a, b) => b.n - a.n || a.name.localeCompare(b.name)),
    places: getPlaces(ws).map((p) => { const ts = all.filter((t) => t.place_id === p.id); return { id: p.id, name: p.name, talks: ts.length, stops: ts.filter((t) => t.advice === "stop").length, sentAnyway: ts.filter((t) => t.advice === "stop" && t.outcome === "sent").length, open: ts.filter((t) => !t.outcome || t.outcome === "paused").length }; }),
    people: [...Map.groupBy(practice, (r) => r.person)].map(([person, rs]) => ({ person, rounds: rs.length, hits: rs.reduce((n, r) => n + r.hits, 0), total: rs.reduce((n, r) => n + r.total, 0), last: rs.at(-1)!.day })).sort((a, b) => a.person.localeCompare(b.person)),
  };
}
export const span = (ws: Desk) => db().prepare("select count(*) n, min(day) first, max(day) last from talk where workspace_id = ?").get(ws.id) as { n: number; first: string | null; last: string | null };
export const since = (ws: Desk, days: number) => addDays(now(ws), 1 - days);
