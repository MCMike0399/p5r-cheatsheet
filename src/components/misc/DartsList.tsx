import type { DartsAnswer } from "../../types";
import { HighlightText } from "../../utils/highlight";

interface DartsListProps {
   highlightQuery?: string;
   items?: DartsAnswer[];
}

export const DartsList = ({ highlightQuery, items }: DartsListProps) => {
   const data = items || [];

   return (
      <div className="bg-black rounded-lg shadow-lg overflow-hidden">
         <table className="w-full border-collapse">
            <thead className="bg-gray-800">
               <tr>
                  <th className="p-3 text-left text-gray-200">Character</th>
                  <th className="p-3 text-left text-gray-200">Best Encouragement</th>
               </tr>
            </thead>
            <tbody>
               {data.map((item, index) => (
                  <tr key={index} className="border-b border-gray-800">
                     <td className="p-3 text-gray-300 font-medium">
                        <HighlightText text={item.character} query={highlightQuery} />
                     </td>
                     <td className="p-3 font-bold text-green-500">
                        <HighlightText text={item.encouragement} query={highlightQuery} />
                     </td>
                  </tr>
               ))}
            </tbody>
         </table>
      </div>
   );
};
