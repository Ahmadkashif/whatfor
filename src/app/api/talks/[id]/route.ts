import { changeTalk, getTalk } from "@/product/desk";
import { askOwner } from "@/product/finished";
import { NewTalk, type TalkRow } from "@/product/model";
import { api } from "@/server/api";
import { Oops } from "@/server/errors";

const bare = ({ advice, script, amount, ref, by }: TalkRow) => ({ advice, script, amount, ref, by });
export const PATCH = api(async ({ ws, params, body }) => {
  const old = getTalk(ws, params.id!), talk = changeTalk(ws, old.id, await body(NewTalk));
  ws.record("talk.changed", `No. ${talk.no}`, bare(old), bare(talk));
  return { talk };
});
/** Only an owner, finished or not. What was taken back earlier goes with it. */
export const DELETE = api(({ ws, params }) => {
  const old = getTalk(ws, params.id!); if (ws.role !== "owner") throw new Oops(403, askOwner(ws, "delete a conversation"), "owner_only");
  ws.data.remove("talk", old.id); ws.record("talk.deleted", `No. ${old.no}`, { ...bare(old), outcome: old.outcome, outcome_by: old.outcome_by });
});
