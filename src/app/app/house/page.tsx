import type { Metadata } from "next";
import { Do } from "@/client/account-forms";
import { HouseForm, PlaceForm, PlaceName } from "@/client/counter";
import { getHouse, getPlaces } from "@/product/desk";
import { zones } from "@/product/model";
import { pageWorkspace } from "@/server/page";

export const metadata: Metadata = { title: "House rules" };
export default async function Page() {
  const ws = await pageWorkspace(), h = getHouse(ws), places = getPlaces(ws);
  if (ws.role !== "owner") return <><h1>House rules</h1><p>{h.rule || "No rule is written yet."}</p><p>Reasons are erased after {h.keep_days} days. Only an owner can change this.</p><h2>Counters</h2><ul>{places.map((p) => <li key={p.id}>{p.name}</li>)}</ul></>;
  return <><h1>House rules</h1><p>Whatfor never blocks a transfer. What happens after a stop is up to you, and this is where you say it.</p><div className="house"><HouseForm house={{ zone: h.zone, rule: h.rule, phone: h.phone, keep_days: h.keep_days }} zones={zones} />
    <section><h2>Counters</h2><ul className="plain rows">{places.map((p) => <li key={p.id} className="place"><PlaceName place={p} /><Do path={`/api/places/${p.id}`} method="DELETE" confirm={`Delete ${p.name}?`}>Delete</Do></li>)}</ul><PlaceForm /></section></div></>;
}
