import type { Metadata } from "next";
import Link from "next/link";
import { product } from "@config";
export const metadata: Metadata = { title: "Pricing", description: "From $39 a month for one counter. Every clerk included, up to a fair limit.", alternates: { canonical: "/pricing" } };
const says: Record<string, string> = { one: "One counter.", few: "Two to ten counters, one log for all of them.", many: "Up to sixty counters or branches." };
export default function Page() {
  return (
    <main className="page"><h1>By the counter, and never by the sender</h1><p>You shouldn&apos;t have to think about cost before you ask someone what the money is for.</p>
      <ul className="prices">{product.plans.map((p) => <li key={p.id}><h2>{p.name}</h2><p><strong>${p.monthly}</strong> a month</p><p>{says[p.id]} {p.limits.members} people can sign in, and there&apos;s room for {p.limits.talks!.toLocaleString("en-US")} conversations.</p></li>)}</ul>
      <p><Link className="button" href="/sign-up">Start free for {product.trialDays} days</Link></p>
      <section><h2>In every plan</h2><ul><li>All fifteen scripts, with the sheets in English and Spanish</li><li>Answers on the sender&apos;s own phone</li><li>Practice for every clerk, with dated results</li><li>The log, the month and the downloads</li></ul></section>
      <section><h2>What if we stop?</h2><p>The plan ends with the month you paid for. You can still sign in, read your log and download it.</p><p>More than sixty counters? <Link href="/contact">Write to us</Link>.</p></section>
    </main>
  );
}
