import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { Do } from "@/client/account-forms";
import { Answer } from "@/client/answer";
import { Counter, FinishForm, PhoneBox, Print } from "@/client/counter";
import { Marked } from "@/client/slip";
import { sayDay } from "@/engine/days";
import { dollars } from "@/engine/money";
import { findTalk, getHouse, getPlaces, pressedOf, seenOf } from "@/product/desk";
import { checked, outcomes, pressed, who } from "@/product/words";
import { pageWorkspace } from "@/server/page";

export const metadata: Metadata = { title: "Conversation" };
export default async function Page({ params, searchParams }: PageProps<"/app/talks/[id]">) {
  const { id } = await params, q = await searchParams, ws = await pageWorkspace(), t = findTalk(ws, id); if (!t) notFound();
  const places = getPlaces(ws), place = places.find((p) => p.id === t.place_id)!, seen = seenOf(t), house = getHouse(ws), closed = !!t.outcome && t.outcome !== "paused";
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
      {ws.role === "owner" && <p><Do path={`/api/talks/${t.id}`} method="DELETE" confirm="Delete this conversation for good?" then="/app/talks">Delete conversation</Do></p>}
    </>
  );
}
