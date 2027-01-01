import type { Metadata } from "next";
export const metadata: Metadata = { title: "Privacy", alternates: { canonical: "/privacy" } };
// DRAFT: needs a lawyer's review before launch. The owner must add the company's name and address.
export default function Page() {
  return (
    <main className="page narrow"><h1>Privacy</h1>
      <section><h2>If a clerk gave you a page on your phone</h2><p>The company named at the top sees your answers. They are the reason, who asked, and the boxes you tapped. The page asks for no name, uses no cookies, and stops working after a day. Long numbers and email addresses are taken out before your answers leave your phone.</p></section>
      <section><h2>What a company writes down</h2><p>The reason for a transfer, the answers, a receipt number and an amount if the clerk adds them, what happened, and which clerk decided. There is no field for the sender&apos;s name, age, country or account.</p><p>The reason, the marked words and the notes are erased after the number of days the company sets, 90 if it sets nothing. This happens within the hour, also when nobody uses Whatfor, and an overdue reason is never shown. Backups still hold erased reasons until those backups are replaced. What the page said and what happened stay in the log. When somebody takes back what happened, the earlier words stay with the conversation and are erased on the same day.</p></section>
      <section><h2>If you have an account</h2><p>We keep your name, your email address, a scrambled form of your password, and a history of changes with names and times. We also keep what you write on the contact page, so we can answer.</p></section>
      <section><h2>Who sees it</h2><p>The people in your workspace, and nobody else. If you pay, Stripe handles your card and we never see its number. Emails go through our mail provider. The reasons are read by our own code, on your screen and on our server, and go to no AI company. We don&apos;t sell data, show ads or use tracking cookies. If a court orders us to hand data over, we will tell you unless the law forbids it.</p></section>
      <section><h2>Cookies</h2><p>One, to keep you signed in. The counter screen also remembers which counter it stands at, on that computer only.</p></section>
      <section><h2>Getting it out and deleting it</h2><p>An owner can download everything and can delete the workspace. Deleting removes it at once from the live system, and from backups as they are replaced. Sample workspaces are deleted after 24 hours.</p></section>
    </main>
  );
}
