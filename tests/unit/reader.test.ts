import { expect, test } from "vitest";
import { pressure } from "@/engine/pressure";
import { read } from "@/engine/read";
import { SCRIPTS } from "@/engine/scripts";
import { NO_ANSWERS, questions, talk } from "@/engine/talk";

// Every line here was made up for this test. None comes from a real person or a complaint.
const told: [string, string][] = [
  ["family", "My grandson is in jail in Ohio and his lawyer needs bail money today"],
  ["family", "My nephew had a car accident and the attorney says to send the money now"],
  ["romance", "It's for my fiance, he's deployed overseas and needs a plane ticket to come see me"],
  ["romance", "I met her on a dating app, she needs help with the hospital"],
  ["bank", "My bank's fraud department called and said to move my savings to a safe account"],
  ["bank", "The man from Chase said send it to myself to stop the charge"],
  ["government", "Social Security called, they said there is a warrant for my arrest"],
  ["job", "I got hired online and I have to pay the vendor for my equipment from the check they sent"],
  ["check", "I deposited the check he mailed me and now I have to send the rest back"],
  ["prize", "I won the lottery and I have to pay the tax before they release the prize"],
  ["invest", "I need to pay the tax so I can withdraw my profits from the trading platform"],
  ["rent", "Deposit to hold the apartment, the owner is overseas and will mail the keys"],
  ["seller", "I'm buying a puppy from a website and they need money to ship him"],
  ["seller", "Concert tickets from a guy on Facebook"],
  ["tech", "Microsoft refunded me too much and I have to send the difference back"],
  ["loan", "I got approved for a loan and have to pay the insurance fee before I get it"],
  ["threat", "They have my daughter and said they will kill her if I don't pay the ransom"],
  ["utility", "The electric company is going to shut off my power in an hour"],
  ["invoice", "The title company emailed new wire instructions for our closing"],
];
test.each(told)("reads the %s script: %s", (id, line) => { const r = read(line); expect(r.best?.id).toBe(id); expect(r.level).toBe("match"); });

const ordinary = [
  "Money for my mother, for her medicine this month", "Sending my wife money for groceries and the kids' school", "Rent for my apartment", "It's my sister's birthday, a gift",
  "School fees for my son at the university", "Paying back my brother what I owe him", "Family support, I send it every two weeks", "For the funeral of my uncle back home",
  "My parents are building a house and I help with the roof", "Wedding gift for my cousin", "Paying the plumber who fixed my sink last week", "My daughter is traveling and needs spending money",
  "Repairs on my dad's truck", "I send this to my husband every month for the house", "Church donation for my home parish", "Paying my share of the electric bill to my roommate",
  "My mother is having surgery at the hospital next week", "Para la comida de mis hijos", "For my friend's birthday dinner", "Loan payment to my credit union",
];
test.each(ordinary)("stays quiet on an ordinary reason: %s", (line) => { expect(read(line).level).not.toBe("match"); expect(pressure(line)).toEqual([]); });

// A relative who already paid is being paid back. The sample log's wrong alarm was one of these.
const repaid = ["Paying back my brother for the plane tickets he bought us.", "I'm paying my sister back for the concert tickets she got us.", "Reimbursing my dad for the tires he bought for my truck", "Paying back my mom, she bought the kids' shoes", "To repay my cousin for the game tickets he got us"];
test.each(repaid)("finds nothing when a relative is paid back: %s", (line) => { expect(read(line).level).toBe("none"); expect(talk(line, { who: "close", checked: null, pressed: [] }).advice).toBe("clear"); });
test.each(["Paying back my brother and buying concert tickets from a guy on Facebook", "My brother said to buy tickets from a guy on Facebook", "I have to pay back a guy who bought my laptop"])("paying back hides no seller: %s", (line) => expect(read(line)).toMatchObject({ level: "match", best: { id: "seller" } }));
test.each(["My new job told me to buy a laptop from their seller.", "The company that hired me wants me to order a computer from their supplier first.", "The manager at my new job asked me to pay the seller for my work computer.", "They hired me and I have to buy a laptop from someone they work with before I start."])("equipment for a new job is the job script: %s", (line) => { expect(read(line).best?.id).toBe("job"); expect(talk(line, { who: "office", checked: "no", pressed: [] }).advice).toBe("stop"); });
test.each(["I'm buying a laptop from a guy on Craigslist.", "I bought a laptop from a person online and it was never delivered, I need it for my job."])("a laptop from a stranger is still a seller: %s", (line) => expect(read(line).best?.id).toBe("seller"));

test("quotes the sender's own words at the right place", () => {
  const story = "Hello. My grandson\u2019s in jail and he says don\u2019t tell mom", r = read(story);
  for (const t of r.best!.tells) expect(story.slice(t.at, t.at + t.words.length).replace(/\u2019/g, "'")).toBe(t.words);
  expect(pressure(story).map((p) => p.id)).toEqual(["secret"]);
});
test("hears pressure", () => {
  expect(pressure("He told me to say it's for furniture if you ask").map((p) => p.id)).toContain("words");
  expect(pressure("He's still on the phone with me").map((p) => p.id)).toContain("phone");
  expect(pressure("They want me to buy gift cards and read the numbers").map((p) => p.id)).toContain("codes");
  expect(pressure("It has to be there in an hour").map((p) => p.id)).toContain("hurry");
});
test("a cover story is caught by the answers, not by the reason", () => {
  const cover = "It's for furniture I'm buying from my neighbor";
  expect(talk(cover, { who: "close", checked: "yes", pressed: ["words"] }).advice).toBe("stop");
  expect(talk(cover, { who: "office", checked: "no", pressed: [] }).advice).toBe("stop");
});
test("a matched story that was checked with the person asks, it does not stop", () => {
  const line = told[0][1];
  expect(talk(line, NO_ANSWERS).advice).toBe("stop");
  expect(talk(line, { who: "remote", checked: "yes", pressed: [] }).advice).toBe("ask");
});
test("an ordinary reason with ordinary answers is clear, and a silent one is not", () => {
  expect(talk("Money for my mother, for her medicine this month", { who: "own", checked: null, pressed: [] }).advice).toBe("clear");
  expect(talk("Family", { who: null, checked: null, pressed: [] }).advice).toBe("ask");
});
test("every script is complete and has a source", () => {
  expect(new Set(SCRIPTS.map((s) => s.id)).size).toBe(15);
  for (const s of SCRIPTS) { expect(s.steps.length).toBe(4); expect(s.ask.length).toBe(3); expect(s.source.url).toMatch(/^https:\/\/(consumer\.ftc|www\.fbi)\.gov\//); }
});
test("asks no more than four questions and always the one about being coached", () => {
  for (const [, line] of told) { const q = questions(talk(line, NO_ANSWERS)); expect(q.length).toBe(4); expect(q.at(-1)).toMatch(/what to say/); }
});
test("a long pasted text is read quickly", () => { const t0 = performance.now(); read("my grandson said to send money for the car and the lawyer ".repeat(180)); expect(performance.now() - t0).toBeLessThan(1500); });
