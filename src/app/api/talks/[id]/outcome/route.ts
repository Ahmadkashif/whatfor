import { finish, getTalk } from "@/product/desk";
import { Finish, type TalkRow } from "@/product/model";
import { outcomes } from "@/product/words";
import { api } from "@/server/api";

export const PUT = api(async ({ ws, params, body }) => {
  const talk = finish(ws, params.id!, await body(Finish)); ws.record("talk.finished", `No. ${talk.no}, ${outcomes[talk.outcome!][0].toLowerCase()}`);
  return { talk };
});
export const DELETE = api(({ ws, params }) => {
  const old = getTalk(ws, params.id!), talk = ws.data.update<TalkRow>("talk", old.id, { outcome: null, outcome_by: null, outcome_note: "", outcome_at: null });
  ws.record("talk.reopened", `No. ${talk.no}`, { outcome: old.outcome, outcome_by: old.outcome_by }); return { talk };
});
