import { newTalk, placeInPlan } from "@/product/desk";
import { NewTalk } from "@/product/model";
import { api } from "@/server/api";
import { db } from "@/server/db";
import { assertRoom, standing } from "@/server/plans";

export const POST = api(async ({ ws, body }) => {
  const g = await body(NewTalk); assertRoom(ws.id, "talks"); placeInPlan(ws, g.place, standing(ws.id).plan);
  const talk = db().transaction(() => newTalk(ws, g))();
  // The reason itself never goes into the history, so that erasing it erases it.
  ws.record("talk.added", `No. ${talk.no}`);
  return { talk };
});
