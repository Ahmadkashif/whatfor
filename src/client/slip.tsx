"use client";
import { useId } from "react";
import type { Tell } from "@/engine/read";

type Mark = Pick<Tell, "at" | "words">;
/** Joins marks that overlap, and leaves out any that no longer fit the text. */
export function pieces(story: string, tells: Mark[]) {
  const spans = tells.filter((t) => t.words && story.slice(t.at, t.at + t.words.length).length === t.words.length).map((t) => [t.at, t.at + t.words.length] as [number, number]).sort((a, b) => a[0] - b[0]), out: [string, boolean][] = [];
  let at = 0;
  for (const [from, to] of spans.reduce<[number, number][]>((all, s) => { const last = all.at(-1); if (last && s[0] <= last[1]) last[1] = Math.max(last[1], s[1]); else all.push([...s]); return all; }, [])) { out.push([story.slice(at, from), false], [story.slice(from, to), true]); at = to; }
  return [...out, [story.slice(at), false] as [string, boolean]].filter(([s]) => s);
}
export const Marked = ({ story, tells }: { story: string; tells: Mark[] }) => <>{pieces(story, tells).map(([s, on], k) => (on ? <mark key={k}>{s}</mark> : <span key={k}>{s}</span>))}</>;

/** A reason that can be typed over, with the telling words marked as they are typed. */
export function Slip({ label, value, tells, onChange, hint, max = 2000, placeholder, lang }: { label: React.ReactNode; value: string; tells: Mark[]; onChange: (v: string) => void; hint?: string; max?: number; placeholder?: string; lang?: string }) {
  const id = useId();
  return <div className="slip"><label htmlFor={id}>{label}</label><div className="slip-text"><div aria-hidden="true"><Marked story={value} tells={tells} />{"\n"}</div><textarea id={id} value={value} maxLength={max} rows={2} lang={lang} spellCheck={false} placeholder={placeholder} aria-describedby={hint ? `${id}-h` : undefined} onChange={(e) => onChange(e.target.value)} /></div>{hint && <small id={`${id}-h`}>{hint}</small>}</div>;
}
