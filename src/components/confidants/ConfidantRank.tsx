import { useState } from "react";
import type { ConfidantRank as ConfidantRankType } from "../../types";
import { ConfidantResponse } from "./ConfidantResponse";
import { HighlightText } from "../../utils/highlight";

interface ConfidantRankProps {
   rank: ConfidantRankType;
   highlightQuery?: string;
}

export const ConfidantRank = ({ rank, highlightQuery }: ConfidantRankProps) => {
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
         <div className={`flex justify-between items-center mb-2 p-2 rounded ${isHangout ? "bg-blue-950/50 border border-blue-900/50" : "bg-gray-900"}`}>
            <h3 className={`font-semibold ${isHangout ? "text-blue-400" : "text-red-500"}`}>
               <HighlightText text={rank.rank} query={highlightQuery} />
            </h3>
            <button onClick={toggleAllResponses} className="text-sm px-3 py-1 bg-red-600 text-white rounded hover:bg-red-700">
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
               />
            ))}
         </div>
      </div>
   );
};
