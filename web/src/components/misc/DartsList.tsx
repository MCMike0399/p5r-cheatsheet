import type { DartsAnswer } from "../../types";
import { HighlightText } from "../../utils/highlight";
import { Panel } from "../ui/Panel";

interface DartsListProps {
   highlightQuery?: string;
   items?: DartsAnswer[];
}

export const DartsList = ({ highlightQuery, items }: DartsListProps) => {
   const data = items || [];

   return (
      <div className="p5-rise">
         <Panel className="overflow-hidden">
            <table className="w-full border-collapse">
               <thead className="bg-p5-ink">
                  <tr>
                     <th className="p-3 text-left text-p5-white p5-heading text-sm uppercase">Character</th>
                     <th className="p-3 text-left text-p5-red p5-heading text-sm uppercase">Best Encouragement</th>
                  </tr>
               </thead>
               <tbody className="divide-y divide-p5-ink">
                  {data.map((item, index) => (
                     <tr key={index} className="hover:bg-p5-ink/50 transition-colors">
                        <td className="p-3 text-p5-white font-medium">
                           <HighlightText text={item.character} query={highlightQuery} />
                        </td>
                        <td className="p-3 font-bold text-p5-red-bright">
                           <HighlightText text={item.encouragement} query={highlightQuery} />
                        </td>
                     </tr>
                  ))}
               </tbody>
            </table>
         </Panel>
      </div>
   );
};
