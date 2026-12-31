import type { Metadata } from "next";
import { Practice } from "@/client/practice";
import { sayDay } from "@/engine/days";
import type { PracticeRow } from "@/product/model";
import { pageWorkspace } from "@/server/page";

export const metadata: Metadata = { title: "Practice" };
export default async function Page() {
  const ws = await pageWorkspace(), rows = ws.data.list<PracticeRow>("practice", { order: "day", desc: true, limit: 50 });
  return <><h1>Practice</h1><Practice me={ws.userName} />
    <section><h2>Past rounds</h2>{!rows.length ? <p>Nobody has practiced yet.</p> : <ul className="plain rows">{rows.map((r) => <li key={r.id}><b>{r.person}</b> {r.hits} of {r.total}, {sayDay(r.day)}{r.missed && <><br /><span className="small">Missed: {r.missed}</span></>}</li>)}</ul>}</section></>;
}
