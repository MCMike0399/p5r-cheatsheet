import type { Confidant } from "@p5r/guide";
import { getBgColor, getInitials } from "../../utils/confidant";

interface ConfidantCardProps {
   confidant: Confidant;
   onClick: (id: string) => void;
   isSelected: boolean;
}

export const ConfidantCard = ({ confidant, onClick, isSelected }: ConfidantCardProps) => {
   return (
      <button
         type="button"
         onClick={() => onClick(confidant.id)}
         aria-pressed={isSelected}
         className={`relative w-full text-left bg-p5-panel clip-angular-sm border-l-4 cursor-pointer transform transition-all duration-200 p-3 select-none focus:outline-none focus-visible:ring-2 focus-visible:ring-p5-red ${
            isSelected
               ? "border-p5-red-bright scale-105 shadow-[0_0_16px_rgba(230,0,43,0.35)]"
               : "border-p5-red hover:scale-105 hover:border-p5-red-bright"
         }`}
      >
         <div className="flex flex-col items-center">
            <div
               className={`w-16 h-16 rounded-full flex items-center justify-center text-xl font-bold text-white border-2 border-p5-white/10 shadow-md ${getBgColor(
                  confidant.id,
               )}`}
            >
               {confidant.icon ? (
                  <img src={confidant.icon} alt={confidant.name} className="w-full h-full rounded-full object-cover" />
               ) : (
                  getInitials(confidant.name)
               )}
            </div>
            <div className="mt-2 text-center">
               <p className="text-sm p5-heading text-p5-white">{confidant.shortName || confidant.name}</p>
               {confidant.arcana && <p className="text-xs text-p5-muted">{confidant.arcana}</p>}
            </div>
         </div>
      </button>
   );
};
