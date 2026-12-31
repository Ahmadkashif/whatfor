import { addDays, today } from "../engine/days.ts";
import { db } from "../server/db.ts";
import type { Scoped } from "../server/scoped.ts";
import { type Desk, finish, newTalk, saveHouse } from "./desk.ts";
import type { NewTalk, TalkRow } from "./model.ts";
import type { Outcome } from "./words.ts";

/** Every line is made up by us. None comes from a real person or a complaint. */
type Line = [story: string, who: NewTalk["who"], checked: NewTalk["checked"], pressed: NewTalk["pressed"], dollars: number, outcome: Outcome | null, note: string];
const odd: Line[] = [
  ["My grandson is in jail after a car accident and his lawyer needs the bail today.", "remote", "no", ["secret", "hurry"], 4500, "left", "Called the grandson on his own phone from the counter. He was at work."],
  ["The fraud department from my bank called and I have to move my money to a safe account.", "office", "no", ["phone"], 2900, "left", "Asked them to hang up. The number on the card knew nothing about it."],
  ["It's the deposit for an apartment, the owner is overseas and will mail the keys.", "stranger", "no", [], 1400, "left", "Has never been inside. Will ask to see it first."],
  ["I sold my couch and the buyer sent a check for too much, so I send the rest to the mover.", "stranger", "no", ["hurry"], 850, "left", "The check hasn't cleared. Will wait."],
  ["The tax office called and there is a warrant for my arrest unless I pay today.", "office", "no", ["secret"], 1200, "left", "Didn't want to talk at first. Took the sheet and called a friend."],
  ["I got approved for a loan, but I have to pay the insurance fee before they send it.", "office", "no", [], 600, "left", ""],
  ["I need to pay a tax so I can withdraw my crypto investment.", "stranger", "no", ["hurry"], 3200, "refused", "Third payment to the same platform. Manager said no under our house rule."],
  ["The power company said they will shut off the lights in an hour unless I pay.", "office", "no", ["hurry"], 380, "left", "Called the number on the bill. The account is paid up."],
  ["Our supplier sent an email with new bank details for the wire.", "office", "yes", [], 7800, "sent", "Phoned the supplier on last year's number. The change is real."],
  ["I start a new job Monday. They mailed me a check so I can pay their vendor for my equipment.", "stranger", "no", [], 1900, "left", "Met nobody from the company. Will call the number on its website."],
  ["Someone from tech support refunded me too much and I need to send the difference back.", "office", "no", ["phone"], 999, "left", "Hung up at the counter and changed the bank password."],
  ["It's for a puppy from a website, they said shipping costs more now.", "stranger", "no", [], 650, "sent", "Told them about it twice. They were sure and wanted to go on."],
  ["Help with some papers.", "remote", "no", [], 700, "sent", "Called the cousin from the counter. It's for a passport."],
  ["My cousin needs it.", "remote", "yes", [], 250, "sent", "Spoke yesterday."],
];
const plain: [string, number, NewTalk["who"]][] = [["Monthly money for my mother's groceries.", 200, "close"], ["Paying back my brother for the plane tickets he bought us.", 460, "close"], ["Tuition for my daughter, the school's bill is here.", 1250, "own"], ["My share of my parents' roof repair.", 500, "close"], ["Birthday money for my niece.", 100, "close"], ["Paying the painter who finished our kitchen last week.", 900, "own"], ["Sending my husband money for the electric bill at home.", 180, "close"], ["Down payment on my father's hospital bed, the clinic gave me the invoice.", 700, "own"], ["For my son's school uniform and books.", 150, "close"], ["Splitting the cost of our family reunion.", 320, "close"]];
const places = ["Elm Street", "Harbor Mall", "Station Road"], people = ["Rosa Medina", "Theo Grant", "Ines Park", "Marcus Bell"];

