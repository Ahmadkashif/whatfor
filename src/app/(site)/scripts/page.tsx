import type { Metadata } from "next";
import { Library } from "@/client/library";
export const metadata: Metadata = { title: "Fifteen scam scripts, and what to say", description: "How fifteen common scams usually go, one sentence to say at the counter, and the questions to ask. Free to read.", alternates: { canonical: "/scripts" } };
export default function Page() { return <main className="page"><h1>Fifteen stories that end at a counter</h1><p>Each one goes much the same way every time. We wrote these from public warnings, and they&apos;re free to read, print and pin up in the back office.</p><Library /></main>; }
