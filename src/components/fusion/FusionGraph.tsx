import { useEffect, useState } from "react";
import { useData } from "../../context/DataContext";
import { Panel } from "../ui/Panel";
import type { Obtainability, Recipe } from "../../types/fusion";

interface FusionGraphProps {
   rootName: string | null;
}

const obtainLabel: Record<Obtainability, string> = {
   fuse: "Fuse from recipes",
   special: "Special fusion only",
   treasure: "Treasure Demon",
   dlc: "DLC persona",
   base: "Obtain directly",
};

const RECIPE_CAP = 24;

export const FusionGraph = ({ rootName }: FusionGraphProps) => {
   const { fusion } = useData();
   // Traversal stack: root is pushed when props change; user drills deeper / backtracks.
   const [path, setPath] = useState<string[]>([]);

   useEffect(() => {
      if (rootName) {
         setPath([rootName]);
      } else {
         setPath([]);
      }
   }, [rootName]);

   if (!rootName) {
      return <div className="text-p5-muted text-sm">Search and select a persona to see how to fuse it.</div>;
   }

   const currentName = path[path.length - 1] ?? rootName;
   const node = fusion.node(currentName);
   if (!node) return <div className="text-p5-muted text-sm">Unknown persona: {currentName}</div>;

   const allRecipes = fusion.recipesFor(currentName);
   const isLeaf = allRecipes.length === 0;
   // Easiest first (fewest ingredients, then lowest combined level); cap the list so a
   // persona with 100+ recipes (e.g. Hecatoncheires) stays instant to render.
   const recipeCost = (r: Recipe) => r.ingredients.reduce((s, n) => s + (fusion.getPersona(n)?.level ?? 0), 0);
   const recipes = [...allRecipes]
      .sort((a, b) => a.ingredients.length - b.ingredients.length || recipeCost(a) - recipeCost(b))
      .slice(0, RECIPE_CAP);

   const pushNode = (name: string) => {
      if (name === currentName) return;
      setPath((prev) => [...prev, name]);
   };

   const popNode = () => {
      setPath((prev) => (prev.length > 1 ? prev.slice(0, -1) : prev));
   };

   const jumpToIndex = (index: number) => {
      setPath((prev) => prev.slice(0, index + 1));
   };

   return (
      <div className="text-sm">
         {/* Breadcrumb / backtrack control */}
         {path.length > 1 && (
            <div className="flex flex-wrap items-center gap-1 mb-3 text-xs">
               <button
                  onClick={popNode}
                  className="px-2 py-1 bg-p5-ink text-p5-white border border-p5-panel hover:border-p5-red transition-colors"
               >
                  ← Back
               </button>
               {path.map((name, i) => {
                  const isLast = i === path.length - 1;
                  return (
                     <span key={`${name}-${i}`} className="flex items-center gap-1">
                        <button
                           onClick={() => jumpToIndex(i)}
                           disabled={isLast}
                           className={`px-1.5 py-0.5 ${
                              isLast
                                 ? "text-p5-red font-bold cursor-default"
                                 : "text-p5-muted hover:text-p5-white hover:underline"
                           }`}
                        >
                           {name}
                        </button>
                        {!isLast && <span className="text-p5-muted">/</span>}
                     </span>
                  );
               })}
            </div>
         )}

         {/* Current node header — highlighted, with cheap mount animation on change */}
         <div key={currentName} className="p5-rise mb-4">
            <Panel className="p-3 bg-p5-ink/60" accent>
               <div className="flex items-center justify-between">
                  <div>
                     <div className="text-p5-white font-bold text-base">
                        {node.persona.name} <span className="text-p5-red">→</span>
                     </div>
                     <div className="text-p5-muted text-xs mt-0.5">
                        {node.persona.arcana} · Lv {node.persona.level}
                     </div>
                  </div>
                  <div className="text-right">
                     <div className="text-xs uppercase tracking-wide text-p5-red font-semibold">
                        {obtainLabel[node.obtainable]}
                     </div>
                     {isLeaf && <div className="text-p5-muted text-[10px] mt-0.5">No further fusion recipes</div>}
                  </div>
               </div>
            </Panel>
         </div>

         {/* Recipes that produce the current node */}
         {isLeaf ? (
            <div className="text-p5-muted text-sm italic">Obtain this persona directly — it cannot be fused from other personas.</div>
         ) : (
            <div className="space-y-3">
               {recipes.map((recipe, i) => (
                  <RecipeCard key={`${recipe.result}-${i}`} recipe={recipe} fusion={fusion} onIngredientClick={pushNode} />
               ))}
               {allRecipes.length > recipes.length && (
                  <div className="text-p5-muted text-xs pt-1">
                     Showing the {recipes.length} easiest of {allRecipes.length} recipes.
                  </div>
               )}
            </div>
         )}
      </div>
   );
};

interface RecipeCardProps {
   recipe: Recipe;
   fusion: ReturnType<typeof import("../../fusion").createFusionEngine>;
   onIngredientClick: (name: string) => void;
}

const RecipeCard = ({ recipe, fusion, onIngredientClick }: RecipeCardProps) => {
   return (
      <Panel className="p-3" accent>
         <div className="flex flex-col gap-2">
            <div className="text-xs uppercase tracking-wide text-p5-muted">Recipe</div>
            <div className="flex flex-wrap items-center gap-2">
               {recipe.ingredients.map((ingredient, idx) => {
                  const ingredientNode = fusion.node(ingredient);
                  const hasRecipes = fusion.recipesFor(ingredient).length > 0;
                  const isLast = idx === recipe.ingredients.length - 1;
                  return (
                     <span key={ingredient} className="flex items-center gap-2">
                        <button
                           onClick={() => onIngredientClick(ingredient)}
                           className={`text-left px-2 py-1 border transition-colors ${
                              hasRecipes
                                 ? "border-p5-panel hover:border-p5-red text-p5-white bg-p5-ink"
                                 : "border-dashed border-p5-muted text-p5-muted bg-p5-ink/50 cursor-default"
                           }`}
                           disabled={!hasRecipes}
                           title={hasRecipes ? `Drill into ${ingredient}` : `${ingredient} is obtained directly`}
                        >
                           <span className="font-semibold">{ingredient}</span>
                           {ingredientNode && (
                              <span className="block text-[10px] text-p5-muted">
                                 {ingredientNode.persona.arcana} · Lv {ingredientNode.persona.level}
                                 {hasRecipes ? "" : ` · ${obtainLabel[ingredientNode.obtainable]}`}
                              </span>
                           )}
                        </button>
                        {!isLast && <span className="text-p5-red font-bold">+</span>}
                     </span>
                  );
               })}
               <span className="text-p5-red font-bold mx-1">→</span>
               <span className="text-p5-white font-bold px-2 py-1 border border-p5-red bg-p5-ink">{recipe.result}</span>
            </div>
            {recipe.note && <div className="text-[10px] text-p5-muted mt-1">{recipe.note}</div>}
         </div>
      </Panel>
   );
};
