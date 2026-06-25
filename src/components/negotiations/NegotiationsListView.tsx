import { useState } from "react";
import type { Negotiation, NegotiationAnswer } from "../../types";
import { NegotiationFilters } from "./NegotiationFilters";
import { NegotiationView } from "./NegotiationView";

interface NegotiationsListViewProps {
   negotiations: Negotiation[];
   highlightQuery?: string;
}

export const NegotiationsListView = ({ negotiations, highlightQuery }: NegotiationsListViewProps) => {
   const [activeFilter, setActiveFilter] = useState("all");

   const filteredNegotiations =
      activeFilter === "all"
         ? negotiations
         : negotiations.filter((negotiation) =>
              negotiation.answers.some(
                 (answer) =>
                    answer[activeFilter as keyof NegotiationAnswer] &&
                    answer[activeFilter as keyof NegotiationAnswer].includes("GOOD")
              )
           );

   return (
      <div className="p5-rise space-y-4">
         <NegotiationFilters activeFilter={activeFilter} setActiveFilter={setActiveFilter} />

         {filteredNegotiations.length === 0 ? (
            <div className="text-center py-8 p5-heading text-p5-muted">
               No negotiations match the selected filter
            </div>
         ) : (
            filteredNegotiations.map((negotiation) => (
               <NegotiationView key={negotiation.id} negotiation={negotiation} highlightQuery={highlightQuery} />
            ))
         )}
      </div>
   );
};
