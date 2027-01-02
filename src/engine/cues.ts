/** A cue is one sign in a story. Two ways to write one:
 *  said(): exact wording. "a|b" either word, "word*" any ending, "_" joins words that belong together.
 *  near(): one word from every group, in any order, within a number of words of each other. */
export type Found = { at: number; end: number };
export type Cue = { weight: number; tell: string; find: (t: Text) => Found | null };
export type Text = { raw: string; words: { w: string; at: number; end: number }[] };

/** Same length in, same length out, so a match can be shown in the sender's own words. */
export const plain = (s: string) => s.replace(/[\u2018\u2019`]/g, "'").replace(/[\u201c\u201d]/g, '"').replace(/[\u2013\u2014]/g, "-");
export function split(story: string): Text {
  const raw = plain(story);
  return { raw, words: [...raw.matchAll(/[A-Za-z0-9][A-Za-z0-9']*/g)].map((m) => ({ w: m[0].toLowerCase(), at: m.index, end: m.index + m[0].length })) };
}
type Alt = string[];
const alts = (group: string): Alt[] => group.split("|").map((a) => a.split("_"));
const same = (pattern: string, w: string) => (pattern.endsWith("*") ? w.startsWith(pattern.slice(0, -1)) : w === pattern || w === `${pattern}'s`);
/** Index of the last word of the alternative that starts at i, or -1. */
function hit(t: Text, i: number, list: Alt[]) {
  let far = -1;
  for (const a of list) if (i + a.length <= t.words.length && a.every((p, k) => same(p, t.words[i + k].w))) far = Math.max(far, i + a.length - 1);
  return far;
}
export function said(weight: number, tell: string, ...phrases: string[]): Cue {
  const list = phrases.map((p) => p.split(" ").map(alts));
  return { weight, tell, find: (t) => {
    for (let i = 0; i < t.words.length; i++) for (const groups of list) {
      let at = i, last = -1;
      for (const g of groups) { last = hit(t, at, g); if (last < 0) break; at = last + 1; }
      if (last >= 0) return { at: t.words[i].at, end: t.words[last].end };
    }
    return null;
  } };
}
export function near(weight: number, tell: string, within: number, ...groups: string[]): Cue {
  const list = groups.map(alts);
  return { weight, tell, find: (t) => {
    const hits = list.map((g) => t.words.flatMap((_, i) => { const e = hit(t, i, g); return e < 0 ? [] : [[i, e]]; }));
    if (hits.some((h) => !h.length)) return null;
    let best: [number, number] | null = null;
    for (const [s0] of hits.flat()) { // the leftmost word of the span is one of the hits
      let to = s0, ok = true, used = new Set<number>();
      for (const h of hits) { const n = h.find(([s]) => s >= s0 && !used.has(s)); if (!n) { ok = false; break; } used.add(n[0]); to = Math.max(to, n[1]); }
      if (ok && to - s0 < within && (!best || to - s0 < best[1] - best[0])) best = [s0, to];
    }
    return best && { at: t.words[best[0]].at, end: t.words[best[1]].end };
  } };
}
/** Wraps a cue so that it stays quiet when every sign in `when` is there, and nothing in `but` is. */
export const unless = (when: Cue[], but: Cue) => (cue: Cue): Cue => ({ ...cue, find: (t) => (when.every((c) => c.find(t)) && !but.find(t) ? null : cue.find(t)) });
