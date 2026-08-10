import { ArrowLeft, Star } from "lucide-react";
import type { Confidant } from "../../types";
import { ConfidantRank } from "./ConfidantRank";
import { Panel } from "../ui/Panel";
import { usePersistedState } from "../../hooks/usePersistedState";

interface ConfidantViewProps {
   confidant: Confidant;
   onBack: () => void;
   highlightQuery?: string;
}

export const ConfidantView = ({ confidant, onBack, highlightQuery }: ConfidantViewProps) => {
   const [arcanaMatch, setArcanaMatch] = usePersistedState<boolean>("p5r.arcanaMatch", true);

   return (
      <Panel className="p-4 mb-4 p5-rise">
         <div className="flex flex-wrap justify-between items-center gap-3 mb-3">
            <div className="min-w-0">
               <h2 className="text-xl p5-heading text-p5-white">{confidant.name}</h2>
               {confidant.arcana && <p className="text-xs uppercase tracking-widest text-p5-muted">{confidant.arcana}</p>}
            </div>
            <button
               onClick={onBack}
               className="flex items-center gap-1.5 px-3 py-1.5 bg-p5-ink text-p5-white clip-angular-sm border-l-2 border-p5-red hover:bg-p5-red hover:text-white transition-colors"
            >
               <ArrowLeft className="w-4 h-4" />
               Back to Grid
            </button>
         </div>

         {/* Point-column switch. The dataset stores both the "with matching arcana
             Persona" and "without" values; picking the wrong one is the single most
             common reason a cheatsheet disagrees with what you see in-game. */}
         <div className="flex flex-wrap items-center justify-between gap-3 mb-4 p-3 bg-p5-ink clip-angular-sm">
            <div className="min-w-0">
               <p className="text-sm text-p5-white font-medium">Matching-arcana Persona equipped</p>
               <p className="text-xs text-p5-muted">
                  {arcanaMatch
                     ? "Showing boosted points. Turn off if you have no matching Persona."
                     : "Showing base points — no arcana bonus applied."}
               </p>
            </div>
            <button
               role="switch"
               aria-checked={arcanaMatch}
               onClick={() => setArcanaMatch(!arcanaMatch)}
               className={`relative w-14 h-7 shrink-0 rounded-full transition-colors duration-150 ${
                  arcanaMatch ? "bg-p5-red" : "bg-p5-panel border border-p5-muted/30"
               }`}
            >
               {/* left-0.5 is required, not decorative: a bare `absolute` would resolve
                   left:auto to the knob's static position, which a button's UA
                   text-align:center puts at the middle of the track. */}
               <span
                  className={`absolute top-0.5 left-0.5 w-6 h-6 rounded-full bg-p5-white transition-transform duration-150 ${
                     arcanaMatch ? "translate-x-7" : "translate-x-0"
                  }`}
               />
            </button>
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
      </Panel>
   );
};
