import { changeTalk, getTalk } from "@/product/desk";
import { NewTalk, type TalkRow } from "@/product/model";
import { api } from "@/server/api";

const bare = ({ advice, script, amount, ref, by }: TalkRow) => ({ advice, script, amount, ref, by });
export const PATCH = api(async ({ ws, params, body }) => {
  const old = getTalk(ws, params.id!), talk = changeTalk(ws, old.id, await body(NewTalk));
  ws.record("talk.changed", `No. ${talk.no}`, bare(old), bare(talk));
  return { talk };
});
export const DELETE = api(({ ws, params }) => { const old = ws.data.remove<TalkRow>("talk", params.id!, "That conversation"); ws.record("talk.deleted", `No. ${old.no}`, bare(old)); }, { owner: true });
