import { expect, test } from "bun:test";
import { bestDiffers, bestIndices, parseChoice, pointsFor, type ParsedChoice } from "./choice";

const choice = (points: number | null, wo: number | null): ParsedChoice => ({ text: "line", points, wo, tag: null });

test("a trailing branch tag still parses", () => {
   expect(parseChoice("Ask me anything.+0(ROMANCE)")).toEqual({
      text: "Ask me anything.",
      points: 0,
      wo: null,
      tag: "ROMANCE",
   });
   expect(parseChoice("Stay.+3END")).toEqual({ text: "Stay.", points: 3, wo: null, tag: "END" });
   expect(parseChoice("Friends. +0 (PLATONIC)", 0)).toEqual({ text: "Friends.", points: 0, wo: 0, tag: "PLATONIC" });
});

test("text without a point value stays unparsed", () => {
   expect(parseChoice("No points here").points).toBeNull();
});

test("the best answer is the highest positive score, and a tie or a zero is not flagged", () => {
   const scored = [choice(1, 3), choice(3, 1), choice(2, 2)];
   expect([...bestIndices(scored, true)]).toEqual([1]);
   expect([...bestIndices(scored, false)]).toEqual([0]);
   expect(bestIndices([choice(2, null), choice(2, null)], true).size).toBe(0);
   expect(bestIndices([choice(0, 0), choice(0, 1)], true).size).toBe(0);
   expect([...bestIndices([choice(0, 0), choice(0, 1)], false)]).toEqual([1]);
});

test("a matching Persona changes the best answer only when the without-column says so", () => {
   expect(bestDiffers([choice(1, 3), choice(3, 1)])).toBe(true);
   expect(bestDiffers([choice(3, 3), choice(1, 1)])).toBe(false);
   expect(bestDiffers([choice(3, null), choice(1, null)])).toBe(false);
});

test("an unknown without-column falls back, and a real zero does not", () => {
   expect(pointsFor(choice(2, null), false)).toBe(2);
   expect(pointsFor(choice(2, 0), false)).toBe(0);
   expect(pointsFor(choice(2, 1), true)).toBe(2);
});
