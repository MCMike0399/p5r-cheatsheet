import type { ConfidantResponse } from "../types";

export interface ParsedChoice {
   /** Choice text with the point value and any branch tag stripped off. */
   text: string;
   /** Points WITH a matching-arcana Persona equipped (the wiki "W" column). */
   points: number | null;
   /** Points WITHOUT a matching-arcana Persona (the "W/O" column), when known. */
   wo: number | null;
   /** Branch marker such as `ROMANCE`, `PLATONIC`, `END` — normalised, no parens. */
   tag: string | null;
}

/**
 * Values are stored as `"Choice text +3"`, sometimes with a trailing branch tag
 * (`"+0(ROMANCE)"`, `"+3END"`, `"+0 (PLATONIC)"`). The old inline regex anchored
 * `\+(\d+)$` to end-of-string, so every tagged value fell through unparsed.
 */
const VALUE_RE = /^(.*?)\s*\+\s*(\d+)\s*(.*)$/;

export const parseChoice = (value: string, wo?: number | null): ParsedChoice => {
   const match = VALUE_RE.exec(value);
   if (!match) return { text: value, points: null, wo: wo ?? null, tag: null };

   const rawTag = match[3].trim().replace(/^\(|\)$/g, "").trim();
   return {
      text: match[1].trim(),
      points: Number.parseInt(match[2], 10),
      wo: wo ?? null,
      tag: rawTag.length > 0 ? rawTag.toUpperCase() : null,
   };
};

export const parseResponse = (response: ConfidantResponse): ParsedChoice[] =>
   response.values.map((value, index) => parseChoice(value, response.wo?.[index]));

/** Tailwind text colour for a point value — shared by rank and outing views. */
export const pointColor = (points: number | null): string => {
   if (points === null) return "text-p5-muted";
   if (points >= 3) return "text-green-400";
   if (points === 2) return "text-yellow-400";
   if (points === 1) return "text-yellow-600";
   return "text-p5-muted";
};

/** Points to display for the given arcana-match mode, falling back when unknown. */
export const pointsFor = (choice: ParsedChoice, arcanaMatch: boolean): number | null =>
   arcanaMatch ? choice.points : choice.wo ?? choice.points;

/**
 * Indices scoring highest in the given mode. Empty when every choice ties or the
 * best is worth nothing — flagging a "best" answer there would be noise.
 */
export const bestIndices = (choices: ParsedChoice[], arcanaMatch: boolean): Set<number> => {
   const scored = choices
      .map((choice, index) => ({ index, value: pointsFor(choice, arcanaMatch) }))
      .filter((entry): entry is { index: number; value: number } => entry.value !== null);

   if (scored.length < 2) return new Set();

   const max = Math.max(...scored.map((entry) => entry.value));
   if (max <= 0) return new Set();
   if (scored.every((entry) => entry.value === max)) return new Set();

   return new Set(scored.filter((entry) => entry.value === max).map((entry) => entry.index));
};

/**
 * True when equipping a matching-arcana Persona changes which answer is optimal.
 * Happens in ~4% of prompts, and is exactly the case where following the sheet
 * blind gives you the wrong answer in-game.
 */
export const bestDiffers = (choices: ParsedChoice[]): boolean => {
   if (!choices.some((choice) => choice.wo !== null)) return false;

   const withMatch = bestIndices(choices, true);
   const without = bestIndices(choices, false);
   if (withMatch.size === 0 || without.size === 0) return false;
   if (withMatch.size !== without.size) return true;

   return [...withMatch].some((index) => !without.has(index));
};
