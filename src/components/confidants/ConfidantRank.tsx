import { useState } from "react";
import type { ConfidantRank as ConfidantRankType } from "../../types";
import { ConfidantResponse } from "./ConfidantResponse";
import { HighlightText } from "../../utils/highlight";

interface ConfidantRankProps {
   rank: ConfidantRankType;
   highlightQuery?: string;
   arcanaMatch: boolean;
}

export const ConfidantRank = ({ rank, highlightQuery, arcanaMatch }: ConfidantRankProps) => {
   const [openResponses, setOpenResponses] = useState<Record<number, boolean>>({});

   const toggleResponse = (index: number) => {
      setOpenResponses((prev) => ({ ...prev, [index]: !prev[index] }));
   };

   const toggleAllResponses = () => {
      const allOpen = rank.responses.every((_, index) => openResponses[index]);
      const newState: Record<number, boolean> = {};
      rank.responses.forEach((_, index) => {
         newState[index] = !allOpen;
      });
      setOpenResponses(newState);
   };

   const isHangout = rank.rank.startsWith("Hangout:");

   return (
      <div className="mb-4">
         <div
            className={`flex justify-between items-center mb-2 p-3 clip-angular-sm border-l-4 ${
               isHangout ? "bg-p5-ink border-blue-600" : "bg-p5-ink border-p5-red"
            }`}
         >
            <h3 className={`p5-heading text-base ${isHangout ? "text-blue-400" : "text-p5-red-bright"}`}>
               <HighlightText text={rank.rank} query={highlightQuery} />
            </h3>
            <button
               onClick={toggleAllResponses}
               className="text-sm px-3 py-1 bg-p5-red text-white clip-angular-sm hover:bg-p5-red-bright transition-colors"
            >
               {rank.responses.every((_, index) => openResponses[index]) ? "Collapse All" : "Expand All"}
            </button>
         </div>
         <div className="pl-2">
            {rank.responses.map((response, index) => (
               <ConfidantResponse
                  key={index}
                  response={response}
                  isOpen={!!openResponses[index]}
                  toggleResponse={() => toggleResponse(index)}
                  highlightQuery={highlightQuery}
                  arcanaMatch={arcanaMatch}
               />
            ))}
         </div>
      </div>
   );
};
