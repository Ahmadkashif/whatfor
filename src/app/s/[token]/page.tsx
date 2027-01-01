import { quiet } from "@/client/quiet";
import { SenderPage } from "@/client/sender";
import { forget, getHouse } from "@/product/desk";
import type { TalkRow } from "@/product/model";
import { pageShare } from "@/server/page";
import { scoped } from "@/server/scoped";

export const metadata = quiet("A few questions");
export default async function Page({ params }: PageProps<"/s/[token]">) {
  forget(); const { token } = await params, { row: t, workspaceId, workspaceName } = await pageShare<TalkRow>("talk", token);
  // What the clerk typed, what the sender answered and what we found all stay with the clerk. Anyone may be holding this phone.
  return <SenderPage token={token} company={workspaceName} phone={getHouse({ id: workspaceId, data: scoped(workspaceId) }).phone} answered={!!t.answered_at} done={!!t.erased_at || (!!t.outcome && t.outcome !== "paused")} />;
}
