import { type Script, SCRIPTS } from "@/engine/scripts";
import { Print } from "./counter";

/** All fifteen scripts with their steps, words and questions. */
export const Library = ({ print }: { print?: boolean }) => <div className="library">{SCRIPTS.map((s: Script) => <details key={s.id} id={s.id}><summary>{s.name}</summary><div><ol>{s.steps.map((x) => <li key={x}>{x}</li>)}</ol><div><p>Say: &ldquo;{s.say}&rdquo;</p><p>Ask:</p><ul>{s.ask.map((x) => <li key={x}>{x}</li>)}</ul><p><b>First:</b> {s.check}</p><p className="small">Read more: <a href={s.source.url}>{s.source.title}</a></p>{print && <Print script={s.id} />}</div></div></details>)}</div>;
