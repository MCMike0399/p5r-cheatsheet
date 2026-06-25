import type { Confidant } from "../../types";
import { ConfidantRank } from "./ConfidantRank";
import { Panel } from "../ui/Panel";

interface ConfidantViewProps {
   confidant: Confidant;
   onBack: () => void;
   highlightQuery?: string;
}

export const ConfidantView = ({ confidant, onBack, highlightQuery }: ConfidantViewProps) => {
   return (
      <Panel className="p-4 mb-4 p5-rise">
         <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl p5-heading text-p5-white">{confidant.name}</h2>
            <button
               onClick={onBack}
               className="px-3 py-1 bg-p5-ink text-p5-white clip-angular-sm border-l-2 border-p5-red hover:bg-p5-red hover:text-white transition-colors"
            >
               Back to Grid
            </button>
         </div>

         <div>
            {confidant.ranks.map((rank, index) => (
               <ConfidantRank key={index} rank={rank} highlightQuery={highlightQuery} />
            ))}
         </div>
      </Panel>
   );
};
