import type { Metadata } from "next";
import { Do } from "@/client/account-forms";
export const metadata: Metadata = { title: "How it works", description: "From the first question at the counter to the record of what happened.", alternates: { canonical: "/how-it-works" } };
export default function Page() {
  return (
    <main className="page"><h1>From one question to a record of it</h1><p>Ask what the money is for, type the answer, and follow the page from there.</p>
      <ol className="way">
        <li><h2>Ask, and type what they say</h2><p>Use their words. The page marks the ones that belong to a known scam while you type. Then tap who asked for the money, and whether anyone is hurrying them, keeping them on the phone or telling them what to say.</p></li>
        <li><h2>Or hand it over</h2><p>Show a code. The sender answers on their own phone, in English or Spanish, and the answers come up on your screen. Their phone never shows what the page found, in case someone is reading along. The code works for a day and for that one conversation.</p></li>
        <li><h2>Say the next line</h2><p>The page gives you a sentence to say out loud, a few questions, and one thing the sender can check first. If it got the story wrong, pick the right script, or mark it as an ordinary reason. Your pick always wins.</p></li>
        <li><h2>Give them the sheet</h2><p>One page in English or Spanish: how this story usually goes, what to do first, and two free help lines. It has no name, no amount and none of their own words on it.</p></li>
        <li><h2>Write what happened</h2><p>Sent, paused, not sent, or we said no, with the name of the person who decided. If money goes out after a stop, the page asks what changed.</p></li>
        <li><h2>Look back once a month</h2><p>See which scripts came in, at which counter, and what your people did. Download it for your compliance file. The reasons themselves are erased after the days you choose.</p></li>
      </ol>
      <section><h2>Before the first customer</h2><p>Your clerks can practice on ten made-up customers. Some are scams and some are ordinary, because stopping everyone helps nobody. Results are kept with a date, so you can show who practiced.</p><Do path="/api/sample" then="/app">Open a sample counter</Do></section>
    </main>
  );
}
