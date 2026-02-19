import type { Negotiation } from "../../types";
import { getResponseColor, stripEmoji } from "../../utils/negotiation";
import { HighlightText } from "../../utils/highlight";

interface NegotiationViewProps {
   negotiation: Negotiation;
   highlightQuery?: string;
}

export const NegotiationView = ({ negotiation, highlightQuery }: NegotiationViewProps) => {
   return (
      <div className="bg-black rounded-lg shadow-lg p-4 mb-4">
         <div className="bg-gray-800 p-3 rounded-lg mb-4">
            <h3 className="font-bold text-gray-100">
               <HighlightText text={negotiation.question} query={highlightQuery} />
            </h3>
         </div>

         {/* Desktop table */}
         <div className="hidden sm:block overflow-x-auto">
            <table className="w-full">
               <thead className="bg-gray-800">
                  <tr>
                     <th className="p-2 text-left text-gray-200">Answer</th>
                     <th className="p-2 text-center text-gray-200 w-20">Gloomy</th>
                     <th className="p-2 text-center text-gray-200 w-20">Irritable</th>
                     <th className="p-2 text-center text-gray-200 w-20">Timid</th>
                     <th className="p-2 text-center text-gray-200 w-20">Upbeat</th>
                  </tr>
               </thead>
               <tbody>
                  {negotiation.answers.map((answer, index) => (
                     <tr key={index} className="border-b border-gray-800">
                        <td className="p-2 text-gray-300">
                           <HighlightText text={answer.answer} query={highlightQuery} />
                        </td>
                        <td className={`p-2 text-center font-medium ${getResponseColor(answer.gloomy)}`}>
                           {stripEmoji(answer.gloomy)}
                        </td>
                        <td className={`p-2 text-center font-medium ${getResponseColor(answer.irritable)}`}>
                           {stripEmoji(answer.irritable)}
                        </td>
                        <td className={`p-2 text-center font-medium ${getResponseColor(answer.timid)}`}>
                           {stripEmoji(answer.timid)}
                        </td>
                        <td className={`p-2 text-center font-medium ${getResponseColor(answer.upbeat)}`}>
                           {stripEmoji(answer.upbeat)}
                        </td>
                     </tr>
                  ))}
               </tbody>
            </table>
         </div>

         {/* Mobile card layout */}
         <div className="sm:hidden space-y-3">
            {negotiation.answers.map((answer, index) => (
               <div key={index} className="bg-gray-900 p-3 rounded-lg border-l-3 border-red-600">
                  <p className="text-gray-200 font-medium mb-2">
                     <HighlightText text={answer.answer} query={highlightQuery} />
                  </p>
                  <div className="grid grid-cols-2 gap-1.5">
                     {(["gloomy", "irritable", "timid", "upbeat"] as const).map((personality) => {
                        const value = answer[personality];
                        const stripped = stripEmoji(value);
                        let pillClass: string;
                        if (value.includes("GOOD")) pillClass = "bg-green-500/20 text-green-400";
                        else if (value.includes("OK")) pillClass = "bg-yellow-500/20 text-yellow-400";
                        else if (value.includes("BAD")) pillClass = "bg-red-500/20 text-red-400";
                        else pillClass = "bg-gray-700/50 text-gray-400";

                        return (
                           <div key={personality} className={`px-2 py-1.5 rounded text-center ${pillClass}`}>
                              <div className="text-[10px] uppercase tracking-wider text-gray-500 mb-0.5">
                                 {personality}
                              </div>
                              <div className="text-xs font-medium">{stripped}</div>
                           </div>
                        );
                     })}
                  </div>
               </div>
            ))}
         </div>
      </div>
   );
};
