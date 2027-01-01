import type { Metadata } from "next";
import { sayTime } from "@/engine/days";
import { getHouse } from "@/product/desk";
import { history } from "@/server/audit";
import { pageWorkspace } from "@/server/page";

export const metadata: Metadata = { title: "History" };
const words: Record<string, string> = { "talk.added": "wrote down a conversation", "talk.changed": "changed a conversation", "talk.finished": "finished a conversation", "talk.reopened": "opened a conversation again", "talk.deleted": "deleted a conversation", "talk.answered": "answered on their phone", "place.added": "added a counter", "place.changed": "renamed a counter", "place.deleted": "deleted a counter", "house.saved": "saved the house rules", "practice.done": "practiced", "link.made": "made a phone page for a", "link.renewed": "replaced the phone page for a", "link.stopped": "switched off the phone page for a", "member.invited": "invited", "member.joined": "joined", "member.left": "removed", "member.role": "changed the role of", "workspace.created": "created the workspace", "workspace.renamed": "renamed the workspace", "workspace.exported": "exported everything" };

export default async function Page() {
  const ws = await pageWorkspace(), rows = history(ws.id, { count: 200 }), { zone } = getHouse(ws);
  return (
    <>
      <h1>History</h1>
      <p>The last 200 changes in this workspace. The full record is in the export.</p>
      {!rows.length && <p>Nothing has changed yet.</p>}
      <ul className="log plain">{rows.map((h) => <li key={h.id}><time dateTime={h.at}>{sayTime(h.at, zone)}</time> {h.user_name} {words[h.action] ?? h.action.replace(".", " ")}{h.subject && `: ${h.subject}`}</li>)}</ul>
    </>
  );
}
