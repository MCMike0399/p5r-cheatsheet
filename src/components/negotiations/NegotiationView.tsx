import type { Negotiation, NegotiationAnswer, Personality } from "../../types";
import { stripEmoji } from "../../utils/negotiation";
import { HighlightText } from "../../utils/highlight";

interface NegotiationViewProps {
   negotiation: Negotiation;
   highlightQuery?: string;
}

const personalities: Personality[] = ["gloomy", "irritable", "timid", "upbeat"];

const outcomeChipClass = (value: string): string => {
   if (value.includes("GOOD")) return "bg-green-500/10 text-green-400 border-green-500/30";
   if (value.includes("OK")) return "bg-yellow-500/10 text-yellow-400 border-yellow-500/30";
   if (value.includes("BAD")) return "bg-red-500/10 text-red-400 border-red-500/30";
   return "bg-p5-black/30 text-p5-muted border-p5-muted/20";
};

const isUnconfirmed = (answer: NegotiationAnswer, personality: Personality): boolean =>
   answer.unconfirmed?.includes(personality) ?? false;

const OutcomeChip = ({
   value,
   label,
   unconfirmed,
}: {
   value: string;
   label?: string;
   unconfirmed: boolean;
}) => (
   <div
      title={
         unconfirmed
            ? "Unverified for Royal — carried over from the original Persona 5 and may not match in-game"
            : undefined
      }
      className={`inline-flex w-full min-w-[3.5rem] flex-col items-center justify-center px-2 py-1 rounded border ${outcomeChipClass(
         value
      )} ${unconfirmed ? "border-dashed opacity-60" : ""}`}
   >
      {label && <span className="text-[10px] uppercase tracking-wider text-p5-muted mb-0.5">{label}</span>}
      <span className="text-xs font-bold">
         {stripEmoji(value)}
         {unconfirmed && <sup className="ml-0.5 text-amber-300">?</sup>}
      </span>
   </div>
);

export const NegotiationView = ({ negotiation, highlightQuery }: NegotiationViewProps) => {
   const hasUnconfirmed = negotiation.answers.some((answer) => (answer.unconfirmed?.length ?? 0) > 0);

   return (
      <div className="bg-p5-panel clip-angular border-l-2 border-p5-red p-4 mb-4">
         <div className="bg-p5-ink clip-angular-sm p-3 mb-3">
            <h3 className="p5-heading text-p5-white leading-snug">
               <span className="text-p5-red">//</span>{" "}
               <HighlightText text={negotiation.question} query={highlightQuery} />
            </h3>
         </div>

         {negotiation.shadows && negotiation.shadows.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5 mb-3">
               <span className="text-[10px] uppercase tracking-wider text-p5-muted">Asked by</span>
               {negotiation.shadows.map((shadow) => (
                  <span
                     key={shadow}
                     className="px-1.5 py-0.5 rounded border border-p5-muted/25 bg-p5-black/40 text-[11px] text-p5-muted"
                  >
                     <HighlightText text={shadow} query={highlightQuery} />
                  </span>
               ))}
            </div>
         )}

         {/* Desktop table */}
         <div className="hidden sm:block overflow-x-auto">
            <table className="w-full border-collapse">
               <thead className="bg-p5-ink">
                  <tr>
                     <th className="p-3 text-left p5-heading text-xs text-p5-muted uppercase">Answer</th>
                     {personalities.map((personality) => (
                        <th
                           key={personality}
                           className="p-3 text-center p5-heading text-xs text-p5-muted uppercase w-20"
                        >
                           {personality}
                        </th>
                     ))}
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
                              <OutcomeChip
                                 value={answer[personality]}
                                 unconfirmed={isUnconfirmed(answer, personality)}
                              />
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
                        <OutcomeChip
                           key={personality}
                           value={answer[personality]}
                           label={personality}
                           unconfirmed={isUnconfirmed(answer, personality)}
                        />
                     ))}
                  </div>
               </div>
            ))}
         </div>

         {hasUnconfirmed && (
            <p className="mt-3 text-[11px] text-p5-muted">
               <span className="text-amber-300 font-bold">?</span> = unverified for Royal (carried over from the
               original Persona 5) — treat these as a best guess.
            </p>
         )}
      </div>
   );
};
