import { useMemo, useState } from "react";
import type { Negotiation, NegotiationAnswer } from "@p5r/guide";
import { NegotiationFilters } from "./NegotiationFilters";
import { NegotiationView } from "./NegotiationView";

interface NegotiationsListViewProps {
   negotiations: Negotiation[];
   highlightQuery?: string;
}

export const NegotiationsListView = ({ negotiations, highlightQuery }: NegotiationsListViewProps) => {
   const [activeFilter, setActiveFilter] = useState("all");
   const [activeShadow, setActiveShadow] = useState("all");

   const shadows = useMemo(
      () => [...new Set(negotiations.flatMap((negotiation) => negotiation.shadows ?? []))].sort(),
      [negotiations],
   );

   const filteredNegotiations = useMemo(
      () =>
         negotiations.filter((negotiation) => {
            if (activeShadow !== "all" && !negotiation.shadows?.includes(activeShadow)) return false;
            if (activeFilter === "all") return true;
            return negotiation.answers.some((answer) =>
               answer[activeFilter as keyof NegotiationAnswer]?.toString().includes("GOOD"),
            );
         }),
      [negotiations, activeFilter, activeShadow],
   );

   return (
      <div className="p5-rise space-y-4">
         <NegotiationFilters
            activeFilter={activeFilter}
            setActiveFilter={setActiveFilter}
            shadows={shadows}
            activeShadow={activeShadow}
            setActiveShadow={setActiveShadow}
            resultCount={filteredNegotiations.length}
            totalCount={negotiations.length}
         />

         {filteredNegotiations.length === 0 ? (
            <div className="text-center py-8 p5-heading text-p5-muted">No negotiations match the selected filters</div>
         ) : (
            <div className="grid gap-4 xl:grid-cols-2">
               {filteredNegotiations.map((negotiation) => (
                  <NegotiationView key={negotiation.id} negotiation={negotiation} highlightQuery={highlightQuery} />
               ))}
            </div>
         )}
      </div>
   );
};
