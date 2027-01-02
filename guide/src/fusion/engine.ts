/**
 * Fusion engine — implements the FROZEN `FusionEngine` contract from
 * `guide/src/types/fusion.ts`.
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

import personasJson from "../../../data/fusion/personas.json";
import fusionChartJson from "../../../data/fusion/fusionChart.json";
import specialRecipesJson from "../../../data/fusion/specialRecipes.json";
import treasureRulesJson from "../../../data/fusion/treasureRules.json";
import wardenRequestsJson from "../../../data/fusion/wardenRequests.json";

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

/** Per-arcana lists for TREASURE (rare) fusion indexing. Treasure demons are not
 * part of an arcana's rank order (chinhodado's model + the treasureRules algorithm),
 * so they are excluded here; the rank shifts are calibrated to this treasure-free
 * ordering. (Normal/special/max/DLC personas keep their rank positions.) */
const byArcanaForRare = new Map<Arcana, Persona[]>();
for (const [arcana, list] of byArcana) {
   byArcanaForRare.set(
      arcana,
      list.filter((p) => !p.treasure)
   );
}

/** Two-ingredient special recipes, keyed by sorted ingredient names for dedup. */
const specialPairKeys = new Set<string>();
for (const recipe of specialRecipes) {
   if (recipe.ingredients.length === 2) {
      specialPairKeys.add([...recipe.ingredients].sort().join("|"));
   }
}

/** Treasure-demon fusion rule set (chinhodado's `rareCombosRoyal` model).
 *  P-DATA-TREASURE owns `data/fusion/treasureRules.json`; the engine only
 *  consumes it. The richer per-arcana shape is required because the real P5R
 *  rank shift depends on both the treasure demon and the normal persona's arcana. */
export interface TreasureRules {
   /** Ordered list of treasure demon names. The index is the column into
    *  `modifiers[arcana]`. Must match the order used by chinhodado's
    *  `rarePersonaeRoyal`. */
   order: string[];
   /** Per-arcana rank modifiers. `modifiers[arcana][i]` is the index shift
    *  applied when fusing `order[i]` with a persona of that arcana. */
   modifiers: Partial<Record<Arcana, number[]>>;
}

function parseTreasureRules(raw: unknown): TreasureRules | undefined {
   // P-DATA-TREASURE ships the canonical array `[{ treasure, shifts: { <arcana>: int } }]`.
   // Convert it to the internal { order, modifiers } shape fuseRare expects.
   if (!Array.isArray(raw) || raw.length === 0) return undefined;
   const arr = raw as { treasure: string; shifts: Partial<Record<Arcana, number>> }[];
   const order = arr.map((r) => r.treasure);
   const modifiers: Partial<Record<Arcana, number[]>> = {};
   for (const arcana of ARCANA_ORDER) {
      modifiers[arcana] = arr.map((r) => r.shifts[arcana] ?? 0);
   }
   return { order, modifiers };
}

const defaultTreasureRules = parseTreasureRules(treasureRulesJson);

function classify(p: Persona): Obtainability {
   if (p.dlc) return "dlc";
   if (p.treasure) return "treasure";
   if (p.special) return "special";
   return "fuse";
}

function isTreasure(p: Persona): boolean {
   return !!p.treasure;
}

/** A persona that can be produced by a normal (chart-based) fusion. Max/ultimate
 * arcana personas ARE valid normal results; only special/treasure/dlc are excluded. */
function isNormalResult(p: Persona): boolean {
   return !p.special && !p.treasure && !p.dlc;
}

/** A persona usable as a fusion INGREDIENT. Treasure demons are handled by the
 * rank-up/down rule; every other persona (standard, special, max, DLC) may be
 * used in chart fusion. */
function canBeIngredient(p: Persona): boolean {
   return !p.treasure;
}

/** P5R fusion level: floor(average) + 1 (the chinhodado/aqiu384 proven offset). */
function fusionLevel(a: Persona, b: Persona): number {
   return Math.floor((a.level + b.level) / 2) + 1;
}

/** Fuse a treasure demon with a normal persona using the per-arcana rank shift.
 *  Ported from chinhodado's `FusionCalculator.fuseRare`. */
