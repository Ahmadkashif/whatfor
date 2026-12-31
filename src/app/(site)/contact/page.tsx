import type { Metadata } from "next";
import { ContactForm } from "@/client/contact";
export const metadata: Metadata = { title: "Contact", alternates: { canonical: "/contact" } };
export default function Page() {
  return <main className="door"><div><h1>Write to us</h1><ContactForm /></div><div className="aside"><h2>Please leave senders out</h2><p>Don&apos;t put a customer&apos;s name, account or transfer number in this form.</p><h2>Worth telling us</h2><ul><li>A reason you hear often that the page gets wrong.</li><li>A script that isn&apos;t one of our fifteen.</li><li>A rule in your state that we should know about.</li></ul></div></main>;
}