/** A made-up company with three counters and seven weeks behind it. Used by "try it with sample data" and by `npm run seed`. */
export function seedSample({ id, data }: { id: string; data: Scoped }) {
  let s = 5203; const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647), ws: Desk = { id, data }, zone = "America/Chicago", now = today(zone), log: [string, string, string, string][] = [];
  saveHouse(ws, { zone, rule: "When the page says stop, get the shift lead before any money moves. For $3,000 or more, ask the sender to come back tomorrow.", phone: "555-0142", keep_days: 90 });
  const ids = places.map((name) => data.insert<{ id: string }>("place", { name }).id), begun = addDays(now, -49);
  log.push([`${begun}T14:05`, people[0]!, "house.saved", ""], ...places.map((p, k): [string, string, string, string] => [`${begun}T14:1${k}`, people[0]!, "place.added", p]));
  let next = 0;
  const add = (day: string, minute: number, [story, who, checked, pressed, amount, outcome, note]: Line, place: number, by: string) => {
    const at = `${day}T${String(15 + Math.floor(minute / 60)).padStart(2, "0")}:${String(minute % 60).padStart(2, "0")}`;
    const t = newTalk(ws, { story, who, checked, pressed, like: null, place: ids[place]!, by, ref: `R-${20410 + next++}`, amount: amount * 100 }, day);
    log.push([at, by, "talk.added", `No. ${t.no}`]);
    // An ordinary reason can still hold a word that asks for a second look, and a stop needs a note to go out.
    if (outcome) { const f = finish(ws, t.id, { outcome, by, note: note || (outcome === "sent" && t.advice === "stop" ? "Asked the questions. It's an ordinary bill." : "") }); data.update<TalkRow>("talk", f.id, { created_at: `${at}:00.000Z`, outcome_at: `${at}:40.000Z` }); log.push([`${at}:40`, by, "talk.finished", `No. ${t.no}, ${outcome === "sent" ? "sent" : outcome === "left" ? "not sent" : "we said no"}`]); }
    else data.update<TalkRow>("talk", t.id, { created_at: `${at}:00.000Z` });
  };
  let k = 0;
  for (let back = 48; back >= 1; back--) {
    const day = addDays(now, -back); if (new Date(`${day}T00:00Z`).getUTCDay() === 0) continue;
    const many = 2 + Math.floor(rnd() * 3);
    for (let n = 0; n < many; n++) {
      const place = Math.floor(rnd() * 3), by = people[Math.floor(rnd() * 4)]!, minute = 20 + n * 90 + Math.floor(rnd() * 60);
      if (rnd() < 0.36) add(day, minute, odd[k++ % odd.length]!, place, by);
      else { const [story, dollars, who] = plain[Math.floor(rnd() * plain.length)]!; add(day, minute, [story, who, null, [], dollars, "sent", ""], place, by); }
    }
  }
  // Still open, so the first screen has something to do.
  add(addDays(now, -1), 420, ["The doctor on the phone says my nephew is in the hospital and they need a payment first.", "remote", "no", ["hurry"], 1600, null, ""], 0, people[1]!);
  const p = newTalk(ws, { story: "A contractor found us online and wants the whole deposit before he starts the roof.", who: "stranger", checked: "no", pressed: [], like: null, place: ids[1]!, by: people[2]!, ref: "R-20990", amount: 240000 }, addDays(now, -1));
  finish(ws, p.id, { outcome: "paused", by: people[2]!, note: "Went home to look up his license. Back tomorrow." }); log.push([`${addDays(now, -1)}T22:10`, people[2]!, "talk.added", `No. ${p.no}`], [`${addDays(now, -1)}T22:12`, people[2]!, "talk.finished", `No. ${p.no}, paused`]);
  for (const [back, who, hits, missed] of [[47, 0, 9, "Changed bank details"], [46, 1, 6, "Fake check, send some back; Fake support or refund"], [46, 2, 8, "Fake job"], [45, 3, 7, "Rental that isn't theirs; an ordinary reason"], [18, 1, 9, "Fake support or refund"], [17, 3, 10, ""], [2, 2, 10, ""]] as const) { const day = addDays(now, -back); data.insert("practice", { person: people[who], day, hits, total: 10, missed }); log.push([`${day}T13:30`, people[who]!, "practice.done", `${hits} of 10`]); }
  const write = db().prepare("insert into audit (workspace_id, user_name, action, subject, at) values (?, ?, ?, ?, ?)"), last = new Date(Date.now() - 60_000).toISOString();
  db().prepare("update audit set at = ? where workspace_id = ? and action = 'workspace.created'").run(`${begun}T14:00:00.000Z`, id);
  for (const [at, who, action, subject] of log.map((l): typeof l => [`${l[0].length === 16 ? `${l[0]}:00` : l[0]}.000Z`, l[1], l[2], l[3]]).sort((a, b) => a[0].localeCompare(b[0]))) write.run(id, who, action, subject, at > last ? last : at);
}
