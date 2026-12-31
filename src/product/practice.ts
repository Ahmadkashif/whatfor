import type { ScriptId } from "../engine/scripts.ts";

/** Made-up lines to practice on, written by us. "none" is an ordinary reason. */
export const CUSTOMERS: { says: string; is: ScriptId | "none"; because: string }[] = [
  { says: "It's bail. My grandson got in a wreck and his lawyer needs it by three.", is: "family", because: "A sudden crash, a lawyer who says how to pay, and a deadline." },
  { says: "I'm paying my sister back for the concert tickets she got us.", is: "none", because: "A small debt to someone they see. Nobody is pushing." },
  { says: "The bank's fraud team called. I have to move my savings to a safe account today.", is: "bank", because: "A real bank never asks anyone to move money to protect it." },
  { says: "The buyer sent a check for too much, so I'm sending the rest to the movers.", is: "check", because: "The check can bounce days later, and the seller owes all of it." },
  { says: "Rent for June. I pay my landlord like this every month.", is: "none", because: "The same landlord every month. A first payment to a stranger would be different." },
  { says: "It's the deposit on an apartment. The owner is overseas, so he'll mail me the keys.", is: "rent", because: "The owner can't show the place, and the money goes first." },
  { says: "Our supplier emailed that their bank details changed, so this goes to the new account.", is: "invoice", because: "New bank details by email are worth one phone call, every time." },
  { says: "My cousin's tuition. The school's bill is right here.", is: "none", because: "There's a bill, and it's for family. Ask nothing more than usual." },
  { says: "It's a fee for my loan. They approved me, but the insurance has to be paid before they send it.", is: "loan", because: "A real lender takes its fees out of the loan. It doesn't ask for them first." },
  { says: "The power company says they'll shut us off in an hour if I don't send this.", is: "utility", because: "The number to call is the one printed on the bill." },
  { says: "An officer called. There's a warrant for me unless I pay the back taxes today.", is: "government", because: "No tax office takes payment by transfer over the phone, or threatens an arrest today." },
  { says: "I'm sending my mother her usual two hundred for groceries.", is: "none", because: "The same amount, to the same person, for years." },
  { says: "They want a tax payment before I can withdraw my crypto profits.", is: "invest", because: "Money that can't come out until more goes in was never there." },
  { says: "A man fixed my computer and refunded me too much by accident, so I'm returning it.", is: "tech", because: "The refund never happened. He moved the numbers on the screen." },
  { says: "It's my new job. I got their check, and now I pay the equipment vendor.", is: "job", because: "An employer that sends a check first and has you pay someone is not hiring." },
  { says: "We're splitting a birthday present for Dad, and my brother is buying it.", is: "none", because: "An everyday reason with nothing behind it." },
];
export const RANGE = 10;
export const round = (seed: number) => { let s = (seed % 2147483646) + 1; const a = CUSTOMERS.map((_, k) => k); for (let k = a.length - 1; k > 0; k--) { s = (s * 16807) % 2147483647; const j = s % (k + 1); [a[k], a[j]] = [a[j]!, a[k]!]; } return a.slice(0, RANGE); };
