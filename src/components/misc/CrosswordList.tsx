import { useState } from "react";
import type { CrosswordItem } from "../../types";
import { crosswordData } from "../../data/crosswords";
import { HighlightText } from "../../utils/highlight";

interface CrosswordListProps {
   highlightQuery?: string;
   items?: CrosswordItem[];
}

export const CrosswordList = ({ highlightQuery, items }: CrosswordListProps) => {
   const [searchQuery, setSearchQuery] = useState("");

   const data = items || crosswordData;
   const filteredData = searchQuery
      ? data.filter(
           (item) =>
              item.clue.toLowerCase().includes(searchQuery.toLowerCase()) ||
              item.answer.toLowerCase().includes(searchQuery.toLowerCase())
        )
      : data;

   return (
      <div className="p-3">
         {!items && (
            <div className="mb-4 bg-gray-900 p-3 rounded-lg">
               <input
                  type="text"
                  placeholder="Filter crossword answers..."
                  className="w-full px-3 py-2 bg-gray-800 text-white rounded"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
               />
            </div>
         )}

         <div className="bg-black rounded-lg shadow-lg overflow-hidden">
            <table className="w-full border-collapse">
               <thead className="bg-gray-800">
                  <tr>
                     <th className="p-3 text-left text-gray-200">Clue</th>
                     <th className="p-3 text-left text-gray-200 w-1/3">Answer</th>
                  </tr>
               </thead>
               <tbody>
                  {filteredData.map((item, index) => (
                     <tr key={index} className="border-b border-gray-800">
                        <td className="p-3 text-gray-300">
                           <HighlightText text={item.clue} query={highlightQuery} />
                        </td>
                        <td className="p-3 font-bold text-red-500">
                           <HighlightText text={item.answer} query={highlightQuery} />
                        </td>
                     </tr>
                  ))}
               </tbody>
            </table>
         </div>
      </div>
   );
};
