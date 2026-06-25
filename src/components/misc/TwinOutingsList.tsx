import type { TwinOuting } from "../../types";
import { HighlightText } from "../../utils/highlight";
import { Panel } from "../ui/Panel";

interface TwinOutingsListProps {
   highlightQuery?: string;
   items?: TwinOuting[];
}

export const TwinOutingsList = ({ highlightQuery, items }: TwinOutingsListProps) => {
   const data = items || [];

   return (
      <div className="p5-rise space-y-2">
         {data.map((item, index) => (
            <Panel key={index} className="p-3">
               <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-1 mb-2">
                  <h3 className="p5-heading text-p5-white text-base">
                     <HighlightText text={item.location} query={highlightQuery} />
                  </h3>
                  <span className="text-sm text-p5-red-bright font-semibold shrink-0">{item.availableDate}</span>
               </div>

               {item.requirements !== "None" && (
                  <div className="text-sm text-p5-muted mb-2">
                     <span className="text-p5-red font-semibold uppercase text-xs mr-1">Requires:</span>
                     <HighlightText text={item.requirements} query={highlightQuery} />
                  </div>
               )}

               <div className="flex flex-wrap gap-1.5">
                  <span className="text-xs font-semibold text-p5-red uppercase self-center">Rewards:</span>
                  {item.rewards.map((reward, i) => (
                     <span
                        key={i}
                        className="text-xs px-2 py-0.5 bg-p5-red/20 text-p5-red-bright border border-p5-red/40 rounded-sm"
                     >
                        <HighlightText text={reward} query={highlightQuery} />
                     </span>
                  ))}
               </div>
            </Panel>
         ))}
      </div>
   );
};
