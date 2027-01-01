import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { Do } from "@/client/account-forms";
import { Answer } from "@/client/answer";
import { Counter, FinishForm, PhoneBox, Print } from "@/client/counter";
import { Marked } from "@/client/slip";
import { sayDay, sayTime } from "@/engine/days";
import { dollars } from "@/engine/money";
import { closed as isClosed, findTalk, getHouse, getKept, getPlaces, pressedOf, seenOf } from "@/product/desk";
import { askOwner } from "@/product/finished";
import { advice, checked, outcomes, pressed, who } from "@/product/words";
import { pageWorkspace } from "@/server/page";

export const metadata: Metadata = { title: "Conversation" };
export default async function Page({ params, searchParams }: PageProps<"/app/talks/[id]">) {
  const { id } = await params, q = await searchParams, ws = await pageWorkspace(), t = findTalk(ws, id); if (!t) notFound();
  const places = getPlaces(ws), place = places.find((p) => p.id === t.place_id)!, seen = seenOf(t), house = getHouse(ws), closed = isClosed(t), kept = getKept(ws, t.id);
  return (
    <>
      <p className="back"><Link href="/app/talks">Log</Link></p>
      <h1>Conversation {t.no}</h1>
      <p className="facts">{place.name}, {sayDay(t.day)}, {t.by}{t.amount !== null && `, ${dollars(t.amount)}`}{t.ref && `, receipt ${t.ref}`}</p>
      <div className="counter">
        <div className="left">
          <div className="slip read"><b>What&apos;s it for?</b><p>{t.erased_at ? "The reason was erased after the days you set." : t.story ? <Marked story={t.story} tells={seen.tells} /> : "No reason written yet."}</p></div>
          <dl className="told-list"><div><dt>Who asked</dt><dd>{t.who ? who[t.who] : "Not asked"}</dd></div>{t.who && t.who !== "own" && t.who !== "close" && <div><dt>Called them on a number they already had</dt><dd>{t.checked ? checked[t.checked] : "Not asked"}</dd></div>}<div><dt>Pressure</dt><dd>{pressedOf(t).map((p) => pressed[p]).join(", ") || "None noted"}</dd></div>{t.answered_at && <div><dt>Answered by</dt><dd>The sender, on their own phone</dd></div>}</dl>
          {!closed && !t.erased_at && <PhoneBox id={t.id} open={q.phone === "1"} answered={!!t.answered_at} />}
          <Print script={t.advice === "clear" ? null : t.script} />
        </div>
        <div className="right">
          <Answer seen={seen} rule={house.rule} />
          <section className="finish">
            {t.outcome && <p className="made"><b>{outcomes[t.outcome][0]}</b>, by {t.outcome_by}{t.outcome_note && <>. {t.outcome_note}</>}</p>}
            {closed ? <Do path={`/api/talks/${t.id}/outcome`} method="DELETE" confirm="Take back what happened?">Take it back</Do> : <FinishForm key={t.outcome ?? ""} row={t} me={ws.userName} />}
          </section>
        </div>
      </div>
      {!closed && !t.erased_at && <details className="change"><summary>Change the answers</summary><Counter key={`${t.answered_at}`} places={places} me={ws.userName} rule={house.rule} row={t} /></details>}
      {kept.length > 0 && <section className="kept"><h2>Written down before</h2><ol className="plain">{kept.map((k) => (
        <li key={k.id}>
          <p className="made"><b>{outcomes[k.outcome][0]}</b>, by {k.outcome_by}{k.outcome_note && <>. {k.outcome_note}</>}</p>
          <p className="small">Written down {sayTime(k.outcome_at, house.zone)}. Taken back by {k.taken_by}, {sayTime(k.created_at, house.zone)}.</p>
          <details><summary>The answers then</summary><dl className="told-list">{([
            ["What's it for?", t.erased_at ? "Erased after the days you set" : k.story || "No reason written"], ["The page said", advice[k.advice].short], ["Who asked", k.who ? who[k.who] : "Not asked"], ...(k.checked ? [["Called them on a number they already had", checked[k.checked]]] : []), ["Pressure", pressedOf(k).map((p) => pressed[p]).join(", ") || "None noted"],
            ...(k.answered_at ? [["Answered by", "The sender, on their own phone"]] : []), ["Counter", `${k.place}, ${k.by}`], ...(k.amount !== null ? [["Amount", dollars(k.amount)]] : []), ...(k.ref ? [["Receipt", k.ref]] : []),
          ] as [string, string][]).map(([a, b]) => <div key={a}><dt>{a}</dt><dd>{b}</dd></div>)}</dl></details>
        </li>))}</ol></section>}
      {ws.role !== "owner" && <p className="small">{askOwner(ws, "delete a conversation")}</p>}
      {ws.role === "owner" && <p><Do path={`/api/talks/${t.id}`} method="DELETE" confirm="Delete this conversation for good?" then="/app/talks">Delete conversation</Do></p>}
    </>
  );
}
