"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { type ScriptId, script, SCRIPTS } from "@/engine/scripts";
import { CUSTOMERS, round } from "@/product/practice";
import { Field, Form } from "./form";
import { send } from "./send";

type Pick = ScriptId | "none";
const nameOf = (p: Pick) => (p === "none" ? "an ordinary reason" : script(p).name);
/** Ten made-up customers. The clerk picks first, then sees the answer. */
export function Practice({ me }: { me: string }) {
  const router = useRouter(), [ids, setIds] = useState<number[]>([]), [at, setAt] = useState(0), [picks, setPicks] = useState<{ id: number; pick: Pick }[]>([]);
  const begin = () => { setIds(round(Date.now())); setAt(0); setPicks([]); };
  if (!ids.length) return <div className="practice"><p className="customer">&ldquo;{CUSTOMERS[0]!.says}&rdquo;</p><p>Ten made-up customers. For each one, say which script it is, or that it&apos;s an ordinary reason.</p><button type="button" onClick={begin}>Start practice</button></div>;
  const hits = picks.filter((p) => CUSTOMERS[p.id]!.is === p.pick).length;
  if (at >= ids.length) return <div className="practice"><h2>{hits} of {ids.length} right</h2>
    <ul className="plain rows">{picks.filter((p) => CUSTOMERS[p.id]!.is !== p.pick).map((p) => { const c = CUSTOMERS[p.id]!; return <li key={p.id}><p>&ldquo;{c.says}&rdquo;</p><p>You said {nameOf(p.pick)}. It was <b>{nameOf(c.is)}</b>. {c.because}</p></li>; })}</ul>
    <Form button="Save my result" action={async (v) => { await send("/api/practice", { person: v.person, picks }); setIds([]); router.refresh(); }}><Field label="Your name" name="person" maxLength={80} defaultValue={me} /></Form><p><button type="button" className="quiet" onClick={begin}>Try again without saving</button></p></div>;
  const c = CUSTOMERS[ids[at]!]!, mine = picks.find((p) => p.id === ids[at]);
  const pick = (p: Pick) => { if (mine) return; setPicks([...picks, { id: ids[at]!, pick: p }]); };
  return <div className="practice"><p>Customer {at + 1} of {ids.length}</p><p className="customer">&ldquo;{c.says}&rdquo;</p>
    {!mine ? <div className="choices" role="group" aria-label="Which script is it?"><button type="button" onClick={() => pick("none")}>An ordinary reason</button>{SCRIPTS.map((s) => <button type="button" className="quiet" key={s.id} onClick={() => pick(s.id)}>{s.name}</button>)}</div>
      : <div className="told-you" role="status"><h2>{mine.pick === c.is ? "Right" : "Not this time"}</h2><p>It&apos;s <b>{nameOf(c.is)}</b>. {c.because}</p>{c.is !== "none" && <p>You could say: &ldquo;{script(c.is).say}&rdquo;</p>}<button type="button" autoFocus onClick={() => setAt(at + 1)}>{at + 1 < ids.length ? "Next customer" : "See my result"}</button></div>}
  </div>;
}
