import type { Metadata } from "next";
import Link from "next/link";
import { Do } from "@/client/account-forms";
import { Hero } from "@/client/hero";

export const metadata: Metadata = { alternates: { canonical: "/" } };
const dots = Array.from({ length: 118 }, (_, k) => k);
const Dots = ({ n, name }: { n: number; name: string }) => <div className="dots"><p><b>{n}</b> {name}</p><svg viewBox="0 0 590 100" role="img" aria-label={`${n} of 118`}>{dots.map((k) => <circle key={k} cx={10 + Math.floor(k / 4) * 19.6} cy={12 + (k % 4) * 25} r={k < n ? 8.5 : 3} />)}</svg></div>;

export default function Page() {
  return (
    <main>
      <Hero><div className="pitch"><h1>Check the reason before the money goes</h1><p>For transfer counters, credit unions and small banks. Whatfor marks the words that follow a known scam and tells your clerk what to say.</p><div className="row"><Do path="/api/sample" then="/app">Open a sample counter</Do><Link className="button quiet" href="/sign-up">Start free</Link></div></div></Hero>

      <section className="call">
        <h2>By the time they reach you, someone has been talking to them for an hour</h2>
        <ol><li><b>The call.</b> &ldquo;Grandma, it&apos;s me. I had an accident.&rdquo;</li><li><b>The helper.</b> A second voice says he&apos;s the lawyer, and names a price.</li><li><b>The secret.</b> &ldquo;Don&apos;t tell Mom. If the clerk asks, say it&apos;s for furniture.&rdquo;</li><li className="you"><b>Your counter.</b> The ID is real. The sender is who they say they are. The reason is the only thing left to check.</li></ol>
      </section>

      <section className="signs">
        <div><h2>Four things mean stop, whatever the reason</h2><p>People are coached to give you a plain answer. So the clerk also taps what they see and hear, and any one of these is enough to stop and talk.</p></div>
        <ul className="plain"><li>They were told what to say here</li><li>They were told to keep it quiet</li><li>Someone is on the phone with them right now</li><li>Someone wants gift cards, crypto or a code</li></ul>
      </section>

      <section className="own">
        <div className="phone" role="img" aria-label="An example of the page on a sender's phone, in Spanish"><span>Harbor Mall Transfers</span><b>¿Quién se lo pidió?</b><i>Un familiar o amigo, en persona</i><i className="on">Alguien que conozco, por teléfono</i><i>Alguien que nunca he visto</i><b>¿Está pasando algo de esto?</b><i className="on">Me pidieron que no se lo cuente a nadie</i></div>
        <div><h2>Some things are easier to tap than to say</h2><p>Show a code, and the sender answers on their own phone in English or Spanish. The answers come up on your screen.</p><p>Their phone names no scam and never shows what we found, because the person who wants the money may be reading along. You tell them yourself.</p><p>The page reads written reasons in English only. In Spanish the taps do the work, and the sender can pick what the money is about from a short list.</p></div>
      </section>

      <section className="tested">
        <h2>It misses some, and we counted how many</h2>
        <div className="tested-two"><div><Dots n={63} name="found by Whatfor" /><Dots n={44} name="found by a plain list of warning words" /></div><div><p>We took 200 fraud complaints that people had sent to a government office and that we had never read. 118 followed one of our fifteen scripts. Whatfor named the right one for 63 of them.</p><p>It also raised a false alarm on 7 of the other 82. The word list did that on 15.</p><p>So &ldquo;nothing found&rdquo; is never proof, and the page says that too. <Link href="/method">Read the whole test</Link></p></div></div>
      </section>

      <section className="never">
        <h2>It reads the story and never the person</h2>
        <div><p>Whatfor doesn&apos;t ask for a name, an age, a country or an account. It has no score for the sender, and it can&apos;t block a transfer. When it says stop, your own house rule is on the screen, and your clerk writes down what happened and who decided.</p><p>At the end of the month you can show which scripts came in, what your people did, and who practiced.</p><div className="row"><Do path="/api/sample" then="/app">Open a sample counter</Do><Link href="/pricing">$39 a month for one counter</Link></div></div>
      </section>
    </main>
  );
}
