"use client";
import { useState } from "react";
import type { PressureId } from "@/engine/pressure";
import type { ScriptId } from "@/engine/scripts";
import type { Checked, Who } from "@/engine/talk";
import { clean, type Lang, sender } from "@/product/words";
import { Many, Taps } from "./counter-taps";
import { send } from "./send";

const empty = { story: "", who: null as Who | null, checked: null as Checked | null, pressed: [] as PressureId[], like: null as ScriptId | "none" | null };
/** What the sender sees on their own phone: a few taps, then a thank you. The person who wants the money may be reading along, so the page says the same to
 *  everyone. What we found shows on the clerk's screen only, and answers that were sent are never shown here again. */
export function SenderPage({ token, company, phone, answered, done }: { token: string; company: string; phone: string; answered: boolean; done: boolean }) {
  const [lang, setLang] = useState<Lang>("en"), [g, set] = useState(empty), [asking, setAsking] = useState(!answered), [error, setError] = useState(""), [busy, setBusy] = useState(false), w = sender[lang], other: Lang = lang === "en" ? "es" : "en";
  async function submit(e: React.FormEvent) { e.preventDefault(); if (busy) return; setBusy(true); setError(""); try { await send(`/api/shared/${token}`, { story: clean(g.story), who: g.who, checked: g.checked, pressed: g.pressed, like: g.like }); set(empty); setAsking(false); scrollTo({ top: 0 }); } catch (x) { setError((x as Error).message); } finally { setBusy(false); } }
  return (
    <main className="sender" lang={lang}>
      <header><p>{company}</p><button type="button" className="quiet" lang={other} onClick={() => { setLang(other); document.documentElement.lang = other; }}>{w.other}</button></header>
      {done ? <><h1>{w.title}</h1><p>{w.done}</p></> : asking ? <>
        <h1>{w.title}</h1><p>{w.intro}</p>
        <form onSubmit={submit} method="post">
          <div className="slip"><label htmlFor="story">{w.story}</label><textarea id="story" rows={3} maxLength={2000} value={g.story} aria-describedby="story-h" onChange={(e) => set({ ...g, story: e.target.value })} /><small id="story-h">{w.storyHint}</small></div>
          <Taps legend={w.whoAsked} name="who" options={w.who} value={g.who} onPick={(who) => set({ ...g, who })} />
          {g.who && g.who !== "own" && g.who !== "close" && <Taps legend={w.check} name="checked" options={{ yes: w.yes, no: w.no }} value={g.checked} onPick={(checked) => set({ ...g, checked })} />}
          <Many legend={w.press} options={w.pressed} value={g.pressed} onPick={(pressed) => set({ ...g, pressed })} />
          <p data-part="field"><label htmlFor="like">{w.like}</label><select id="like" value={g.like ?? ""} onChange={(e) => set({ ...g, like: (e.target.value || null) as ScriptId | "none" | null })}><option value="">...</option>{(Object.entries(w.about) as [ScriptId, string][]).map(([id, name]) => <option key={id} value={id}>{name}</option>)}<option value="none">{w.likeNone}</option></select></p>
          <p role="alert" data-part="error">{error}</p><button type="submit" disabled={busy}>{w.send}</button>
        </form></> : <div className="told"><h1>{w.thanks}</h1><p role="status">{w.sent}</p><p><button type="button" className="quiet" onClick={() => setAsking(true)}>{w.again}</button></p></div>}
      <footer className="small"><p>{w.emergency}</p>{phone && <p>{company}: {phone}</p>}</footer>
    </main>
  );
}
