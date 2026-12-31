import type { Metadata } from "next";
import { SenderPage } from "@/client/sender";
import { forget, getHouse, pressedOf } from "@/product/desk";
import type { TalkRow } from "@/product/model";
import { pageShare } from "@/server/page";
import { scoped } from "@/server/scoped";

export const metadata: Metadata = { title: "Before you send money", robots: "noindex" };
export default async function Page({ params }: PageProps<"/s/[token]">) {
  forget(); const { token } = await params, { row: t, workspaceId, workspaceName } = await pageShare<TalkRow>("talk", token), mine = !!t.answered_at;
  // What the clerk typed stays with the clerk. The sender sees only their own answers.
  return <SenderPage token={token} company={workspaceName} phone={getHouse({ id: workspaceId, data: scoped(workspaceId) }).phone} given={{ story: mine ? t.story : "", who: mine ? t.who : null, checked: mine ? t.checked : null, pressed: mine ? pressedOf(t) : [], like: mine ? t.liked : null, answered: mine, done: !!t.erased_at || (!!t.outcome && t.outcome !== "paused") }} />;
}
