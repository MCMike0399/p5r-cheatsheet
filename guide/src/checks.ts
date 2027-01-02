import { parseChoice } from "./choice";
import type { Confidant, Negotiation, Outing } from "./types";

export interface RosterFile {
   name: string;
   file: string;
}

export function rosterFileErrors(entries: RosterFile[], files: string[]): string[] {
   const errors: string[] = [];
   const seenFiles = new Set<string>();
   const seenNames = new Set<string>();
   for (const entry of entries) {
      if (seenNames.has(entry.name)) errors.push(`Duplicate roster name ${entry.name}`);
      seenNames.add(entry.name);
      if (seenFiles.has(entry.file)) errors.push(`Duplicate roster file ${entry.file}`);
      seenFiles.add(entry.file);
      if (!files.includes(entry.file)) errors.push(`Roster file ${entry.file} is missing`);
   }
   for (const file of files) {
      if (!seenFiles.has(file)) errors.push(`Confidant file ${file} is not in the roster`);
   }
   return errors;
}

/** Rules that cross records: detached outings, unknown guests, misaligned points, duplicate ids. */
export function crossFileErrors(input: { confidants: Confidant[]; outings: Outing[]; negotiations: Negotiation[] }): string[] {
   const { confidants, outings } = input;
   const names = new Set(confidants.map((confidant) => confidant.name));
   const errors: string[] = [];
   for (const confidant of confidants) {
      for (const rank of confidant.ranks) {
         for (const response of rank.responses) {
            if (response.wo && response.wo.length !== response.values.length) {
               errors.push(`${confidant.name} ${rank.rank}: unaligned wo`);
            }
            for (let index = 0; index < response.values.length; index++) {
               const choice = parseChoice(response.values[index], response.wo?.[index]);
               if (choice.points === null || choice.points < 0 || choice.points > 3) {
                  errors.push(`${confidant.name} ${rank.rank}: unparsed/invalid points`);
               }
               if (choice.wo !== null && (!Number.isInteger(choice.wo) || choice.wo < 0 || choice.wo > 3)) {
                  errors.push(`${confidant.name} ${rank.rank}: invalid wo points`);
               }
            }
         }
      }
   }
   for (const outing of outings) {
      if (!names.has(outing.confidant)) errors.push(`Detached outing ${outing.id}`);
      for (const name of outing.with ?? []) if (!names.has(name)) errors.push(`Unknown guest ${name} in ${outing.id}`);
      for (const prompt of outing.prompts) {
         for (const choice of prompt.choices) {
            for (const key of ["w", "wo"] as const) {
               const points = choice[key];
               if (points !== null && (!Number.isInteger(points) || points < 0 || points > 3)) {
                  errors.push(`Invalid ${key} in ${outing.id}`);
               }
            }
            for (const [name, points] of Object.entries(choice.also ?? {})) {
               if (!names.has(name) || name === outing.confidant) errors.push(`Invalid payout recipient ${name} in ${outing.id}`);
               if (!Number.isInteger(points) || points < 0 || points > 3) errors.push(`Invalid guest points in ${outing.id}`);
            }
            for (const [name, points] of Object.entries(choice.alsoWo ?? {})) {
               if (choice.also?.[name] === undefined || !Number.isInteger(points) || points < 0 || points > 3) {
                  errors.push(`Unaligned guest alternate in ${outing.id}`);
               }
            }
         }
      }
   }
   if (new Set(outings.map((outing) => outing.id)).size !== outings.length) errors.push("Duplicate outing IDs");
   return errors;
}
