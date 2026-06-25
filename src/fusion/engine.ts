/**
 * Fusion engine — implements the FROZEN `FusionEngine` contract from
 * `src/types/fusion.ts`.
 *
 * SUBSTRATE STATE (Expert): the pure data accessors (allPersonas, arcanaList,
 * getPersona, searchPersonas, wardenRequests) are implemented so the UI works
 * against real data immediately. The fusion MATH (recipesFor / fuse / node's
 * recipe population) is implemented below.
 *
 * Algorithm ported from the proven Persona 5 Royal fusion calculator by
 * chinhodado (https://github.com/chinhodado/persona5_calculator).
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

/** Personae grouped by arcana and sorted ascending by base level. */
const byArcana = new Map<Arcana, Persona[]>();
for (const arcana of ARCANA_ORDER) {
   const list = personas
      .filter((p) => p.arcana === arcana)
      .sort((a, b) => a.level - b.level);
   byArcana.set(arcana, list);
}

/** Two-ingredient special recipes, keyed by sorted ingredient names for dedup. */
const specialPairKeys = new Set<string>();
for (const recipe of specialRecipes) {
   if (recipe.ingredients.length === 2) {
      specialPairKeys.add([...recipe.ingredients].sort().join("|"));
   }
}

function classify(p: Persona): Obtainability {
   if (p.dlc) return "dlc";
   if (p.treasure) return "treasure";
   if (p.special) return "special";
   return "fuse";
}

/** A persona that can be produced by a normal (chart-based) fusion. Max/ultimate
 * arcana personas ARE valid normal results; only special/treasure/dlc are excluded. */
function isNormalResult(p: Persona): boolean {
   return !p.special && !p.treasure && !p.dlc;
}

/** A persona usable as a fusion INGREDIENT. Treasure demons follow special
 * rank-up/down rules we don't model, and DLC isn't guaranteed owned — so recipes
 * use standard/special/max personas only (matches calculators' default of
 * excluding DLC + treasure ingredients). */
function canBeIngredient(p: Persona): boolean {
   return !p.treasure && !p.dlc;
}

/** P5R fusion level: floor(average) + 1 (the chinhodado/aqiu384 proven offset). */
function fusionLevel(a: Persona, b: Persona): number {
   return Math.floor((a.level + b.level) / 2) + 1;
}

/** Forward-fuse two persona objects. Handles special dyads, same-arcana down-rank, and cross-arcana up-rank. */
function fusePersonas(a: Persona, b: Persona): Persona | undefined {
   // Special 2-persona recipes take precedence over the chart.
   for (const recipe of specialRecipes) {
      if (recipe.ingredients.length !== 2) continue;
      const [i1, i2] = recipe.ingredients;
      if ((i1 === a.name && i2 === b.name) || (i1 === b.name && i2 === a.name)) {
         return byName.get(recipe.result);
      }
   }

   // Beyond explicit special recipes, we don't model treasure-demon rank rules or
   // require DLC personas — so chart fusion only applies to standard ingredients.
   if (!canBeIngredient(a) || !canBeIngredient(b)) return undefined;

   const level = fusionLevel(a, b);

   // Same-arcana fusion: result is the highest-level persona of the arcana
   // whose level is <= the fusion level, excluding the ingredients themselves
   // and any non-normal result persona.
   if (a.arcana === b.arcana) {
      const list = byArcana.get(a.arcana) ?? [];
      for (let i = list.length - 1; i >= 0; i--) {
         const candidate = list[i];
         if (
            candidate.level <= level &&
            candidate.name !== a.name &&
            candidate.name !== b.name &&
            isNormalResult(candidate)
         ) {
            return candidate;
         }
      }
      return undefined;
   }

   // Cross-arcana fusion: resulting arcana from the chart, then the lowest-level
   // persona of that arcana whose level is >= the fusion level.
   const resultArcana = fusionChart[a.arcana]?.[b.arcana];
   if (!resultArcana) return undefined;

   const list = byArcana.get(resultArcana) ?? [];
   for (const candidate of list) {
      if (candidate.level >= level && isNormalResult(candidate)) {
         return candidate;
      }
   }
   return undefined;
}

