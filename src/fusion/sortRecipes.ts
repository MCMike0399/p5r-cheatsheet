import type { Recipe } from "../types/fusion";

/** Combined base level of a recipe's ingredients. Unknown names count as 0, matching the graph's old cost. */
export const recipeLevelSum = (recipe: Recipe, levelOf: (name: string) => number): number =>
   recipe.ingredients.reduce((sum, name) => sum + levelOf(name), 0);

/**
 * Easiest first: fewest ingredients, then lowest combined level.
 * The fusion graph shows the first 24. The iOS export keeps the full list.
 * Both call this so a persona's recipes stay in one order.
 */
export const sortRecipes = (recipes: readonly Recipe[], levelOf: (name: string) => number): Recipe[] =>
   [...recipes].sort(
      (a, b) => a.ingredients.length - b.ingredients.length || recipeLevelSum(a, levelOf) - recipeLevelSum(b, levelOf),
   );
