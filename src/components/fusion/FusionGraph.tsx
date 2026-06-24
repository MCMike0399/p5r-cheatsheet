/**
 * SCAFFOLD — owned by Iteration-2 packet P-UI-GRAPH.
 *
 * FROZEN CONTRACT: given `rootName`, render how to MAKE that persona
 * (`fusion.recipesFor` / `fusion.node`), and let the user TRAVERSE into an
 * ingredient (expand its own recipes) and BACKTRACK out — the core UX in the
 * brief. This stub renders the flat recipe list (works once P-ENGINE lands);
 * the packet turns it into the interactive, backtrackable graph with P5R styling.
 */
import { useData } from "../../context/DataContext";

interface FusionGraphProps {
   rootName: string | null;
}

export const FusionGraph = ({ rootName }: FusionGraphProps) => {
   const { fusion } = useData();

   if (!rootName) {
      return <div className="text-p5-muted text-sm">Search and select a persona to see how to fuse it.</div>;
   }

   const node = fusion.node(rootName);
   if (!node) return <div className="text-p5-muted text-sm">Unknown persona: {rootName}</div>;

   return (
      <div className="text-sm">
         <div className="text-p5-white font-bold mb-2">
            {node.persona.name} <span className="text-p5-muted">· {node.persona.arcana} · Lv {node.persona.level}</span>
         </div>
         {node.recipes.length === 0 ? (
            <div className="text-p5-muted">No fusion recipes — base / special / treasure / DLC persona. [interactive graph lands in P-UI-GRAPH]</div>
         ) : (
            node.recipes.map((r, i) => (
               <div key={i} className="text-p5-muted py-0.5">
                  {r.ingredients.join(" + ")} <span className="text-p5-red">→</span> {r.result}
               </div>
            ))
         )}
      </div>
   );
};
