import { near, said, split } from "./cues.ts";
import type { Tell } from "./read.ts";

export type PressureId = "words" | "secret" | "phone" | "hurry" | "codes";
export const PRESSURE: Record<PressureId, { name: string; why: string; stop: boolean }> = {
  words: { name: "Told what to say here", why: "A real relative, bank or office never tells you to hide the reason from the clerk.", stop: true },
  secret: { name: "Told to keep it quiet", why: "Secrecy keeps you from the one person who would spot it.", stop: true },
  phone: { name: "Kept on the phone", why: "Callers stay on the line so there is no time to think or ask.", stop: true },
  hurry: { name: "Told to hurry", why: "A real bill can wait an hour.", stop: false },
  codes: { name: "Asked for gift cards, crypto or a code", why: "No office, bank or company is paid this way.", stop: true },
};
const cues: Record<PressureId, ReturnType<typeof near>[]> = {
  words: [near(1, "", 12, "told_me|said|says|wants_me|asked_me|supposed", "say|tell", "for_furniture|for_repairs|for_a_car|it's_for|its_for|it_is_for|if_you_ask|if_anyone_asks|the_bank|the_teller|the_clerk|you_people"), said(1, "", "lie to", "don't|not tell the bank|teller|clerk", "if you|anyone|they ask|asks")],
  secret: [said(1, "", "don't|not|never tell anyone|anybody|my|family|mom|dad|your|the"), near(1, "", 7, "keep|kept|keeping", "secret|quiet|between_us|private|to_myself"), said(1, "", "gag order", "can't|cannot|not allowed|supposed to tell")],
  phone: [near(1, "", 8, "stay|stayed|keep|kept|remain|don't_hang|not_hang|still|waiting", "phone|line|up"), said(1, "", "on the phone|line now|right|with")],
  hurry: [said(1, "", "right away|now", "immediately", "within|in the|an|one|two hour|hours", "urgent*", "before it's too late", "as soon as possible", "has|have|needs to be today"), near(1, "", 5, "by|before", "today|noon|tonight|midnight|five_o'clock")],
  codes: [near(1, "", 12, "gift_card|gift_cards|bitcoin_machine|bitcoin_atm|crypto_machine|apple_cards|google_play", "pay|send|buy|bought|read|numbers|asked|told|wants|need*"), near(1, "", 8, "read|give|gave|send", "code|codes", "they|he|she|them|him|her|bank")],
};
export function pressure(story: string): (Tell & { id: PressureId })[] {
  const t = split(story);
  return (Object.keys(cues) as PressureId[]).flatMap((id) => {
    for (const c of cues[id]) { const f = c.find(t); if (f) return [{ id, tell: PRESSURE[id].name, words: t.raw.slice(f.at, f.end), at: f.at, weight: 1 }]; }
    return [];
  });
}
