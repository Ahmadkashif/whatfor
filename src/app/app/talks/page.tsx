import type { Metadata } from "next";
import Link from "next/link";
import { sayDay } from "@/engine/days";
import { dollars } from "@/engine/money";
import { script } from "@/engine/scripts";
import { getPlaces, getTalks, now, since, span } from "@/product/desk";
import { advice, outcomes } from "@/product/words";
import { pageWorkspace } from "@/server/page";

export const metadata: Metadata = { title: "Log" };
const spans = { "7": "Last 7 days", "30": "Last 30 days", "90": "Last 90 days", "3650": "Everything" } as const, shows = { all: "All", stop: "Said stop", open: "Still open" } as const;
export default async function Page({ searchParams }: PageProps<"/app/talks">) {
  const ws = await pageWorkspace(), q = await searchParams, places = getPlaces(ws), had = span(ws), days = (typeof q.days === "string" && q.days in spans ? q.days : "30") as keyof typeof spans, show = (typeof q.show === "string" && q.show in shows ? q.show : "all") as keyof typeof shows, place = places.find((p) => p.id === q.place)?.id;
  const from = since(ws, +days), to = now(ws), rows = getTalks(ws, { from, to, place, show }), many = Math.min(5000, Math.max(50, Number(q.n) || 50)), at = (g: { days?: string; show?: string; place?: string }) => { const u = new URLSearchParams({ days, show, ...(place ? { place } : {}), ...g }); if (!u.get("place")) u.delete("place"); return `/app/talks?${u}`; };
  return (
    <>
      <h1>Log</h1>
      {!had.n ? <p>Nothing here yet. <Link href="/app">Write down the first conversation</Link></p> : <>
        <nav className="picks" aria-label="Which days">{Object.entries(spans).map(([d, t]) => <Link key={d} href={at({ days: d })} aria-current={d === days ? "page" : undefined}>{t}</Link>)}</nav>
        <nav className="picks" aria-label="Which conversations">{Object.entries(shows).map(([s, t]) => <Link key={s} href={at({ show: s })} aria-current={s === show ? "page" : undefined}>{t}</Link>)}</nav>
        {places.length > 1 && <nav className="picks" aria-label="Which counter">{[{ id: "", name: "Every counter" }, ...places].map((p) => <Link key={p.id} href={at({ place: p.id })} aria-current={p.id === (place ?? "") ? "page" : undefined}>{p.name}</Link>)}</nav>}
        <p className="row"><span>{rows.length.toLocaleString("en-US")} {rows.length === 1 ? "conversation" : "conversations"}</span><a className="button quiet" download href={`/api/log?from=${from}&to=${to}${place ? `&place=${place}` : ""}`}>Download these days (CSV)</a></p>
        {!rows.length && <p>None on these days. Your log runs from {sayDay(had.first!)} to {sayDay(had.last!)}.</p>}
        <ul className="plain log-list">{rows.slice(0, many).map((t) => <li key={t.id} data-advice={t.advice}>
          <Link href={`/app/talks/${t.id}`}>No. {t.no}, {t.script && t.advice !== "clear" ? script(t.script).name : advice[t.advice].short.toLowerCase()}</Link>
          <span>{t.place}, {sayDay(t.day)}, {t.by}{t.amount !== null && `, ${dollars(t.amount)}`}</span>
          <span>{t.outcome ? outcomes[t.outcome][0] : "Not finished"}</span>
          <q>{t.erased_at ? "The reason was erased." : t.story || "No reason written."}</q></li>)}</ul>
        {rows.length > many && <p><Link className="button quiet" href={`${at({})}&n=${many * 2}`} scroll={false}>Show more</Link></p>}
      </>}
    </>
  );
}
