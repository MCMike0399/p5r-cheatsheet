/** Read-only structural checks for the complete stored guide; web-source comparisons live in docs/audits/. */
import { loadData } from "../src/data/loader";
import { parseChoice } from "../src/utils/choice";
import { crosswordData } from "../src/data/crosswords";
import { dartsData } from "../src/data/darts";
import { twinOutingsData } from "../src/data/twinOutings";
import { jazzClubDrinks, jazzClubSkills } from "../src/data/jazzClub";
const { confidants, outings, negotiations } = loadData();
const names = new Set(confidants.map((c) => c.name));
const errors: string[] = [];
let prompts = 0,
   choices = 0,
   unknownWithout = 0;
for (const c of confidants)
   for (const rank of c.ranks)
      for (const response of rank.responses) {
         prompts++;
         choices += response.values.length;
         if (response.wo && response.wo.length !== response.values.length) errors.push(`${c.name} ${rank.rank}: unaligned wo`);
         for (let i = 0; i < response.values.length; i++) {
            const choice = parseChoice(response.values[i], response.wo?.[i]);
            if (choice.points === null || choice.points < 0 || choice.points > 3)
               errors.push(`${c.name} ${rank.rank}: unparsed/invalid points`);
            if (choice.wo !== null && (!Number.isInteger(choice.wo) || choice.wo < 0 || choice.wo > 3))
               errors.push(`${c.name} ${rank.rank}: invalid wo points`);
            if (choice.wo === null) unknownWithout++;
         }
      }
let outingChoices = 0,
   guestWithout = 0,
   guestUnknown = 0;
for (const o of outings) {
   if (!names.has(o.confidant)) errors.push(`Detached outing ${o.id}`);
   for (const n of o.with ?? []) if (!names.has(n)) errors.push(`Unknown guest ${n} in ${o.id}`);
   for (const p of o.prompts)
      for (const c of p.choices) {
         outingChoices++;
         for (const k of ["w", "wo"] as const)
            if (c[k] !== null && (!Number.isInteger(c[k]) || c[k]! < 0 || c[k]! > 3)) errors.push(`Invalid ${k} in ${o.id}`);
         for (const [n, points] of Object.entries(c.also ?? {})) {
            if (!names.has(n) || n === o.confidant) errors.push(`Invalid payout recipient ${n} in ${o.id}`);
            if (!Number.isInteger(points) || points < 0 || points > 3) errors.push(`Invalid guest points in ${o.id}`);
            if (c.alsoWo?.[n] === undefined) guestUnknown++;
            else guestWithout++;
         }
         for (const [n, points] of Object.entries(c.alsoWo ?? {}))
            if (c.also?.[n] === undefined || !Number.isInteger(points) || points < 0 || points > 3)
               errors.push(`Unaligned guest alternate in ${o.id}`);
      }
}
if (new Set(outings.map((o) => o.id)).size !== outings.length) errors.push("Duplicate outing IDs");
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
