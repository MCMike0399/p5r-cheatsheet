import { fusionEngine } from "./fusion";
import { sortRecipes } from "./fusion/sortRecipes";
import { crosswordData, dartsData, jazzClubDrinks, jazzClubFutaba, jazzClubSkills, twinOutingsData } from "./facts";
import { loadData } from "./loader";

/** The loaded guide, in the shape compared before and after the JSON conversion. */
export function guideSnapshot(): unknown {
   const data = loadData();
   const levelOf = (name: string) => fusionEngine.getPersona(name)?.level ?? 0;
   const recipes: Record<string, { ingredients: string[]; kind: string }[]> = {};
   for (const persona of fusionEngine.allPersonas()) {
      recipes[persona.name] = sortRecipes(fusionEngine.recipesFor(persona.name), levelOf).map((recipe) => ({
         ingredients: recipe.ingredients,
         kind: recipe.kind,
      }));
   }
   return {
      confidants: data.confidants,
      negotiations: data.negotiations,
      outings: data.outings,
      crosswords: crosswordData,
      darts: dartsData,
      twins: twinOutingsData,
      jazzDrinks: jazzClubDrinks,
      jazzSkills: jazzClubSkills,
      jazzFutaba: jazzClubFutaba,
      personas: fusionEngine.allPersonas(),
      wardens: fusionEngine.wardenRequests(),
      recipes,
   };
}
