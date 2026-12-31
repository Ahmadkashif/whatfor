import { answered, forget } from "@/product/desk";
import { Answers, type TalkRow } from "@/product/model";
import { visitor } from "@/server/api";

/** The sender's own answers, from their own phone. The clerk still decides. */
const post = visitor<TalkRow>("talk", async ({ visit, body }) => {
  visit.update(answered(visit.row, await body(Answers)));
  visit.record("Sender", "talk.answered", `No. ${visit.row.no}`);
  return { ok: true };
});
// The row is read when the visitor comes in, so what is overdue has to go before that.
export const POST: typeof post = (req, ctx) => { forget(); return post(req, ctx); };
