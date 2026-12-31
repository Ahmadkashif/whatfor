import { PRESSURE, type PressureId, pressure } from "./pressure.ts";
import { type Match, read, type Tell } from "./read.ts";
import { script, type ScriptId } from "./scripts.ts";

export const WHO = ["close", "remote", "stranger", "office", "own"] as const;
export type Who = (typeof WHO)[number];
export const CHECKED = ["yes", "no"] as const;
export type Checked = (typeof CHECKED)[number];
/** The script a person picked by hand, or "none" when they say the reader was wrong. It always beats the reader. */
export type Like = ScriptId | "none" | null;
export type Answers = { who: Who | null; checked: Checked | null; pressed: PressureId[]; like?: Like };
export const NO_ANSWERS: Answers = { who: null, checked: null, pressed: [] };
/** stop: talk before any money moves. ask: something needs an answer. clear: nothing matched, which is not proof. */
export type Advice = "stop" | "ask" | "clear";
export type Talk = { advice: Advice; why: string[]; script: Match | null; others: Match[]; pressed: { id: PressureId; words: string | null }[]; tells: Tell[]; missing: string[]; /** False when the words are Spanish, which the reader can't read. */ read: boolean };

const ES = new Set("para porque por que mi mis una uno el la los las del con está esta dijo dice dinero necesita nieto nieta hijo hija mandar enviar quiere pagar pago es se me le su yo".split(" "));
/** True when most of the short common words are Spanish. */
export const spanish = (story: string) => { const w = story.toLowerCase().match(/[a-záéíóúñü]+/g) ?? [], n = w.filter((x) => ES.has(x)).length; return n >= 2 && n / w.length > 0.25; };

/** The whole rule, in one place. It never sees who the sender is. */
export function talk(story: string, a: Answers): Talk {
  const es = spanish(story), raw = read(es ? "" : story), heard = es ? [] : pressure(story), like = a.like ?? null;
  const by = like && like !== "none" ? [raw.best, ...raw.others].find((m) => m?.id === like) ?? { id: like, name: script(like).name, score: 0, tells: [] } : null;
  const r = !like ? raw : { ...raw, level: by ? ("match" as const) : ("none" as const), best: by, others: by ? raw.others.filter((m) => m.id !== like) : [] };
  const pressed = [...new Set([...a.pressed, ...heard.map((h) => h.id)])].map((id) => ({ id, words: heard.find((h) => h.id === id)?.words ?? null }));
  const why: string[] = [];
  const stops = pressed.filter((p) => PRESSURE[p.id].stop);
  for (const p of stops) why.push(`${PRESSURE[p.id].name}. ${PRESSURE[p.id].why}`);
  if (by) why.push(`Someone picked this script by hand: ${by.name.toLowerCase()}.`);
  else if (r.level === "match") why.push(`The story follows a known script: ${r.best!.name.toLowerCase()}.`);
  if (a.who === "stranger" && a.checked !== "yes") why.push("The money is for someone the sender has never met.");
  if (a.who === "office" && a.checked === "no") why.push("A company or office got in touch first, and nobody has called it back on its own number.");
  const strong = stops.length > 0 || (r.level === "match" && a.checked !== "yes") || (a.who === "stranger" && a.checked === "no") || (a.who === "office" && a.checked === "no");
  const missing: string[] = [];
  if (es && !like) missing.push("This reason is in Spanish, and the reader knows only English. Pick the closest script by hand, or none.");
  else if (!es && r.words < 4) missing.push("The reason is very short. Ask what the money is for.");
  if (!a.who) missing.push("Ask who asked for the money.");
  if (a.who && a.who !== "own" && a.who !== "close" && !a.checked) missing.push("Ask if they've spoken to that person on a number they already had.");
  if (r.level === "signs") why.push(`Some signs of ${r.best!.name.toLowerCase()}.`);
  if (a.who === "remote" && a.checked === "no") why.push("The request came by phone or message and hasn't been checked with the person.");
  if (pressed.some((p) => p.id === "hurry")) why.push(`${PRESSURE.hurry.name}. ${PRESSURE.hurry.why}`);
  const advice: Advice = strong ? "stop" : why.length || missing.length ? "ask" : "clear";
  return { advice, why, script: r.best, others: r.others, pressed, tells: [...(r.best?.tells ?? []), ...heard].sort((x, y) => x.at - y.at), missing, read: !es };
}
/** Up to four questions, the script's own first. */
export function questions(t: Talk): string[] {
  const s = t.script ? script(t.script.id as ScriptId) : null;
  return [...(s?.ask ?? []), ...(s ? [] : ["What is the money for?", "How did they ask you for it?", "Have you sent them money before?"]), "Did anyone tell you what to say to us?"].slice(0, 4);
}
