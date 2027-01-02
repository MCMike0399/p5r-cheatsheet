/** Read-only structural checks for the complete stored guide; web-source comparisons live in docs/audits/. */
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { crosswordData, dartsData, jazzClubDrinks, jazzClubSkills, loadData, parseChoice, twinOutingsData } from "@p5r/guide";
import { crossFileErrors, rosterFileErrors, type RosterFile } from "../guide/src/checks";

const root = join(import.meta.dir, "..");
const roster = JSON.parse(readFileSync(join(root, "data/confidants.json"), "utf8")) as RosterFile[];
const files = readdirSync(join(root, "data/confidants")).filter((file) => file.endsWith(".json"));
const errors = rosterFileErrors(roster, files);

let loaded: ReturnType<typeof loadData> | undefined;
try {
   loaded = loadData();
} catch (error) {
   errors.push(error instanceof Error ? error.message : String(error));
}
if (!loaded) {
   console.log(JSON.stringify({ errors }, null, 2));
   process.exit(1);
}
errors.push(...crossFileErrors(loaded));

const { confidants, outings, negotiations } = loaded;
let prompts = 0;
let choices = 0;
let unknownWithout = 0;
for (const confidant of confidants) {
   for (const rank of confidant.ranks) {
      for (const response of rank.responses) {
         prompts++;
         choices += response.values.length;
         for (let index = 0; index < response.values.length; index++) {
            const choice = parseChoice(response.values[index], response.wo?.[index]);
            if (choice.wo === null) unknownWithout++;
         }
      }
   }
}
let outingChoices = 0;
let guestWithout = 0;
let guestUnknown = 0;
for (const outing of outings) {
   for (const prompt of outing.prompts) {
      for (const choice of prompt.choices) {
         outingChoices++;
         for (const [name] of Object.entries(choice.also ?? {})) {
            if (choice.alsoWo?.[name] === undefined) guestUnknown++;
            else guestWithout++;
         }
      }
   }
}

console.log(
   JSON.stringify(
      {
         confidants: confidants.length,
         confidantPrompts: prompts,
         confidantChoices: choices,
         unknownConfidantWithout: unknownWithout,
         outings: outings.length,
         outingChoices,
         verifiedGuestWithout: guestWithout,
         unknownGuestWithout: guestUnknown,
         negotiations: negotiations.length,
         crosswords: crosswordData.length,
         darts: dartsData.length,
         twins: twinOutingsData.length,
         jazzDrinks: jazzClubDrinks.length,
         jazzSkills: jazzClubSkills.length,
         errors,
      },
      null,
      2,
   ),
);
if (errors.length) process.exit(1);
