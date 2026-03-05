import type { TwinOuting } from "../../types";
import { HighlightText } from "../../utils/highlight";

interface TwinOutingsListProps {
   highlightQuery?: string;
   items?: TwinOuting[];
}

export const TwinOutingsList = ({ highlightQuery, items }: TwinOutingsListProps) => {
   const data = items || [];

   return (
      <div className="bg-black rounded-lg shadow-lg overflow-hidden">
         <div className="divide-y divide-gray-800">
            {data.map((item, index) => (
               <div key={index} className="p-3">
                  <div className="flex justify-between items-start mb-1">
                     <span className="font-medium text-gray-100">
                        <HighlightText text={item.location} query={highlightQuery} />
                     </span>
                     <span className="text-sm text-gray-400 ml-2 whitespace-nowrap">{item.availableDate}</span>
                  </div>
                  {item.requirements !== "None" && (
                     <div className="text-sm text-yellow-400 mb-1">{item.requirements}</div>
                  )}
                  <div className="flex flex-wrap gap-1">
                     {item.rewards.map((reward, i) => (
                        <span key={i} className="text-xs px-2 py-0.5 bg-red-900/50 text-red-400 rounded">
                           {reward}
                        </span>
                     ))}
                  </div>
               </div>
            ))}
         </div>
      </div>
   );
};
