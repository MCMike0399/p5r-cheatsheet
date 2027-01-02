import { expect, test } from "bun:test";
import { crossFileErrors, rosterFileErrors } from "./checks";
import { loadData } from "./loader";
import type { Confidant, Outing, OutingChoice } from "./types";

const confidant = (name: string, values: string[], wo?: (number | null)[]): Confidant => ({
   id: "1",
   name,
   ranks: [{ rank: "Rank 1", responses: [{ response: "Response 1", values, wo }] }],
});

const choice = (extra: Partial<OutingChoice> = {}): OutingChoice => ({ text: "Sure.", w: 2, wo: 1, ...extra });

const outing = (extra: Partial<Outing> = {}): Outing => ({
   id: "lovers-diner",
   confidant: "Ann Takamaki",
   arcana: "Lovers",
   kind: "outing",
   title: "Diner",
   prompts: [{ choices: [choice()] }],
   ...extra,
});

const guide = (outings: Outing[], annValues = ["Hello. +2(ROMANCE)", "Bye. +0"], annWo: (number | null)[] = [1, 0]) =>
   crossFileErrors({
      confidants: [confidant("Ann Takamaki", annValues, annWo), confidant("Ryuji Sakamoto", ["Ok. +1"], [0])],
      outings,
      negotiations: [],
   });

test("a tagged point value and a known guest are accepted", () => {
   const guest = choice({ also: { "Ryuji Sakamoto": 1 }, alsoWo: { "Ryuji Sakamoto": 0 } });
   expect(guide([outing({ prompts: [{ choices: [guest] }] })])).toEqual([]);
});

test("a misaligned without-column fails", () => {
   expect(guide([outing()], ["Hello. +2"], [1, 0])).toContain("Ann Takamaki Rank 1: unaligned wo");
});

test("a detached outing, an unknown guest, and a duplicate id fail", () => {
   const errors = guide([outing({ confidant: "Nobody", with: ["Missing"], id: "same" }), outing({ id: "same" })]);
   expect(errors).toContain("Detached outing same");
   expect(errors).toContain("Unknown guest Missing in same");
   expect(errors).toContain("Duplicate outing IDs");
});

test("a guest alternate without a with-match value fails", () => {
   const errors = guide([outing({ prompts: [{ choices: [choice({ alsoWo: { "Ryuji Sakamoto": 1 } })] }] })]);
   expect(errors).toContain("Unaligned guest alternate in lovers-diner");
});

test("a roster file that is not on disk fails", () => {
   expect(rosterFileErrors([{ name: "Ann Takamaki", file: "Missing.json" }], ["Ann_Takamaki.json"])).toEqual([
      "Roster file Missing.json is missing",
      "Confidant file Ann_Takamaki.json is not in the roster",
   ]);
});

test("the stored guide has no cross-file errors", () => {
   const loaded = loadData();
   expect(crossFileErrors(loaded)).toEqual([]);
});
