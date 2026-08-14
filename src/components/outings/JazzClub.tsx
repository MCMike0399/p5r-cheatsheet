import { Music } from "lucide-react";
import { jazzClubDrinks, jazzClubFutaba, jazzClubSkills } from "../../data/jazzClub";
import { Panel } from "../ui/Panel";

/**
 * The Jazz Club is the one outing where *who* you bring is the only choice —
 * there is no dialogue. What you get depends entirely on the date, so this is
 * a lookup table rather than an answer sheet.
 */
export const JazzClub = () => (
   <div className="space-y-3">
      <p className="text-sm text-p5-muted">
         Kichijoji, night, from Justice (Akechi) Rank 4. Whoever you bring keeps the bonus permanently and carries it
         into New Game+; skills learned here can be relearned at the Kanda church confessional.
      </p>

      <Panel className="p-3">
         <h3 className="p5-heading text-base text-p5-white mb-2">Drink of the day</h3>
         <ul className="space-y-1">
            {jazzClubDrinks.map(({ day, effect }) => (
               <li key={day} className="flex flex-wrap gap-x-2 text-sm">
                  <span className="w-24 shrink-0 font-semibold text-p5-red-bright">{day}</span>
                  <span className="text-p5-white min-w-0">{effect}</span>
               </li>
            ))}
         </ul>
      </Panel>

      <Panel className="p-3">
         <h3 className="p5-heading text-base text-p5-white mb-2 flex items-center gap-2">
            <Music className="w-4 h-4 text-p5-red" />
            Sunday skills
         </h3>
         <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-1.5">
            {jazzClubSkills.map(({ date, skill }) => (
               <div key={date} className="flex items-baseline gap-2 px-2 py-1 bg-p5-ink clip-angular-sm">
                  <span className="text-p5-red-bright font-semibold tabular-nums text-sm">{date}</span>
                  <span className="text-p5-white text-sm min-w-0 truncate">{skill}</span>
               </div>
            ))}
         </div>
         <p className="mt-3 text-xs text-p5-muted">Futaba never learns these — she gets Navigator boosts instead:</p>
         <ul className="mt-1 text-xs text-p5-muted list-disc list-inside">
            {jazzClubFutaba.map((entry) => (
               <li key={entry}>{entry}</li>
            ))}
         </ul>
      </Panel>
   </div>
);