function fuseRare(
   treasureRules: TreasureRules | undefined,
   treasure: Persona,
   normal: Persona
): Persona | undefined {
   if (!treasureRules) return undefined;
   const treasureIndex = treasureRules.order.indexOf(treasure.name);
   if (treasureIndex < 0) return undefined;

   const modifiers = treasureRules.modifiers[normal.arcana];
   if (!modifiers || treasureIndex >= modifiers.length) return undefined;

   const personae = byArcanaForRare.get(normal.arcana) ?? [];
   const mainIndex = personae.findIndex((p) => p.name === normal.name);
   if (mainIndex < 0) return undefined;

   let modifier = modifiers[treasureIndex];
   if (modifier === 0) return undefined;

   let newIndex = mainIndex + modifier;
   let newPersona = personae[newIndex];

   // Skip personas that can never be a fusion result (special/treasure/DLC).
   // If we fall off either end, the fusion is impossible.
   while (newPersona && !isNormalResult(newPersona)) {
      if (modifier > 0) modifier++;
      else if (modifier < 0) modifier--;
      newIndex = mainIndex + modifier;
      newPersona = personae[newIndex];
   }

   return newPersona;
}

/** Forward-fuse two persona objects. Handles special dyads, treasure rank rules,
 * same-arcana down-rank, and cross-arcana up-rank. */
function fusePersonas(
   treasureRules: TreasureRules | undefined,
   a: Persona,
   b: Persona
): Persona | undefined {
   // Special 2-persona recipes take precedence over the chart.
   for (const recipe of specialRecipes) {
      if (recipe.ingredients.length !== 2) continue;
      const [i1, i2] = recipe.ingredients;
      if ((i1 === a.name && i2 === b.name) || (i1 === b.name && i2 === a.name)) {
         return byName.get(recipe.result);
      }
   }

   const aTreasure = isTreasure(a);
   const bTreasure = isTreasure(b);

   // Treasure demons are never produced by fusion; keep them leaf nodes.
   if (aTreasure && bTreasure) return undefined;

   // Treasure + normal: use the per-arcana rank shift rule.
   if (aTreasure || bTreasure) {
      const treasure = aTreasure ? a : b;
      const normal = aTreasure ? b : a;
      // The non-treasure side must be a valid chart ingredient (i.e. not treasure).
      if (!canBeIngredient(normal)) return undefined;
      return fuseRare(treasureRules, treasure, normal);
   }

   // Standard chart fusion (DLC/special/max personas participate as ingredients).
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

function createRecipeComputer(treasureRules: TreasureRules | undefined) {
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

      // Special/treasure/dlc personas are never produced by normal fusion.
      if (!isNormalResult(target)) return recipes;

      // 2) Dyad (chart-based) recipes, now including DLC ingredients.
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

                     if (fusePersonas(treasureRules, pa, pb)?.name === name) {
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

                     if (fusePersonas(treasureRules, pa, pb)?.name === name) {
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

      // 3) Treasure-demon rank recipes that produce the target.
      if (treasureRules) {
         for (const treasureName of treasureRules.order) {
            const treasure = byName.get(treasureName);
            if (!treasure || !treasure.treasure) continue;
            const list = byArcana.get(targetArcana) ?? [];
            for (const normal of list) {
               if (normal.name === name) continue; // can't fuse target into itself
               if (isTreasure(normal)) continue;
               const result = fuseRare(treasureRules, treasure, normal);
               if (result?.name === name) {
                  const pairKey = [treasure.name, normal.name].sort().join("|");
                  const key = `treasure:${pairKey}`;
                  if (seen.has(key)) continue;
                  seen.add(key);
                  recipes.push({
                     result: name,
                     resultArcana: targetArcana,
                     ingredients: [treasure.name, normal.name].sort(),
                     kind: "dyad",
                     note: "treasure",
                  });
               }
            }
         }
      }

      return recipes;
   }

   return computeRecipesFor;
}

export interface FusionEngineConfig {
   /** Optional override treasure rules (used by tests with inline fixtures). */
   treasureRules?: TreasureRules;
}

export function createFusionEngine(config?: FusionEngineConfig): FusionEngine {
   const treasureRules = config?.treasureRules ?? defaultTreasureRules;
   const computeRecipesFor = createRecipeComputer(treasureRules);

   const recipeCache = new Map<string, Recipe[]>();
   function recipesFor(name: string): Recipe[] {
      const cached = recipeCache.get(name);
      if (cached) return cached;
      const result = computeRecipesFor(name);
      recipeCache.set(name, result);
      return result;
   }

   function fuse(a: string, b: string): Persona | undefined {
      const pa = byName.get(a);
      const pb = byName.get(b);
      if (!pa || !pb) return undefined;
      return fusePersonas(treasureRules, pa, pb);
   }

   function node(name: string): FusionTreeNode | undefined {
      const persona = byName.get(name);
      if (!persona) return undefined;
      return { persona, recipes: recipesFor(name), obtainable: classify(persona) };
   }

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

function wardenRequests(): WardenRequest[] {
   return warden;
}
