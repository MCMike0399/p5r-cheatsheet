import { useState } from "react";
import type { CrosswordItem } from "../../types";
import { crosswordData } from "../../data/crosswords";
import { HighlightText } from "../../utils/highlight";
import { Panel } from "../ui/Panel";

interface CrosswordListProps {
   highlightQuery?: string;
   items?: CrosswordItem[];
}

export const CrosswordList = ({ highlightQuery, items }: CrosswordListProps) => {
   const [searchQuery, setSearchQuery] = useState("");

   const data = items || crosswordData;
   const query = searchQuery.toLowerCase();
   // Keep the puzzle's real position — answers always come in this fixed order,
   // so the number is how you find your place in-game.
   const rows = data
      .map((item, index) => ({ item, number: items ? crosswordData.indexOf(item) + 1 : index + 1 }))
      .filter(
         ({ item }) =>
            !query || item.clue.toLowerCase().includes(query) || item.answer.toLowerCase().includes(query)
      );

   return (
      <div className="p5-rise">
         {!items && (
            <div className="mb-3">
               <input
                  type="text"
                  placeholder="Filter crossword answers..."
                  className="w-full px-3 py-2 bg-p5-ink text-p5-white placeholder-p5-muted outline-none border border-p5-panel focus:border-p5-red clip-angular-sm transition-colors"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
               />
            </div>
         )}

         <Panel className="overflow-hidden">
            <table className="w-full border-collapse">
               <thead className="bg-p5-ink">
                  <tr>
                     <th className="p-3 text-right text-p5-muted p5-heading text-sm uppercase w-12">#</th>
                     <th className="p-3 text-left text-p5-white p5-heading text-sm uppercase">Clue</th>
                     <th className="p-3 text-left text-p5-red p5-heading text-sm uppercase w-1/3">Answer</th>
                  </tr>
               </thead>
               <tbody className="divide-y divide-p5-ink">
                  {rows.map(({ item, number }) => (
                     <tr key={`${number}-${item.answer}`} className="hover:bg-p5-ink/50 transition-colors">
                        <td className="p-3 text-right text-p5-muted tabular-nums text-sm">{number > 0 ? number : "—"}</td>
                        <td className="p-3 text-p5-white">
                           <HighlightText text={item.clue} query={highlightQuery} />
                        </td>
                        <td className="p-3 font-bold text-p5-red-bright">
                           <HighlightText text={item.answer} query={highlightQuery} />
                        </td>
                     </tr>
                  ))}
               </tbody>
            </table>
         </Panel>
      </div>
   );
};
