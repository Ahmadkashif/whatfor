"use client";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import type { PressureId } from "@/engine/pressure";
import { type ScriptId, SCRIPTS } from "@/engine/scripts";
import { type Checked, talk, type Who } from "@/engine/talk";
import { clean, es, type Lang, sender } from "@/product/words";
import { Many, Taps } from "./counter-taps";
import { send } from "./send";

export type Given = { story: string; who: Who | null; checked: Checked | null; pressed: PressureId[]; like: ScriptId | "none" | null; answered: boolean; done: boolean };
/** What the sender sees on their own phone: a few taps, then plain words. It never says that the person did something wrong. */
export function SenderPage({ token, company, phone, given }: { token: string; company: string; phone: string; given: Given }) {
  const router = useRouter(), [lang, setLang] = useState<Lang>("en"), [g, set] = useState(given), [editing, setEditing] = useState(!given.answered), [error, setError] = useState(""), [busy, setBusy] = useState(false), w = sender[lang], other: Lang = lang === "en" ? "es" : "en";
  const t = useMemo(() => talk(g.story, g), [g]), id = t.script?.id ?? null, name = id && (lang === "en" ? SCRIPTS.find((s) => s.id === id)!.name : es[id].name), check = id && (lang === "en" ? SCRIPTS.find((s) => s.id === id)!.check : es[id].check);
  async function submit(e: React.FormEvent) { e.preventDefault(); if (busy) return; setBusy(true); setError(""); try { await send(`/api/shared/${token}`, { story: clean(g.story), who: g.who, checked: g.checked, pressed: g.pressed, like: g.like }); setEditing(false); router.refresh(); scrollTo({ top: 0 }); } catch (x) { setError((x as Error).message); } finally { setBusy(false); } }
  return (
    <main className="sender" lang={lang}>
      <header><p>{company}</p><button type="button" className="quiet" lang={other} onClick={() => { setLang(other); document.documentElement.lang = other; }}>{w.other}</button></header>
      {given.done ? <><h1>{w.title}</h1><p>{w.done}</p></> : editing ? <>
        <h1>{w.title}</h1><p>{w.intro}</p>
        <form onSubmit={submit} method="post">
          <div className="slip"><label htmlFor="story">{w.story}</label><textarea id="story" rows={3} maxLength={2000} value={g.story} aria-describedby="story-h" onChange={(e) => set({ ...g, story: e.target.value })} /><small id="story-h">{w.storyHint}</small></div>
          <Taps legend={w.whoAsked} name="who" options={w.who} value={g.who} onPick={(who) => set({ ...g, who })} />
          {g.who && g.who !== "own" && g.who !== "close" && <Taps legend={w.check} name="checked" options={{ yes: w.yes, no: w.no }} value={g.checked} onPick={(checked) => set({ ...g, checked })} />}
          <Many legend={w.press} options={w.pressed} value={g.pressed} onPick={(pressed) => set({ ...g, pressed })} />
          <p data-part="field"><label htmlFor="like">{w.like}</label><select id="like" value={g.like ?? ""} onChange={(e) => set({ ...g, like: (e.target.value || null) as Given["like"] })}><option value="">...</option><option value="none">{w.likeNone}</option>{SCRIPTS.map((s) => <option key={s.id} value={s.id}>{lang === "en" ? s.name : es[s.id].name}</option>)}</select></p>
          <p role="alert" data-part="error">{error}</p><button type="submit" disabled={busy}>{w.send}</button>
        </form></> : <div className="told" data-advice={t.advice}>
        <h1>{w.advice[t.advice][0]}</h1><p>{w.advice[t.advice][1]}</p><p role="status" className="small">{w.sent}</p>
        {name && t.advice !== "clear" && <><p>{w.seems}</p><h2>{name}</h2><div className="do-first"><b>{w.first}</b><p>{check}</p></div></>}
        <p><button type="button" className="quiet" onClick={() => setEditing(true)}>{w.again}</button></p></div>}
      <section className="help-lines"><h2>{w.help}</h2><ul className="plain"><li><b>{w.danger}</b></li><li>{w.aarp}</li><li>{w.elder}</li><li>{w.report}</li>{phone && <li>{company}: {phone}</li>}</ul></section>
    </main>
  );
}
