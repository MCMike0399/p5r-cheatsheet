import type { Confidant } from "../../types";
import { ConfidantCard } from "./ConfidantCard";

interface ConfidantGridProps {
   confidants: Confidant[];
   onSelectConfidant: (id: string) => void;
   selectedConfidantId: string | null;
}

export const ConfidantGrid = ({ confidants, onSelectConfidant, selectedConfidantId }: ConfidantGridProps) => {
   return (
      <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 xl:grid-cols-7 2xl:grid-cols-10 gap-3 sm:gap-4 p5-rise">
         {confidants.map((confidant) => (
            <ConfidantCard
               key={confidant.id}
               confidant={confidant}
               onClick={onSelectConfidant}
               isSelected={selectedConfidantId === confidant.id}
            />
         ))}
      </div>
   );
};
