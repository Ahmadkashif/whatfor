import { type PressureId, PRESSURE } from "@/engine/pressure";
import { type ScriptId, script } from "@/engine/scripts";
import { questions, type Talk } from "@/engine/talk";
import { advice, type Seen } from "@/product/words";

const strip = (s: string) => (s.length > 90 ? `${s.slice(0, 88).trimEnd()}...` : s);
/** What the page says about a reason: the word for it, why, what to say and what to ask. */
export function Answer({ seen, rule, live, level: H = "h2" }: { seen: Seen; rule?: string; live?: boolean; level?: "h2" | "h3" }) {
  const s = seen.script ? script(seen.script) : null, a = advice[seen.advice], ask = questions({ script: s && { id: s.id } } as Talk);
  return (
    <section className="answer" data-advice={seen.advice} aria-label="What the page says">
      <div className="verdict" role={live ? "status" : undefined}><H>{a.big}</H><p>{s && seen.advice !== "clear" ? <>{seen.advice === "stop" ? "Known script: " : "Closest script: "}<strong>{s.name}</strong></> : a.more}</p></div>
      <div className="talk">
        {s && seen.advice !== "clear" && <blockquote><p>&ldquo;{s.say}&rdquo;</p></blockquote>}
        {seen.advice !== "clear" && <><p className="label">Ask</p><ol>{ask.map((q) => <li key={q}>{q}</li>)}</ol></>}
        {s && seen.advice !== "clear" && <p className="first"><b>One thing to do first:</b> {s.check}</p>}
        {seen.advice === "stop" && rule && <p className="rule"><b>Your house rule:</b> {rule}</p>}
        {(seen.why.length > 0 || seen.missing.length > 0) && <details open={seen.advice === "ask"}><summary>Why it says this</summary><ul>{seen.why.map((w) => <li key={w}>{w}</li>)}{seen.missing.map((w) => <li key={w}>{w}</li>)}{seen.tells.length > 0 && [...new Map(seen.tells.map((t) => [t.tell, t])).values()].map((t) => <li key={t.tell}>{t.tell}: <q>{strip(t.words)}</q></li>)}</ul></details>}
      </div>
    </section>
  );
}
export const pressureName = (id: PressureId) => PRESSURE[id].name;
export const scriptName = (id: ScriptId) => script(id).name;
