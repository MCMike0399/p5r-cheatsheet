import { expect, test } from "bun:test";
import { fusionEngine } from "./fusion";
import { sortRecipes } from "./fusion/sortRecipes";
import type { Recipe } from "./types";

const recipe = (ingredients: string[]): Recipe => ({
   result: "X",
   resultArcana: "Fool",
   ingredients,
   kind: ingredients.length === 2 ? "dyad" : "special",
});

test("recipes sort by fewest ingredients, then lowest combined level", () => {
   const levelOf = (name: string) => ({ Pixie: 2, Jack: 11, High: 20 })[name] ?? 0;
   const input = [recipe(["High", "Jack", "Pixie"]), recipe(["High", "Jack"]), recipe(["Jack", "Pixie"])];
   expect(sortRecipes(input, levelOf).map((item) => item.ingredients)).toEqual([
      ["Jack", "Pixie"],
      ["High", "Jack"],
      ["High", "Jack", "Pixie"],
   ]);
   expect(input.map((item) => item.ingredients.length)).toEqual([3, 2, 2]);
});

test("Alice is the Belial and Nebiros special fusion", () => {
   const found = fusionEngine.recipesFor("Alice").some((item) => {
      const names = [...item.ingredients].sort();
      return item.kind === "special" && names.length === 2 && names[0] === "Belial" && names[1] === "Nebiros";
   });
   expect(found).toBe(true);
});

test("every Strength request has a recipe", () => {
   for (const request of fusionEngine.wardenRequests()) {
      expect(fusionEngine.recipesFor(request.persona).length).toBeGreaterThan(0);
   }
});
