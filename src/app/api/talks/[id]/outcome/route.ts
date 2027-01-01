import { finish, getTalk, takeBack } from "@/product/desk";
import { Finish, type TalkRow } from "@/product/model";
import { outcomes } from "@/product/words";
import { api } from "@/server/api";

const said = ({ outcome, outcome_by }: TalkRow) => ({ outcome, outcome_by });
export const PUT = api(async ({ ws, params, body }) => {
  const g = await body(Finish), old = getTalk(ws, params.id!), talk = finish(ws, old.id, g); ws.record("talk.finished", `No. ${talk.no}, ${outcomes[talk.outcome!][0].toLowerCase()}`, said(old), said(talk));
  return { talk };
});
export const DELETE = api(({ ws, params }) => {
  const old = getTalk(ws, params.id!), talk = takeBack(ws, old.id, ws.userName);
  ws.record("talk.reopened", `No. ${talk.no}`, said(old)); return { talk };
});
