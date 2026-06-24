/**
 * SCAFFOLD — the Fusion Guide tab. Compiles and renders safely against empty OR
 * full data. Iteration-2 UI packets (P-UI-SEARCH, P-UI-GRAPH) replace the body
 * with the real persona search + traversable/backtrackable fusion graph.
 *
 * The integration seam is FROZEN: this component is reached via the "fusion" tab
 * in AppContent and reads the engine from `useData().fusion`. Keep that wiring.
 */
import { useState } from "react";
import { useData } from "../../context/DataContext";
import { SectionHeading } from "../ui/SectionHeading";
import { Panel } from "../ui/Panel";

export const FusionScreen = () => {
   const { fusion } = useData();
   const [query, setQuery] = useState("");

   const total = fusion.allPersonas().length;
   const results = query.trim().length >= 2 ? fusion.searchPersonas(query) : [];
   const wardens = fusion.wardenRequests();

   return (
      <div className="p-3">
         <SectionHeading className="mb-3">Fusion Guide</SectionHeading>

         {total === 0 ? (
            <Panel className="p-4 text-p5-muted">
               Fusion data not loaded yet. (Engine + data land in the build wave.)
            </Panel>
         ) : (
            <>
               <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={`Search ${total} personas…`}
                  className="w-full bg-p5-ink text-p5-white px-3 py-2 mb-3 outline-none border border-p5-panel focus:border-p5-red clip-angular-sm"
               />

               {results.length > 0 && (
                  <Panel className="p-2 mb-4">
                     {results.slice(0, 30).map((p) => (
                        <div key={p.name} className="flex justify-between px-2 py-1 text-sm">
                           <span className="text-p5-white">{p.name}</span>
                           <span className="text-p5-muted">
                              {p.arcana} · Lv {p.level}
                           </span>
                        </div>
                     ))}
                  </Panel>
               )}

               {wardens.length > 0 && (
                  <Panel className="p-3">
                     <div className="text-p5-muted text-xs mb-2">Caroline &amp; Justine fusion requests</div>
                     {wardens.map((w) => (
                        <div key={`${w.rank}-${w.persona}`} className="text-sm text-p5-white">
                           Rank {w.rank}: {w.persona}
                        </div>
                     ))}
                  </Panel>
               )}
            </>
         )}
      </div>
   );
};
