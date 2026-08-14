interface ArcanaToggleProps {
   value: boolean;
   onChange: (next: boolean) => void;
}

/**
 * Point-column switch. The dataset stores both the "with matching arcana Persona"
 * and "without" values; picking the wrong one is the single most common reason a
 * cheatsheet disagrees with what you see in-game.
 */
export const ArcanaToggle = ({ value, onChange }: ArcanaToggleProps) => (
   <div className="flex flex-wrap items-center justify-between gap-3 p-3 bg-p5-ink clip-angular-sm">
      <div className="min-w-0">
         <p className="text-sm text-p5-white font-medium">Matching-arcana Persona equipped</p>
         <p className="text-xs text-p5-muted">
            {value
               ? "Showing boosted points. Turn off if you have no matching Persona."
               : "Showing base points — no arcana bonus applied."}
         </p>
      </div>
      <button
         role="switch"
         aria-checked={value}
         aria-label="Matching-arcana Persona equipped"
         onClick={() => onChange(!value)}
         className={`relative w-14 h-7 shrink-0 rounded-full transition-colors duration-150 ${
            value ? "bg-p5-red" : "bg-p5-panel border border-p5-muted/30"
         }`}
      >
         {/* left-0.5 is required, not decorative: a bare `absolute` would resolve
             left:auto to the knob's static position, which a button's UA
             text-align:center puts at the middle of the track. */}
         <span
            className={`absolute top-0.5 left-0.5 w-6 h-6 rounded-full bg-p5-white transition-transform duration-150 ${
               value ? "translate-x-7" : "translate-x-0"
            }`}
         />
      </button>
   </div>
);
