import type { Confidant } from "../../types";
import { getBgColor, getInitials } from "../../utils/confidant";

interface ConfidantCardProps {
   confidant: Confidant;
   onClick: (id: string) => void;
   isSelected: boolean;
}

export const ConfidantCard = ({ confidant, onClick, isSelected }: ConfidantCardProps) => {
   return (
      <div
         onClick={() => onClick(confidant.id)}
         className={`p-2 rounded-lg cursor-pointer transform transition-all duration-200 ${
            isSelected ? "scale-105 ring-2 ring-red-600 shadow-lg" : "hover:scale-105"
         }`}
      >
         <div className="flex flex-col items-center">
            <div
               className={`w-16 h-16 rounded-full flex items-center justify-center text-xl font-bold text-white ${getBgColor(
                  confidant.id
               )}`}
            >
               {confidant.icon ? (
                  <img src={confidant.icon} alt={confidant.name} className="w-full h-full rounded-full object-cover" />
               ) : (
                  getInitials(confidant.name)
               )}
            </div>
            <div className="mt-2 text-center">
               <p className="text-sm font-medium">{confidant.shortName || confidant.name}</p>
               {confidant.arcana && <p className="text-xs text-gray-400">{confidant.arcana}</p>}
            </div>
         </div>
      </div>
   );
};
