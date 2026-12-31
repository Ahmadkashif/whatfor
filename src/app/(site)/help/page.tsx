import type { Metadata } from "next";
import Link from "next/link";
export const metadata: Metadata = { title: "Help", alternates: { canonical: "/help" } };
const qa: [string, string][] = [
  ["The sender won't say what it's for", "Tap what you can see: are they on the phone, are they hurrying, who asked for the money? A short or missing reason shows as \"ask a little more\". What you do then is up to your house rule."],
  ["They say it's for furniture, and I don't believe it", "Ask \"Did anyone tell you what to say to us?\" It sounds odd, and it works because nobody prepares an answer for it. If they say yes, tap it."],
  ["The page is wrong", "Pick the right script in \"Is the page wrong?\", or pick \"None\". Your pick replaces what the page read, and the log keeps it."],
  ["The page says nothing found, but it feels wrong", "Trust yourself. The reader misses about half of the scams in our test. Pick the script by hand and the words to say come up."],
  ["They want to send it anyway", "Whatfor can't stop a transfer. Follow your house rule. If the money goes out, write in the note what they told you."],
  ["Someone may be in danger", "Call 911. If a caller says they're holding a relative, keep the sender with you and have a colleague phone the relative."],
  ["The money has already gone", "Try to cancel it at once with the company that sent it. Then they can report it at ReportFraud.ftc.gov, and call the AARP fraud helpline at 877-908-3360 for free help."],
  ["The code on the screen doesn't work", "It ends after a day. Press \"Let them answer on their own phone\" again and you get one that works."],
  ["Can it read Spanish?", "The sender's page and the sheet are in Spanish. The reader itself knows English only, so in Spanish the taps and the picked story decide."],
  ["Does the sender have to agree?", "The sender's page says who sees the answers. Whether you need more than that depends on your state and your own privacy notice, so ask your lawyer."],
];
export default function Page() { return <main className="page narrow"><h1>Help at the counter</h1><div className="faq">{qa.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}</div><p>Not here? <Link href="/contact">Write to us</Link></p></main>; }
