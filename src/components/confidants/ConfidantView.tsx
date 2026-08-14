import { ArrowLeft, CalendarHeart, Star } from "lucide-react";
import type { Confidant } from "../../types";
import { ConfidantRank } from "./ConfidantRank";
import { Panel } from "../ui/Panel";
import { ArcanaToggle } from "../ui/ArcanaToggle";
import { SectionHeading } from "../ui/SectionHeading";
import { OutingCard } from "../outings/OutingCard";
import { usePersistedState } from "../../hooks/usePersistedState";
import { useData } from "../../context/DataContext";
import { byDate } from "../../utils/outing";

interface ConfidantViewProps {
   confidant: Confidant;
   onBack: () => void;
   highlightQuery?: string;
}

export const ConfidantView = ({ confidant, onBack, highlightQuery }: ConfidantViewProps) => {
   const [arcanaMatch, setArcanaMatch] = usePersistedState<boolean>("p5r.arcanaMatch", true);
   const { outingsFor } = useData();
   const outings = [...outingsFor(confidant.name)].sort(byDate);

   return (
      <Panel className="p-4 mb-4 p5-rise">
         <div className="flex flex-wrap justify-between items-center gap-3 mb-3">
            <div className="min-w-0">
               <h2 className="text-xl p5-heading text-p5-white">{confidant.name}</h2>
               {confidant.arcana && <p className="text-xs uppercase tracking-widest text-p5-muted">{confidant.arcana}</p>}
            </div>
            <div className="flex items-center gap-2">
               {outings.length > 0 && (
                  <a
                     href={`#outings-${confidant.id}`}
                     className="flex items-center gap-1.5 px-3 py-1.5 bg-p5-ink text-p5-white clip-angular-sm border-l-2 border-sky-400 hover:bg-sky-500/20 transition-colors text-sm"
                  >
                     <CalendarHeart className="w-4 h-4 text-sky-300" />
                     {outings.length} outings
                  </a>
               )}
               <button
                  onClick={onBack}
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-p5-ink text-p5-white clip-angular-sm border-l-2 border-p5-red hover:bg-p5-red hover:text-white transition-colors"
               >
                  <ArrowLeft className="w-4 h-4" />
                  Back to Grid
               </button>
            </div>
         </div>

         <div className="mb-4">
            <ArcanaToggle value={arcanaMatch} onChange={setArcanaMatch} />
         </div>

         <p className="flex flex-wrap items-center gap-x-3 gap-y-1 mb-4 text-xs text-p5-muted">
            <span className="inline-flex items-center gap-1">
               <Star className="w-3 h-3 text-green-400 fill-green-400" /> best answer
            </span>
            <span>
               <span className="text-green-400 font-bold">+3</span> /{" "}
               <span className="text-yellow-400 font-bold">+2</span> /{" "}
               <span className="text-p5-muted font-bold">+0</span> points gained
            </span>
            <span className="text-amber-300">“Varies” = best answer depends on the toggle above</span>
         </p>

         <div>
            {confidant.ranks.map((rank, index) => (
               <ConfidantRank key={index} rank={rank} highlightQuery={highlightQuery} arcanaMatch={arcanaMatch} />
            ))}
         </div>

         {outings.length > 0 && (
            <section className="mt-6 scroll-mt-16" id={`outings-${confidant.id}`}>
               <SectionHeading count={outings.length}>Outings &amp; Events</SectionHeading>
               <p className="text-xs text-p5-muted mb-2">
                  Hangout spots, SNS invitations and trips — separate from rank-up conversations, and the fastest
                  points in the game when several Confidants show up at once.
               </p>
               <div className="space-y-2">
                  {outings.map((outing) => (
                     <OutingCard
                        key={outing.id}
                        outing={outing}
                        arcanaMatch={arcanaMatch}
                        highlightQuery={highlightQuery}
                     />
                  ))}
               </div>
            </section>
         )}
      </Panel>
   );
};