function allPersonas(): Persona[] {
   return personas;
}

function arcanaList(): Arcana[] {
   return ARCANA_ORDER.filter((a) => personas.some((p) => p.arcana === a));
}

function getPersona(name: string): Persona | undefined {
   return byName.get(name);
}

function searchPersonas(query: string): Persona[] {
   const q = query.trim().toLowerCase();
   if (!q) return [];
   return personas
      .filter((p) => p.name.toLowerCase().includes(q) || p.arcana.toLowerCase().includes(q))
      .sort((a, b) => a.name.localeCompare(b.name));
}

const recipeCache = new Map<string, Recipe[]>();
function recipesFor(name: string): Recipe[] {
   const cached = recipeCache.get(name);
   if (cached) return cached;
   const result = computeRecipesFor(name);
   recipeCache.set(name, result);
   return result;
}

function computeRecipesFor(name: string): Recipe[] {
   const target = byName.get(name);
   if (!target) return [];

   const recipes: Recipe[] = [];
   const seen = new Set<string>();

   // 1) Exact special-fusion recipes.
   for (const recipe of specialRecipes) {
      if (recipe.result !== name) continue;
      const key = `special:${[...recipe.ingredients].sort().join(",")}`;
      if (seen.has(key)) continue;
      seen.add(key);
      recipes.push({
         result: name,
         resultArcana: target.arcana,
         ingredients: [...recipe.ingredients],
         kind: "special",
      });
   }

   // Special/treasure/dlc/max personas are never produced by normal fusion.
   if (!isNormalResult(target)) return recipes;

   // 2) Dyad (chart-based) recipes.
   const targetArcana = target.arcana;
   const arcanas = ARCANA_ORDER;

   for (let i = 0; i < arcanas.length; i++) {
      for (let j = i; j < arcanas.length; j++) {
         const arcanaA = arcanas[i];
         const arcanaB = arcanas[j];
         if (fusionChart[arcanaA]?.[arcanaB] !== targetArcana) continue;

         const listA = byArcana.get(arcanaA) ?? [];
         const listB = byArcana.get(arcanaB) ?? [];

         if (arcanaA === arcanaB) {
            for (let x = 0; x < listA.length; x++) {
               for (let y = x + 1; y < listA.length; y++) {
                  const pa = listA[x];
                  const pb = listA[y];
                  const pairKey = [pa.name, pb.name].sort().join("|");
                  if (specialPairKeys.has(pairKey)) continue;

                  if (fusePersonas(pa, pb)?.name === name) {
                     const key = `dyad:${pairKey}`;
                     if (seen.has(key)) continue;
                     seen.add(key);
                     recipes.push({
                        result: name,
                        resultArcana: targetArcana,
                        ingredients: [pa.name, pb.name].sort(),
                        kind: "dyad",
                     });
                  }
               }
            }
         } else {
            for (const pa of listA) {
               for (const pb of listB) {
                  const pairKey = [pa.name, pb.name].sort().join("|");
                  if (specialPairKeys.has(pairKey)) continue;

                  if (fusePersonas(pa, pb)?.name === name) {
                     const key = `dyad:${pairKey}`;
                     if (seen.has(key)) continue;
                     seen.add(key);
                     recipes.push({
                        result: name,
                        resultArcana: targetArcana,
                        ingredients: [pa.name, pb.name].sort(),
                        kind: "dyad",
                     });
                  }
               }
            }
         }
      }
   }

   return recipes;
}

function fuse(a: string, b: string): Persona | undefined {
   const pa = byName.get(a);
   const pb = byName.get(b);
   if (!pa || !pb) return undefined;
   return fusePersonas(pa, pb);
}

function node(name: string): FusionTreeNode | undefined {
   const persona = byName.get(name);
   if (!persona) return undefined;
   return { persona, recipes: recipesFor(name), obtainable: classify(persona) };
}

function wardenRequests(): WardenRequest[] {
   return warden;
}

export function createFusionEngine(): FusionEngine {
   return {
      allPersonas,
      arcanaList,
      getPersona,
      searchPersonas,
      recipesFor,
      fuse,
      node,
      wardenRequests,
   };
}

export const fusionEngine = createFusionEngine();
