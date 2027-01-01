"use client";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { renderSVG } from "uqr";
import type { PressureId } from "@/engine/pressure";
import { cents } from "@/engine/money";
import { type ScriptId, SCRIPTS } from "@/engine/scripts";
import { type Checked, talk, type Who } from "@/engine/talk";
import type { PlaceRow, TalkRow } from "@/product/model";
import { checked, clean, keep, type Outcome, outcomes, pressed, who } from "@/product/words";
import { Answer } from "./answer";
import { Many, Taps } from "./counter-taps";
import { Field, Form } from "./form";
import { send } from "./send";
import { Slip } from "./slip";

export function LikePick({ value, onPick, id, label = "Is the page wrong? Pick the script yourself" }: { value: ScriptId | "none" | null; onPick: (v: ScriptId | "none" | null) => void; id: string; label?: string }) {
  return <p data-part="field"><label htmlFor={id}>{label}</label><select id={id} value={value ?? ""} onChange={(e) => onPick((e.target.value || null) as ScriptId | "none" | null)}><option value="">Let the page read it</option><option value="none">None. It&apos;s an ordinary reason</option>{SCRIPTS.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</select></p>;
}

const HERE = "whatfor-counter";
/** The working screen. The reason is read in the browser as it is typed, by the same code the server runs when it is saved. */
export function Counter({ places, me, rule, row }: { places: PlaceRow[]; me: string; rule: string; row?: TalkRow }) {
  const router = useRouter(), [story, setStory] = useState(row?.story ?? ""), [w, setWho] = useState<Who | null>(row?.who ?? null), [c, setChecked] = useState<Checked | null>(row?.checked ?? null), [p, setPressed] = useState<PressureId[]>(row ? (JSON.parse(row.pressed) as PressureId[]) : []), [like, setLike] = useState<ScriptId | "none" | null>(row?.liked ?? null), [place, setPlace] = useState(row?.place_id ?? places[0]!.id), [by, setBy] = useState(row?.by ?? me);
  // A shared computer stays at one counter, so it remembers which.
  useEffect(() => { if (row) return; try { const had = JSON.parse(localStorage.getItem(HERE) ?? "{}") as { place?: string; by?: string }; if (places.some((x) => x.id === had.place)) setPlace(had.place!); if (had.by) setBy(had.by); } catch { /* the first counter is fine */ } }, [places, row]);
  const t = useMemo(() => talk(story, { who: w, checked: c, pressed: p, like }), [story, w, c, p, like]), begun = !!(story.trim() || w || p.length || like);
  const save = async (v: Record<string, string>, phone = false) => {
    const amount = v.amount?.trim() ? cents(v.amount) : null; if (v.amount?.trim() && amount === null) throw new Error(`"${v.amount}" is not an amount in dollars.`);
    const body = { story: clean(story), who: w, checked: c, pressed: p, like, place, by, ref: v.ref ?? "", amount };
    try { localStorage.setItem(HERE, JSON.stringify({ place, by })); } catch { /* it asks again next time */ }
    if (row) { await send(`/api/talks/${row.id}`, body, "PATCH"); router.push(`/app/talks/${row.id}`); router.refresh(); return; }
    const out = await send<{ talk: TalkRow }>("/api/talks", body); router.push(`/app/talks/${out.talk.id}${phone ? "?phone=1" : ""}`);
  };
  return (
    <div className="counter">
      <div className="left">
        <Slip label="What's it for?" value={story} tells={t.tells} onChange={setStory} placeholder="Type the reason the way they say it" hint="Leave out names. Long numbers and email addresses are taken out for you." />
        <Taps legend="Who asked for the money?" name="who" options={who} value={w} onPick={setWho} />
        {w && w !== "own" && w !== "close" && <Taps legend="Have they called that person on a number they already had?" name="checked" options={checked} value={c} onPick={setChecked} />}
        <Many legend="Is any of this happening?" options={pressed} value={p} onPick={setPressed} />
      </div>
      <div className="right">
        {begun ? <Answer seen={keep(t)} rule={rule} live /> : <section className="answer waiting" aria-label="What the page says"><p>Type a reason, or tap an answer. What to say next shows up here.</p></section>}
        <Form button={row ? "Save changes" : "Write it down"} action={(v) => save(v)} className="save">
          {begun && <LikePick id="like" value={like} onPick={setLike} />}
          <div className="cols">
            <p data-part="field"><label htmlFor="place">Counter</label><select id="place" value={place} onChange={(e) => setPlace(e.target.value)}>{places.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}</select></p>
            <Field label="Clerk" value={by} onChange={(e) => setBy(e.target.value)} maxLength={80} />
            <Field label="Amount, if you want it" name="amount" inputMode="decimal" required={false} defaultValue={row?.amount ? (row.amount / 100).toString() : ""} placeholder="450" />
            <Field label="Receipt number" name="ref" required={false} maxLength={24} defaultValue={row?.ref} />
          </div>
        </Form>
        {!row && <PhoneFirst start={() => save({}, true)} />}
      </div>
    </div>
  );
}
function PhoneFirst({ start }: { start: () => Promise<void> }) {
  const [error, setError] = useState(""), [busy, setBusy] = useState(false);
  return <div className="phone-first"><button type="button" className="quiet" disabled={busy} onClick={async () => { setBusy(true); setError(""); try { await start(); } catch (e) { setError((e as Error).message); setBusy(false); } }}>Let them answer on their own phone</button><small>In English or Spanish. You&apos;ll get a code for them to scan.</small><p role="alert" data-part="error">{error}</p></div>;
}

/** A code for the sender's phone. While it is on the screen the page looks for their answer every few seconds. */
export function PhoneBox({ id, open, answered }: { id: string; open: boolean; answered: boolean }) {
  const router = useRouter(), [url, setUrl] = useState(""), [error, setError] = useState(""), svg = useMemo(() => (url ? renderSVG(url, { border: 2, blackColor: "#3a0d18" }) : ""), [url]);
  const make = async () => { setError(""); try { setUrl((await send<{ link: { url: string } }>("/api/shares", { kind: "talk", id, do: "make", days: 1 })).link.url); } catch (e) { setError((e as Error).message); } };
  useEffect(() => { if (open) make(); }, []); // eslint-disable-line
  useEffect(() => { if (!url || answered) return; const n = setInterval(() => router.refresh(), 4000); return () => clearInterval(n); }, [url, answered, router]);
  if (!url) return <div className="phone-box"><button type="button" className="quiet" onClick={make}>{answered ? "Show the code again" : "Let them answer on their own phone"}</button><p role="alert" data-part="error">{error}</p></div>;
  return <div className="phone-box" data-open><div className="qr" role="img" aria-label="Code to scan with a phone" dangerouslySetInnerHTML={{ __html: svg }} /><div><p><b>Ask them to scan this.</b> It works for a day, and only for this conversation.</p><p>Their phone never shows what this page found, because someone else may be reading along. If you can, talk with them alone.</p><p><code>{url}</code></p><p role="status">{answered ? "Their answers are in." : "Waiting for their answers. This page looks by itself."}</p></div></div>;
}

export function FinishForm({ row, me }: { row: TalkRow; me: string }) {
  const router = useRouter(), [picked, setPicked] = useState<Outcome | null>(row.outcome), names = Object.fromEntries(Object.entries(outcomes).map(([k, v]) => [k, v[0]])) as Record<Outcome, string>, needs = picked === "sent" && row.advice === "stop";
  return <Form button={row.outcome ? "Save changes" : "Finish"} action={async (v) => { if (!picked) throw new Error("Pick what happened."); await send(`/api/talks/${row.id}/outcome`, { outcome: picked, by: v.by, note: v.note ?? "" }, "PUT"); router.refresh(); return "Written down."; }}>
    <Taps legend="What happened?" name="outcome" options={names} value={picked} onPick={setPicked} />
    {picked && <p className="small">{outcomes[picked][1]}</p>}
    <Field label="Decided by" name="by" maxLength={80} defaultValue={row.outcome_by ?? me} />
    {!row.erased_at && <p data-part="field"><label htmlFor="note">{needs ? "What changed after the page said stop?" : "Note"}</label><textarea id="note" name="note" rows={3} maxLength={1000} required={needs} defaultValue={row.outcome_note} aria-describedby="note-h" /><small id="note-h">Leave names out, here too.</small></p>}
  </Form>;
}
export function PlaceForm({ first }: { first?: boolean }) {
  const router = useRouter();
  return <Form button={first ? "Open this counter" : "Add counter"} action={async (v, f) => { await send("/api/places", { name: v.name }); f.reset(); router.refresh(); return first ? undefined : `${v.name} is on the list.`; }}><Field label={first ? "Name of your counter" : "New counter"} name="name" maxLength={80} placeholder="Elm Street" hint={first ? "The street or the town is fine. You can add more later." : undefined} /></Form>;
}
export function PlaceName({ place }: { place: PlaceRow }) {
  const router = useRouter();
  return <Form button="Rename" className="inline" action={async (v) => { await send(`/api/places/${place.id}`, { name: v.name }, "PATCH"); router.refresh(); return "Saved."; }}><Field label={`Name of ${place.name}`} name="name" defaultValue={place.name} maxLength={80} /></Form>;
}
export function HouseForm({ house, zones }: { house: { zone: string; rule: string; phone: string; keep_days: number }; zones: Record<string, string> }) {
  const router = useRouter();
  return <Form button="Save house rules" action={async (v) => { await send("/api/house", { rule: v.rule, phone: v.phone, keep_days: Number(v.keep_days), zone: v.zone }, "PUT"); router.refresh(); return "Saved. Every counter uses it now."; }}>
    <p data-part="field"><label htmlFor="rule">What a clerk does when the page says stop</label><textarea id="rule" name="rule" rows={4} maxLength={600} defaultValue={house.rule} aria-describedby="rule-h" /><small id="rule-h">It shows on every stop. Ask your lawyer what your state lets you delay or refuse.</small></p>
    <Field label="Phone number on the sheet you hand over" name="phone" type="tel" required={false} maxLength={40} defaultValue={house.phone} />
    <Field label="Erase the reasons after, in days" name="keep_days" type="number" min={1} max={1825} defaultValue={house.keep_days} hint="The reason, the marked words and the notes go. What the page said and what happened stay." />
    <p data-part="field"><label htmlFor="zone">Time zone</label><select id="zone" name="zone" defaultValue={house.zone}>{Object.entries(zones).map(([k, t]) => <option key={k} value={k}>{t}</option>)}</select></p>
  </Form>;
}
export function Print({ script, label = "Sheet to hand over" }: { script: ScriptId | null; label?: string }) {
  const q = script ? `&script=${script}` : "";
  return <p className="row"><span>{label}:</span><a className="button quiet" download href={`/api/sheet?lang=en${q}`}>In English (PDF)</a><a className="button quiet" download href={`/api/sheet?lang=es${q}`}>In Spanish (PDF)</a></p>;
}
