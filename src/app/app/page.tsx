import type { Metadata } from "next";
import Link from "next/link";
import { sayDay } from "@/engine/days";
import { script } from "@/engine/scripts";
import { Counter, PlaceForm } from "@/client/counter";
import { getHouse, getPlaces, getTalks, houseSet } from "@/product/desk";
import { advice } from "@/product/words";
import { pageWorkspace } from "@/server/page";

export const metadata: Metadata = { title: "Counter" };
export default async function Page() {
  const ws = await pageWorkspace(), places = getPlaces(ws), owner = ws.role === "owner";
  if (!places.length) return <><h1>Open your first counter</h1>{owner ? <><p>Then you can type the first reason a sender gives you.</p><PlaceForm first /></> : <p>An owner has to add a counter first. Ask them to open Whatfor and give it a name.</p>}</>;
  const open = getTalks(ws, { from: "2000-01-01", to: "9999-12-31", show: "open" }, 30);
  return (
    <>
      <h1 className="unseen">Counter</h1>
      {owner && !houseSet(ws) && <p className="note"><Link href="/app/house">Write your house rules.</Link> Until then a stop shows the rule we start everyone with.</p>}
      <Counter places={places} me={ws.userName} rule={getHouse(ws).rule} />
      <section className="open"><h2>Still open</h2>{!open.length ? <p>Nothing is waiting. A conversation stays here until someone writes what happened.</p> : <ul className="plain log-list">{open.map((t) => <li key={t.id} data-advice={t.advice}><Link href={`/app/talks/${t.id}`}>No. {t.no}, {t.script ? script(t.script).name : advice[t.advice].short.toLowerCase()}</Link><span>{t.place}, {sayDay(t.day)}, {t.by}</span><span>{t.outcome === "paused" ? "Paused" : t.answered_at ? "They answered" : "Not finished"}</span></li>)}</ul>}</section>
    </>
  );
}
