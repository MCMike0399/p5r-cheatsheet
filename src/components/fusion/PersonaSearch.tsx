/**
 * SCAFFOLD — owned by Iteration-2 packet P-UI-SEARCH.
 *
 * FROZEN CONTRACT: call `onSelect(personaName)` when the user picks a persona.
 * This stub already works against the live engine (search is implemented); the
 * packet replaces the body with the full bold-P5R persona search (arcana filter,
 * keyboard nav, result styling) while keeping the `onSelect` contract + instant
 * (debounced, non-janky) search.
 */
import { useState } from "react";
import { useData } from "../../context/DataContext";

interface PersonaSearchProps {
   onSelect: (name: string) => void;
}

export const PersonaSearch = ({ onSelect }: PersonaSearchProps) => {
   const { fusion } = useData();
   const [q, setQ] = useState("");
   const results = q.trim().length >= 2 ? fusion.searchPersonas(q).slice(0, 40) : [];

   return (
      <div className="mb-4">
         <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={`Search ${fusion.allPersonas().length} personas…`}
            className="w-full bg-p5-ink text-p5-white px-3 py-2 outline-none border border-p5-panel focus:border-p5-red clip-angular-sm"
         />
         {results.length > 0 && (
            <div className="mt-2 border border-p5-panel">
               {results.map((p) => (
                  <button
                     key={p.name}
                     onClick={() => onSelect(p.name)}
                     className="flex justify-between w-full px-3 py-1.5 text-sm text-left hover:bg-p5-panel"
                  >
                     <span className="text-p5-white">{p.name}</span>
                     <span className="text-p5-muted">
                        {p.arcana} · Lv {p.level}
                     </span>
                  </button>
               ))}
            </div>
         )}
      </div>
   );
};
