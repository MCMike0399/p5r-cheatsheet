import type { Negotiation } from "../../types";
import { stripEmoji } from "../../utils/negotiation";
import { HighlightText } from "../../utils/highlight";

interface NegotiationViewProps {
   negotiation: Negotiation;
   highlightQuery?: string;
}

const personalities = ["gloomy", "irritable", "timid", "upbeat"] as const;

const outcomeChipClass = (value: string): string => {
   if (value.includes("GOOD")) return "bg-green-500/10 text-green-400 border-green-500/30";
   if (value.includes("OK")) return "bg-yellow-500/10 text-yellow-400 border-yellow-500/30";
   if (value.includes("BAD")) return "bg-red-500/10 text-red-400 border-red-500/30";
   return "bg-p5-black/30 text-p5-muted border-p5-muted/20";
};

const OutcomeChip = ({ value, label }: { value: string; label?: string }) => {
   const stripped = stripEmoji(value);
   return (
      <div
         className={`inline-flex w-full min-w-[3.5rem] flex-col items-center justify-center px-2 py-1 rounded border ${outcomeChipClass(value)}`}
      >
         {label && <span className="text-[10px] uppercase tracking-wider text-p5-muted mb-0.5">{label}</span>}
         <span className="text-xs font-bold">{stripped}</span>
      </div>
   );
};

export const NegotiationView = ({ negotiation, highlightQuery }: NegotiationViewProps) => {
   return (
      <div className="bg-p5-panel clip-angular border-l-2 border-p5-red p-4 mb-4">
         <div className="bg-p5-ink clip-angular-sm p-3 mb-4">
            <h3 className="p5-heading text-p5-white leading-snug">
               <span className="text-p5-red">//</span>{" "}
               <HighlightText text={negotiation.question} query={highlightQuery} />
            </h3>
         </div>

         {/* Desktop table */}
         <div className="hidden sm:block overflow-x-auto">
            <table className="w-full border-collapse">
               <thead className="bg-p5-ink">
                  <tr>
                     <th className="p-3 text-left p5-heading text-xs text-p5-muted uppercase">Answer</th>
                     <th className="p-3 text-center p5-heading text-xs text-p5-muted uppercase w-20">Gloomy</th>
                     <th className="p-3 text-center p5-heading text-xs text-p5-muted uppercase w-20">Irritable</th>
                     <th className="p-3 text-center p5-heading text-xs text-p5-muted uppercase w-20">Timid</th>
                     <th className="p-3 text-center p5-heading text-xs text-p5-muted uppercase w-20">Upbeat</th>
                  </tr>
               </thead>
               <tbody>
                  {negotiation.answers.map((answer, index) => (
                     <tr key={index} className="border-b border-p5-ink last:border-b-0">
                        <td className="p-3 text-p5-white">
                           <HighlightText text={answer.answer} query={highlightQuery} />
                        </td>
                        {personalities.map((personality) => (
                           <td key={personality} className="p-3 text-center">
                              <OutcomeChip value={answer[personality]} />
                           </td>
                        ))}
                     </tr>
                  ))}
               </tbody>
            </table>
         </div>

         {/* Mobile card layout */}
         <div className="sm:hidden space-y-3">
            {negotiation.answers.map((answer, index) => (
               <div key={index} className="bg-p5-ink clip-angular-sm border-l-2 border-p5-red p-3">
                  <p className="text-p5-white font-medium mb-3">
                     <HighlightText text={answer.answer} query={highlightQuery} />
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                     {personalities.map((personality) => (
                        <OutcomeChip key={personality} value={answer[personality]} label={personality} />
                     ))}
                  </div>
               </div>
            ))}
         </div>
      </div>
   );
};
