import type { Metadata } from "next";
export const metadata: Metadata = { title: "Terms", alternates: { canonical: "/terms" } };
// DRAFT: needs a lawyer's review before launch, above all state money transmitter rules, laws on delaying a transaction, and the duty to report. The owner must add the company's name, address and governing law.
export default function Page() {
  return (
    <main className="page narrow"><h1>Terms</h1>
      <section><h2>What Whatfor is</h2><p>A reading aid and a record. It compares a reason with fifteen known scams, suggests words and questions, and keeps what your people decided. It sends no money and stops none.</p></section>
      <section><h2>What it can miss</h2><p>Many scams. &ldquo;Nothing found&rdquo; doesn&apos;t mean that a transfer is safe, and &ldquo;stop&rdquo; doesn&apos;t mean that it&apos;s a scam. Our own test is on the page &ldquo;How well it reads&rdquo;.</p></section>
      <section><h2>What stays with you</h2><p>The decision to send, delay or refuse, and whether your state allows it. So do your duties to report, to keep records and to train your people. Whatfor files no report for you.</p></section>
      <section><h2>What you may not do with it</h2><p>Use it to build a file on a sender, to treat people differently for their age, language or origin, or to refuse someone only because the page said stop. Don&apos;t write in names or account numbers.</p></section>
      <section><h2>Your account and your data</h2><p>Use your own name and keep your password safe. The data is yours, and we use it only to run the service for you. Download what you must keep before you delete a workspace.</p></section>
      <section><h2>Paying and stopping</h2><p>Plans run by the month. Stop whenever you like, and the plan ends with the month you paid for. You can still read and download your data after that.</p></section>
    </main>
  );
}
