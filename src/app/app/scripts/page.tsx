import type { Metadata } from "next";
import { Library } from "@/client/library";
import { pageWorkspace } from "@/server/page";

export const metadata: Metadata = { title: "Scripts" };
export default async function Page() { await pageWorkspace(); return <><h1>The fifteen scripts</h1><p>How each story usually goes, what you can say, and what to ask. We wrote them from public warnings, which are linked in each one.</p><Library print /></>; }
