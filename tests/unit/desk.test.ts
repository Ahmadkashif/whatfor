import { expect, test } from "vitest";
import { pieces } from "@/client/slip";
import { cents, dollars } from "@/engine/money";
import { PRESSURE } from "@/engine/pressure";
import { read } from "@/engine/read";
import { SCRIPTS } from "@/engine/scripts";
import { questions, spanish, talk } from "@/engine/talk";
import { CUSTOMERS, RANGE, round } from "@/product/practice";
import { clean, es, sender } from "@/product/words";

const bail = "My grandson is in jail after a car accident and his lawyer needs the bail today.", none = { who: null, checked: null, pressed: [] };

test("a person's pick beats the reader, both ways", () => {
  expect(talk(bail, { ...none, who: "own", like: "none" })).toMatchObject({ advice: "clear", script: null, tells: [] });
  const t = talk("Some furniture for the house", { ...none, who: "close", like: "check" }); expect([t.advice, t.script!.id]).toEqual(["stop", "check"]); expect(t.why.join()).toContain("by hand"); expect(questions(t)[0]).toBe(SCRIPTS.find((s) => s.id === "check")!.ask[0]);
  expect(talk(bail, { ...none, like: "family" }).tells.length).toBeGreaterThan(0);
  expect(talk(bail, { ...none, who: "close", like: "none", pressed: ["secret"] }).advice).toBe("stop"); // pressure still counts
});
test("Spanish is not read, says so, and still works by taps and by hand", () => {
  const s = "Mi nieto está en la cárcel y necesita dinero para el abogado"; expect(spanish(s)).toBe(true); const t = talk(s, none); expect([t.read, t.script, t.advice]).toEqual([false, null, "ask"]); expect(t.missing[0]).toContain("Spanish");
  expect(talk(s, { ...none, like: "family" }).advice).toBe("stop"); expect(talk(s, { ...none, pressed: ["words"] }).advice).toBe("stop");
  for (const x of [bail, "Me and my son need money for the car", "Rent for Los Angeles", "It's for my cousin Maria in El Paso", ""]) expect([x, spanish(x)]).toEqual([x, false]);
});
test("the marks sit on the words, join when they overlap, and never lose a letter", () => {
  const got = pieces(bail, read(bail).best!.tells); expect(got.map(([s]) => s).join("")).toBe(bail); expect(got.some(([, on]) => on)).toBe(true);
  expect(pieces("abcdef", [{ at: 1, words: "bcd" }, { at: 2, words: "cde" }])).toEqual([["a", false], ["bcde", true], ["f", false]]);
  expect(pieces("abc", [{ at: 9, words: "zz" }])).toEqual([["abc", false]]); expect(pieces("", [])).toEqual([]);
});
test("numbers go, amounts and dates stay", () => {
  for (const s of ["$1,200.50 by June 3, 2026", "300 dollars for 2 months", "Unit 12, 4th floor"]) expect(clean(s)).toBe(s);
  expect(clean("4400-1234-5678-9010")).toBe("[number removed]"); expect(clean(clean("a@b.example 5550100199"))).toBe("[email removed] [number removed]");
});
test("money reads as people write it", () => { expect(["1,200", "$1200.50", "12,00", "abc", "", "-5", "0.5"].map(cents)).toEqual([120000, 120050, null, null, null, null, 50]); expect([dollars(120000), dollars(5), dollars(120050)]).toEqual(["$1,200", "$0.05", "$1,200.50"]); });
test("every script and pressure has both languages", () => {
  expect(Object.keys(es).sort()).toEqual(SCRIPTS.map((s) => s.id).sort()); for (const l of ["en", "es"] as const) expect(Object.keys(sender[l].pressed).sort()).toEqual(Object.keys(PRESSURE).sort()); expect(Object.keys(sender.en).sort()).toEqual(Object.keys(sender.es).sort());
});
test("a round of practice is ten different customers, with some of each kind", () => {
  for (let k = 0; k < 300; k++) { const r = round(k * 7919); expect(new Set(r).size).toBe(RANGE); expect(r.some((c) => CUSTOMERS[c]!.is === "none")).toBe(true); expect(r.some((c) => CUSTOMERS[c]!.is !== "none")).toBe(true); }
});
