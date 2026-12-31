import type { Metadata } from "next";
import Link from "next/link";
import { sayDay, sayMonth } from "@/engine/days";
import { dollars } from "@/engine/money";
import type { Advice } from "@/engine/talk";
import { month, now, span } from "@/product/desk";
import { advice, type Outcome, OUTCOMES, outcomes } from "@/product/words";
import { pageWorkspace } from "@/server/page";

export const metadata: Metadata = { title: "Month" };
const step = (m: string, n: number) => { const d = new Date(`${m}-01T00:00Z`); d.setUTCMonth(d.getUTCMonth() + n); return d.toISOString().slice(0, 7); };
export default async function Page({ searchParams }: PageProps<"/app/month">) {
  const ws = await pageWorkspace(), { m: q } = await searchParams, last = span(ws).last, m = typeof q === "string" && /^20\d\d-(0[1-9]|1[0-2])$/.test(q) ? q : (last ?? now(ws)).slice(0, 7), r = month(ws, m), stops = Object.values(r.byAdvice.stop).reduce((a, b) => a + b, 0), gone = r.byAdvice.stop.left + r.byAdvice.stop.refused;
  return (
    <>
      <div className="head-row"><h1>{sayMonth(m)}</h1><nav className="picks" aria-label="Other months"><Link href={`/app/month?m=${step(m, -1)}`}>Month before</Link><Link href={`/app/month?m=${step(m, 1)}`}>Month after</Link></nav></div>
      {!r.talks ? <p>No conversations were written down this month.</p> : <>
        <p className="lead">{stops === 0 ? `${r.talks} ${r.talks === 1 ? "conversation" : "conversations"}, and the page never said stop.` : <>The page said stop {stops} {stops === 1 ? "time" : "times"} in {r.talks} conversations. {gone} of those didn&apos;t go out{r.amountKeptN > 0 && <>, {dollars(r.amountKept)} in all</>}.</>}</p>
        <p className="small">We can&apos;t know how many of them were scams, so don&apos;t call this money saved.</p>
        <section><h2>What happened</h2><div className="wide" tabIndex={0} role="region" aria-label="What happened"><table><thead><tr><th scope="col">The page said</th>{OUTCOMES.map((o) => <th key={o} scope="col">{outcomes[o][0]}</th>)}<th scope="col">Open</th></tr></thead><tbody>{(["stop", "ask", "clear"] as Advice[]).map((a) => <tr key={a}><th scope="row">{advice[a].short}</th>{([...OUTCOMES, "none"] as (Outcome | "none")[]).map((o) => <td key={o}>{r.byAdvice[a][o]}</td>)}</tr>)}</tbody></table></div></section>
        {r.scripts.length > 0 && <section><h2>Which scripts came in</h2><ul className="plain bars">{r.scripts.map((s) => <li key={s.id}><span>{s.name}</span><i style={{ width: `${(100 * s.n) / r.scripts[0]!.n}%` }} /><span>{s.n}, {s.notSent} not sent</span></li>)}</ul></section>}
        <section><h2>Your counters</h2><div className="wide" tabIndex={0} role="region" aria-label="Your counters"><table><thead><tr><th scope="col">Counter</th><th scope="col">Conversations</th><th scope="col">Stops</th><th scope="col">Sent after a stop</th><th scope="col">Open</th></tr></thead><tbody>{r.places.map((p) => <tr key={p.id}><th scope="row">{p.name}</th><td>{p.talks}</td><td>{p.stops}</td><td>{p.sentAnyway}</td><td>{p.open}</td></tr>)}</tbody></table></div></section>
      </>}
      <section><h2>Who practiced</h2>{!r.people.length ? <p>Nobody this month. <Link href="/app/practice">Start with ten made-up customers</Link></p> : <ul className="plain rows">{r.people.map((p) => <li key={p.person}><b>{p.person}</b> {p.hits} of {p.total} right in {p.rounds} {p.rounds === 1 ? "round" : "rounds"}, last on {sayDay(p.last)}</li>)}</ul>}</section>
    </>
  );
}
