import { split, type Text } from "./cues.ts";
import { type Script, type ScriptId, SCRIPTS } from "./scripts.ts";

export type Tell = { tell: string; words: string; at: number; weight: number };
export type Match = { id: ScriptId; name: string; score: number; tells: Tell[] };
export type Reading = { level: "match" | "signs" | "none"; best: Match | null; others: Match[]; words: number };
export const MATCH = 3, SIGNS = 2;

function score(s: Script, t: Text): Match {
  const tells: Tell[] = [];
  for (const c of s.cues) {
    const f = c.find(t);
    if (!f) continue;
    const same = tells.find((x) => x.tell === c.tell);
    if (!same) tells.push({ tell: c.tell, words: t.raw.slice(f.at, f.end), at: f.at, weight: c.weight });
    else if (c.weight > same.weight) Object.assign(same, { words: t.raw.slice(f.at, f.end), at: f.at, weight: c.weight });
  }
  return { id: s.id, name: s.name, score: tells.reduce((n, x) => n + x.weight, 0), tells };
}
/** Compares the story with each script. It reads the story only: it takes no name, age, country, language or history. */
export function read(story: string): Reading {
  const t = split(story);
  const all = SCRIPTS.map((s) => score(s, t)).filter((m) => m.score > 0).sort((a, b) => b.score - a.score);
  const best = all[0] && all[0].score >= SIGNS ? all[0] : null;
  return { level: !best ? "none" : best.score >= MATCH ? "match" : "signs", best, others: all.slice(1).filter((m) => m.score >= MATCH).slice(0, 2), words: t.words.length };
}
