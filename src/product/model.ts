import { z } from "zod";
import { type PressureId, PRESSURE } from "../engine/pressure.ts";
import { type ScriptId, SCRIPTS } from "../engine/scripts.ts";
import { type Advice, CHECKED, type Checked, WHO, type Who } from "../engine/talk.ts";
import { clean, type Outcome, OUTCOMES } from "./words.ts";

export type PlaceRow = { id: string; name: string };
export type HouseRow = { id: string; zone: string; rule: string; phone: string; keep_days: number };
export type TalkRow = {
  id: string; place_id: string; no: number; day: string; by: string; ref: string; amount: number | null; story: string; who: Who | null; checked: Checked | null; pressed: string; liked: ScriptId | "none" | null;
  advice: Advice; script: ScriptId | null; seen: string; answered_at: string | null; erased_at: string | null; outcome: Outcome | null; outcome_by: string | null; outcome_note: string; outcome_at: string | null; created_at: string;
};
/** A conversation as it was when somebody took back what happened. */
export type KeptRow = Pick<TalkRow, "id" | "by" | "ref" | "amount" | "story" | "who" | "checked" | "pressed" | "advice" | "script" | "answered_at" | "outcome_note" | "created_at"> & { talk_id: string; place: string; outcome: Outcome; outcome_by: string; outcome_at: string; taken_by: string };
export type PracticeRow = { id: string; person: string; day: string; hits: number; total: number; missed: string; created_at: string };
export const zones: Record<string, string> = { "America/New_York": "Eastern", "America/Chicago": "Central", "America/Denver": "Mountain", "America/Phoenix": "Arizona", "America/Los_Angeles": "Pacific", "America/Anchorage": "Alaska", "Pacific/Honolulu": "Hawaii", "America/Puerto_Rico": "Puerto Rico" };
export const start = { zone: "America/New_York", rule: "When the page says stop, get a manager before any money moves. We may ask the sender to come back tomorrow.", phone: "", keep_days: 90 };

const person = (what: string) => z.string({ error: what }).trim().min(1, what).max(80, "Keep the name under 80 letters");
const story = z.string().trim().max(2000, "Keep the reason under 2,000 letters").transform(clean).default("");
const answers = {
  story, who: z.enum(WHO).nullable().default(null), checked: z.enum(CHECKED).nullable().default(null),
  pressed: z.array(z.enum(Object.keys(PRESSURE) as [PressureId, ...PressureId[]])).max(5).transform((a) => [...new Set(a)]).default([]),
  like: z.enum(["none", ...SCRIPTS.map((s) => s.id)] as [ScriptId | "none", ...ScriptId[]]).nullable().default(null),
};
export const Answers = z.object(answers);
export type AnswersIn = z.infer<typeof Answers>;
/** Letters, digits and hyphens: room for a receipt number and none for a name. */
const ref = z.string().trim().max(24, "Keep the receipt number under 24 letters").refine((s) => !s || (/^[A-Za-z0-9-]+$/.test(s) && /\d/.test(s)), "The receipt number is letters, digits and hyphens. No names").default("");
const amount = z.number({ error: "Give the amount in dollars" }).int().min(1, "The amount must be above zero").max(1_000_000_00, "The amount is over $1,000,000. Check it").nullable().default(null);
export const NewTalk = z.object({ ...answers, place: z.string({ error: "Pick a counter" }).min(1, "Pick a counter").max(64), by: person("Write who is at the counter"), ref, amount });
export type NewTalk = z.infer<typeof NewTalk>;
export const Finish = z.object({ outcome: z.enum(OUTCOMES, "Pick what happened"), by: person("Write who decided"), note: z.string().trim().max(1000, "Keep the note under 1,000 letters").transform(clean).default("") });
export const Place = z.object({ name: z.string({ error: "Give the counter a name" }).trim().min(1, "Give the counter a name").max(80, "Keep the name under 80 letters") });
export const House = z.object({ zone: z.string().refine((s) => s in zones, "Pick a time zone"), rule: z.string().trim().max(600, "Keep the rule under 600 letters"), phone: z.string().trim().max(40, "Keep the phone number under 40 letters"), keep_days: z.number({ error: "Give the number of days" }).int().min(1, "Keep the reasons for at least a day").max(1825, "Five years is the longest") });
export const PracticeRound = z.object({ person: person("Write your name"), picks: z.array(z.object({ id: z.number().int().min(0).max(99), pick: answers.like })).min(1).max(20) });
