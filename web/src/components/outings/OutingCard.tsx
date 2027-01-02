import type { ReactNode } from "react";
import { Calendar, Gift, MapPin, Star, TriangleAlert, Users } from "lucide-react";
import { asParsed, bestOutingChoices, pointsFor, type Outing } from "@p5r/guide";
import { HighlightText } from "../../utils/highlight";
import { pointColor } from "../../utils/pointColor";
import { KIND_META } from "../../utils/outingKind";
import { Panel } from "../ui/Panel";

interface OutingCardProps {
   outing: Outing;
   arcanaMatch: boolean;
   highlightQuery?: string;
   /** Show whose outing this is — off inside a Confidant's own page. */
   showConfidant?: boolean;
}

const Chip = ({
   children,
   className = "",
   title,
}: {
   children: ReactNode;
   className?: string;
   title?: string;
}) => (
   <span title={title} className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-sm border text-[11px] ${className}`}>
      {children}
   </span>
);

export const OutingCard = ({ outing, arcanaMatch, highlightQuery, showConfidant }: OutingCardProps) => {
   const kind = KIND_META[outing.kind];
   const guests = outing.with ?? [];

   return (
      <Panel className="p-3">
         <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 mb-2">
            <h3 className="p5-heading text-base text-p5-white min-w-0">
               {showConfidant && <span className="text-p5-muted">{outing.confidant} · </span>}
               <HighlightText text={outing.title} query={highlightQuery} />
            </h3>
            <div className="flex flex-wrap items-center gap-1.5">
               <Chip className={kind.className}>{kind.label}</Chip>
               {outing.partial && (
                  <Chip
                     className="border-p5-muted/25 bg-p5-black/40 text-p5-muted"
                     title="Only the scoring answers are documented — anything else is worth 0"
                  >
                     Best answers only
                  </Chip>
               )}
               {outing.date && (
                  <Chip className="border-p5-red/40 bg-p5-red/10 text-p5-red-bright font-semibold">
                     <Calendar className="w-3 h-3" />
                     {outing.date}
                  </Chip>
               )}
               {outing.unverified && (
                  <Chip className="border-dashed border-amber-400/50 bg-amber-500/10 text-amber-300">
                     <TriangleAlert className="w-3 h-3" />
                     Unverified
                  </Chip>
               )}
            </div>
         </div>

         <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mb-2 text-[11px] text-p5-muted">
            {outing.location && (
               <span className="inline-flex items-center gap-1">
                  <MapPin className="w-3 h-3 text-p5-red" />
                  <HighlightText text={outing.location} query={highlightQuery} />
               </span>
            )}
            {outing.time && <span>{outing.time}</span>}
            {outing.invitedOn && <span>Invite arrives {outing.invitedOn}</span>}
            {guests.length > 0 && (
               <span className="inline-flex items-center gap-1 text-sky-300">
                  <Users className="w-3 h-3" />
                  with <HighlightText text={guests.join(", ")} query={highlightQuery} />
               </span>
            )}
         </div>

         {(!!outing.gift || !!outing.rewards?.length) && (
            <div className="flex flex-wrap gap-1.5 mb-2">
               {outing.gift && (
                  <Chip className="border-p5-red/40 bg-p5-red/15 text-p5-red-bright">
                     <Gift className="w-3 h-3" />
                     <HighlightText text={outing.gift} query={highlightQuery} />
                  </Chip>
               )}
               {outing.rewards?.map((reward) => (
                  <Chip key={reward} className="border-p5-muted/25 bg-p5-black/40 text-p5-muted">
                     <HighlightText text={reward} query={highlightQuery} />
                  </Chip>
               ))}
            </div>
         )}

         {outing.requires && outing.requires.length > 0 && (
            <p className="text-[11px] text-p5-muted mb-2">
               <span className="text-p5-red font-semibold uppercase mr-1">Requires:</span>
               <HighlightText text={outing.requires.join(" · ")} query={highlightQuery} />
            </p>
         )}

         {outing.note && <p className="text-[11px] text-p5-muted italic mb-2">{outing.note}</p>}

         {outing.prompts.length === 0 && (
            <p className="text-[11px] text-p5-muted">No dialogue choices documented for this scene.</p>
         )}

         {outing.prompts.map((prompt, index) => {
            const best = bestOutingChoices(prompt.choices, arcanaMatch);

            return (
               <div key={index} className="mt-2 pl-2 border-l-2 border-p5-red">
                  {(prompt.prompt || prompt.speaker) && (
                     <p className="text-sm text-p5-muted mb-1">
                        {prompt.speaker && <span className="text-p5-white font-semibold">{prompt.speaker}: </span>}
                        <HighlightText text={prompt.prompt ?? ""} query={highlightQuery} />
                     </p>
                  )}

                  {prompt.choices.map((choice, choiceIndex) => {
                     const parsed = asParsed(choice);
                     const shown = pointsFor(parsed, arcanaMatch);
                     const alternate = arcanaMatch ? choice.wo : choice.w;
                     const showAlternate = choice.wo !== null && alternate !== null && alternate !== shown;
                     const isBest = best.has(choiceIndex);

                     return (
                        <div
                           key={choiceIndex}
                           className={`flex items-baseline justify-between gap-3 py-1 pr-1 ${
                              isBest ? "pl-2 -ml-2 border-l-2 border-green-400 bg-green-400/5" : ""
                           }`}
                        >
                           <span className="text-sm text-p5-white min-w-0">
                              {isBest && (
                                 <Star
                                    className="inline w-3.5 h-3.5 mr-1 -mt-0.5 text-green-400 fill-green-400"
                                    aria-label="Best answer"
                                 />
                              )}
                              {typeof choice.index === "number" && (
                                 <span className="text-p5-muted tabular-nums mr-1">{choice.index}.</span>
                              )}
                              <HighlightText text={choice.text} query={highlightQuery} />
                              {choice.note && (
                                 <span className="ml-2 px-1.5 py-0.5 rounded border border-pink-400/30 bg-pink-500/15 text-pink-300 text-[10px] font-bold uppercase tracking-wide">
                                    {choice.note}
                                 </span>
                              )}
                              {choice.also &&
                                 Object.entries(choice.also).map(([name, withPoints]) => {
                                    const points = arcanaMatch ? withPoints : choice.alsoWo?.[name];
                                    return (
                                       <span
                                          key={name}
                                          title={
                                             points === undefined
                                                ? `Points without ${name}'s matching Persona are unknown; with one: +${withPoints}`
                                                : `This answer also gives ${name} +${points} ${arcanaMatch ? "with" : "without"} their matching Persona`
                                          }
                                          className="inline-flex ml-2 px-1.5 py-0.5 rounded border border-sky-400/30 bg-sky-500/10 text-sky-300 text-[10px] font-semibold"
                                       >
                                          {name} {points === undefined ? "?" : `+${points}`}
                                       </span>
                                    );
                                 })}
                           </span>

                           {shown !== null && (
                              <span className="shrink-0 tabular-nums">
                                 <span className={`font-bold ${pointColor(shown)}`}>+{shown}</span>
                                 {showAlternate && (
                                    <span className="ml-1.5 text-[11px] text-p5-muted">
                                       ({arcanaMatch ? "w/o" : "w/"} +{alternate})
                                    </span>
                                 )}
                              </span>
                           )}
                        </div>
                     );
                  })}
               </div>
            );
         })}
      </Panel>
   );
};
