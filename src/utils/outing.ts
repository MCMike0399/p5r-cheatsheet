import type { Outing, OutingChoice, OutingKind } from "../types";
import { bestIndices, type ParsedChoice } from "./choice";

/** Outing choices carry the same two point columns as rank choices, under different keys. */
export const asParsed = (choice: OutingChoice): ParsedChoice => ({
   text: choice.text,
   points: choice.w,
   wo: choice.wo,
   tag: choice.note ? choice.note.toUpperCase() : null,
});

export const bestOutingChoices = (choices: OutingChoice[], arcanaMatch: boolean): Set<number> =>
   bestIndices(choices.map(asParsed), arcanaMatch);

export const KIND_META: Record<OutingKind, { label: string; className: string }> = {
   invitation: { label: "Invitation", className: "border-sky-400/40 bg-sky-500/10 text-sky-300" },
   outing: { label: "Outing", className: "border-p5-red/50 bg-p5-red/15 text-p5-red-bright" },
   study: { label: "Study", className: "border-emerald-400/40 bg-emerald-500/10 text-emerald-300" },
   movie: { label: "Movie", className: "border-violet-400/40 bg-violet-500/10 text-violet-300" },
   leblanc: { label: "Leblanc", className: "border-amber-400/40 bg-amber-500/10 text-amber-300" },
   trip: { label: "Trip", className: "border-pink-400/40 bg-pink-500/10 text-pink-300" },
};

export const KIND_ORDER: OutingKind[] = ["invitation", "outing", "study", "movie", "leblanc", "trip"];

/**
 * Sort key for a `M/D` game date. The in-game year runs April → March, so
 * January sorts *after* December rather than to the top.
 */
export const dateOrder = (date?: string): number => {
   if (!date) return Number.MAX_SAFE_INTEGER;
   const [month, day] = date.split("/").map((part) => Number.parseInt(part, 10));
   if (!Number.isInteger(month) || !Number.isInteger(day)) return Number.MAX_SAFE_INTEGER;
   const schoolMonth = month >= 4 ? month - 4 : month + 8;
   return schoolMonth * 100 + day;
};

export const byDate = (a: Outing, b: Outing): number => dateOrder(a.date) - dateOrder(b.date);

/** Confidants appearing in the scene, the host first. */
export const cast = (outing: Outing): string[] => [outing.confidant, ...(outing.with ?? [])];
