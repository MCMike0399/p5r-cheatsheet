/**
 * Fusion Guide tab — COMPOSER (Expert-owned integration seam).
 *
 * Holds the selected-persona state and composes the two Iteration-2 UI packets:
 *   <PersonaSearch onSelect={…}/>  (owned by P-UI-SEARCH)
 *   <FusionGraph rootName={…}/>    (owned by P-UI-GRAPH)
 * Each sub-component lives in its OWN file so the two UI packets never collide.
 * Keep this wiring + the two component contracts; restyle inside the sub-components.
 */
import { useState } from "react";
import { useData } from "../../context/DataContext";
import { SectionHeading } from "../ui/SectionHeading";
import { Panel } from "../ui/Panel";
import { PersonaSearch } from "./PersonaSearch";
import { FusionGraph } from "./FusionGraph";

export const FusionScreen = () => {
   const { fusion } = useData();
   const [selected, setSelected] = useState<string | null>(null);
   const total = fusion.allPersonas().length;

   return (
      <div className="p-3 p5-rise">
         <SectionHeading className="mb-3">Fusion Guide</SectionHeading>

         {total === 0 ? (
            <Panel className="p-4 text-p5-muted">Fusion data not loaded.</Panel>
         ) : (
            <>
               <PersonaSearch onSelect={setSelected} />
               <FusionGraph rootName={selected} />
            </>
         )}
      </div>
   );
};
