import type { Confidant } from "../../types";
import { ConfidantRank } from "./ConfidantRank";

interface ConfidantViewProps {
   confidant: Confidant;
   onBack: () => void;
   highlightQuery?: string;
}

export const ConfidantView = ({ confidant, onBack, highlightQuery }: ConfidantViewProps) => {
   return (
      <div className="bg-black rounded-lg shadow-lg p-4 mb-4">
         <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-bold text-gray-100">{confidant.name}</h2>
            <button onClick={onBack} className="px-3 py-1 bg-gray-800 text-white rounded hover:bg-gray-700">
               Back to Grid
            </button>
         </div>

         <div>
            {confidant.ranks.map((rank, index) => (
               <ConfidantRank key={index} rank={rank} highlightQuery={highlightQuery} />
            ))}
         </div>
      </div>
   );
};
