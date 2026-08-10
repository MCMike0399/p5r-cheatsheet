import { ChevronDown, ChevronUp, Star, TriangleAlert } from "lucide-react";
import type { ConfidantResponse as ConfidantResponseType } from "../../types";
import { HighlightText } from "../../utils/highlight";
import { bestDiffers, bestIndices, parseResponse, pointsFor } from "../../utils/choice";

interface ConfidantResponseProps {
   response: ConfidantResponseType;
   isOpen: boolean;
   toggleResponse: () => void;
   highlightQuery?: string;
   /** Whether a matching-arcana Persona is assumed equipped (switches point column). */
   arcanaMatch: boolean;
}

const pointColor = (points: number | null): string => {
   if (points === null) return "text-p5-muted";
   if (points >= 3) return "text-green-400";
   if (points === 2) return "text-yellow-400";
   if (points === 1) return "text-yellow-600";
   return "text-p5-muted";
};

const tagClass = (tag: string): string => {
   if (tag.includes("ROMANCE")) return "bg-pink-500/15 text-pink-300 border-pink-400/30";
   if (tag.includes("PLATONIC") || tag.includes("FRIEND")) return "bg-sky-500/15 text-sky-300 border-sky-400/30";
   return "bg-p5-black/40 text-p5-muted border-p5-muted/25";
};

export const ConfidantResponse = ({
   response,
   isOpen,
   toggleResponse,
   highlightQuery,
   arcanaMatch,
}: ConfidantResponseProps) => {
   const choices = parseResponse(response);
   const best = bestIndices(choices, arcanaMatch);
   const diverges = bestDiffers(choices);

   return (
      <div className="mb-2">
         <button
            type="button"
            onClick={toggleResponse}
            aria-expanded={isOpen}
            className="w-full flex justify-between items-center gap-2 p-3 text-left bg-p5-ink clip-angular-sm cursor-pointer hover:bg-p5-panel transition-colors"
         >
            <span className="font-medium text-p5-white flex items-center gap-2 min-w-0">
               <HighlightText text={response.response} query={highlightQuery} />
               {diverges && (
                  <span
                     title="The best answer changes depending on whether a matching-arcana Persona is equipped"
                     className="inline-flex items-center gap-1 shrink-0 px-1.5 py-0.5 rounded border border-amber-400/40 bg-amber-500/10 text-amber-300 text-[10px] font-bold uppercase tracking-wide"
                  >
                     <TriangleAlert className="w-3 h-3" />
                     Varies
                  </span>
               )}
            </span>
            <span className="flex items-center gap-2 shrink-0">
               <span className="text-[11px] text-p5-muted tabular-nums">{choices.length}</span>
               {isOpen ? (
                  <ChevronUp className="w-5 h-5 text-p5-muted" />
               ) : (
                  <ChevronDown className="w-5 h-5 text-p5-muted" />
               )}
            </span>
         </button>

         {isOpen && (
            <div className="mt-1 ml-4 pl-2 border-l-2 border-p5-red">
               {choices.map((choice, index) => {
                  const shown = pointsFor(choice, arcanaMatch);
                  const alternate = arcanaMatch ? choice.wo : choice.points;
                  const showAlternate = choice.wo !== null && alternate !== null && alternate !== shown;
                  const isBest = best.has(index);

                  return (
                     <div
                        key={index}
                        className={`flex items-baseline justify-between gap-3 py-1.5 pr-2 ${
                           isBest ? "pl-2 -ml-2 border-l-2 border-green-400 bg-green-400/5" : ""
                        }`}
                     >
                        <span className="text-p5-white min-w-0">
                           {isBest && (
                              <Star
                                 className="inline w-3.5 h-3.5 mr-1 -mt-0.5 text-green-400 fill-green-400"
                                 aria-label="Best answer"
                              />
                           )}
                           <HighlightText text={choice.text} query={highlightQuery} />
                           {choice.tag && (
                              <span
                                 className={`ml-2 px-1.5 py-0.5 rounded border text-[10px] font-bold uppercase tracking-wide ${tagClass(
                                    choice.tag
                                 )}`}
                              >
                                 {choice.tag}
                              </span>
                           )}
                        </span>

                        {shown !== null && (
                           <span className="shrink-0 tabular-nums">
                              <span className={`font-bold ${pointColor(shown)}`}>+{shown}</span>
                              {showAlternate && (
                                 <span
                                    className="ml-1.5 text-[11px] text-p5-muted"
                                    title={
                                       arcanaMatch
                                          ? "Points without a matching-arcana Persona"
                                          : "Points with a matching-arcana Persona"
                                    }
                                 >
                                    ({arcanaMatch ? "w/o" : "w/"} +{alternate})
                                 </span>
                              )}
                           </span>
                        )}
                     </div>
                  );
               })}
            </div>
         )}
      </div>
   );
};
