/**
 * Fusion engine — implements the FROZEN `FusionEngine` contract from
 * `src/types/fusion.ts`.
 *
 * SUBSTRATE STATE (Expert): the pure data accessors (allPersonas, arcanaList,
 * getPersona, searchPersonas, wardenRequests) are implemented so the UI works
 * against real data immediately. The fusion MATH (recipesFor / fuse / node's
 * recipe population) is STUBBED to safe empties and is implemented by the
 * Iteration-2 engine packet (P-ENGINE). Stubs never throw, so the app never
 * crashes pre-implementation.
 *
 * P-ENGINE: replace ONLY the bodies marked `TODO(P-ENGINE)`. Do not change the
 * exported signatures or the contract.
 */
import type {
   Arcana,
   FusionChart,
   FusionEngine,
   FusionTreeNode,
   Obtainability,
   Persona,
   Recipe,
   SpecialRecipe,
   WardenRequest,
} from "../types/fusion";
import { ARCANA_ORDER } from "../types/fusion";

import personasJson from "../data/fusion/personas.json";
import fusionChartJson from "../data/fusion/fusionChart.json";
import specialRecipesJson from "../data/fusion/specialRecipes.json";
import wardenRequestsJson from "../data/fusion/wardenRequests.json";

const personas = personasJson as Persona[];
const fusionChart = fusionChartJson as FusionChart;
const specialRecipes = specialRecipesJson as SpecialRecipe[];
const warden = wardenRequestsJson as WardenRequest[];

const byName = new Map<string, Persona>(personas.map((p) => [p.name, p]));

function classify(p: Persona): Obtainability {
   if (p.dlc) return "dlc";
   if (p.treasure) return "treasure";
   if (p.special) return "special";
   if (p.max) return "base";
   return "fuse";
}

export function createFusionEngine(): FusionEngine {
   return {
      allPersonas: () => personas,

      arcanaList: () => ARCANA_ORDER.filter((a) => personas.some((p) => p.arcana === a)),

      getPersona: (name) => byName.get(name),

      searchPersonas: (query) => {
         const q = query.trim().toLowerCase();
         if (!q) return [];
         return personas
            .filter((p) => p.name.toLowerCase().includes(q) || p.arcana.toLowerCase().includes(q))
            .sort((a, b) => a.name.localeCompare(b.name));
      },

      // TODO(P-ENGINE): reverse fusion. Return every recipe that produces `name`:
      //   1. special recipes whose `result === name`
      //   2. dyad recipes — for each arcana pair (X,Y) with chart[X][Y] === target
      //      arcana, enumerate persona pairs that forward-fuse to exactly `name`.
      // Validate: recipesFor(w.persona).length > 0 for every wardenRequests() entry.
      recipesFor: (_name): Recipe[] => [],

      // TODO(P-ENGINE): forward fusion. Apply special recipes first, else use the
      // arcana chart + P5R level rule (avg + rank offset; same-arcana fuses down;
      // skip special/treasure/dlc/max personas as normal results).
      fuse: (_a, _b): Persona | undefined => undefined,

      node: (name): FusionTreeNode | undefined => {
         const persona = byName.get(name);
         if (!persona) return undefined;
         // recipes populated once recipesFor() is implemented (P-ENGINE).
         return { persona, recipes: [], obtainable: classify(persona) };
      },

      wardenRequests: () => warden,
   };
}

export const fusionEngine = createFusionEngine();

// Referenced so the chart/special imports are part of the module graph and ready
// for P-ENGINE; remove these reads when the math lands.
void fusionChart;
void specialRecipes;
void (ARCANA_ORDER as readonly Arcana[]);
