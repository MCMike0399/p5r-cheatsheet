/**
 * Persona search UI — Iteration-2 packet P-UI-SEARCH.
 *
 * FROZEN CONTRACT: call `onSelect(personaName)` when the user picks a persona.
 * Reads the engine via `useData().fusion` and styles everything with the bold
 * P5R tokens from the substrate.
 */
import { useCallback, useMemo, useState } from "react";
import { useData } from "../../context/DataContext";
import { useSearch } from "../../hooks/useSearch";
import { Panel } from "../ui/Panel";
import type { Arcana, Persona } from "../../types/fusion";

interface PersonaSearchProps {
   onSelect: (name: string) => void;
}

const RESULT_CAP = 50;

const obtainabilityHint = (p: Persona): string | undefined => {
   if (p.dlc) return "DLC";
   if (p.treasure) return "Treasure";
   if (p.special) return "Special";
   return undefined;
};

export const PersonaSearch = ({ onSelect }: PersonaSearchProps) => {
   const { fusion } = useData();
   const { searchText, debouncedText, setSearchText } = useSearch(150);
   const [selectedArcana, setSelectedArcana] = useState<Arcana[]>([]);

   const arcanas = useMemo(() => fusion.arcanaList(), [fusion]);
   const queryReady = debouncedText.trim().length >= 2;

   const results = useMemo(() => {
      let list: Persona[] = [];
      if (queryReady) {
         list = fusion.searchPersonas(debouncedText);
      } else if (selectedArcana.length > 0) {
         list = fusion.allPersonas().slice();
      }
      if (selectedArcana.length > 0) {
         list = list.filter((p) => selectedArcana.includes(p.arcana));
      }
      list.sort((a, b) => a.level - b.level || a.name.localeCompare(b.name));
      return list.slice(0, RESULT_CAP);
   }, [debouncedText, fusion, queryReady, selectedArcana]);

   const toggleArcana = useCallback((arcana: Arcana) => {
      setSelectedArcana((prev) =>
         prev.includes(arcana) ? prev.filter((a) => a !== arcana) : [...prev, arcana]
      );
   }, []);

   const clearFilters = useCallback(() => {
      setSearchText("");
      setSelectedArcana([]);
   }, [setSearchText]);

   const handleSelect = useCallback(
      (name: string) => {
         onSelect(name);
         setSearchText("");
         setSelectedArcana([]);
      },
      [onSelect, setSearchText]
   );

   const total = fusion.allPersonas().length;
   const hasFilters = searchText.trim().length > 0 || selectedArcana.length > 0;

   return (
      <div className="mb-4 space-y-3">
         <div className="flex items-center justify-between">
            <h2 className="p5-heading text-p5-white text-lg">Persona Search</h2>
            {hasFilters && (
               <button
                  onClick={clearFilters}
                  className="text-xs text-p5-muted hover:text-p5-red transition-colors"
               >
                  Clear
               </button>
            )}
         </div>

         <input
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            placeholder={`Search ${total} personas by name or arcana…`}
            className="w-full bg-p5-ink text-p5-white px-3 py-2 outline-none border border-p5-panel focus:border-p5-red clip-angular-sm placeholder:text-p5-muted"
            aria-label="Search personas"
         />

         <div className="flex flex-wrap gap-2" role="group" aria-label="Arcana filter">
            {arcanas.map((arcana) => {
               const active = selectedArcana.includes(arcana);
               return (
                  <button
                     key={arcana}
                     onClick={() => toggleArcana(arcana)}
                     aria-pressed={active}
                     className={[
                        "px-2 py-1 text-xs font-semibold uppercase tracking-wide border clip-angular-sm transition-colors",
                        active
                           ? "bg-p5-red text-p5-white border-p5-red"
                           : "bg-p5-panel text-p5-muted border-p5-panel hover:border-p5-red hover:text-p5-white",
                     ].join(" ")}
                  >
                     {arcana}
                  </button>
               );
            })}
         </div>

         {(queryReady || selectedArcana.length > 0) && (
            <Panel angular accent={false} className="overflow-hidden">
               <div className="px-3 py-2 text-xs text-p5-muted border-b border-p5-black">
                  {results.length === RESULT_CAP ? `${RESULT_CAP}+ results` : `${results.length} result${results.length === 1 ? "" : "s"}`}
               </div>
               <div className="max-h-72 overflow-y-auto">
                  {results.length === 0 ? (
                     <div className="px-3 py-4 text-sm text-p5-muted">No personas match.</div>
                  ) : (
                     results.map((p) => {
                        const hint = obtainabilityHint(p);
                        return (
                           <button
                              key={p.name}
                              onClick={() => handleSelect(p.name)}
                              className="flex items-center justify-between w-full px-3 py-2 text-left border-b border-p5-black last:border-b-0 hover:bg-p5-red hover:text-p5-white transition-colors group"
                           >
                              <div className="flex items-center gap-2 min-w-0">
                                 <span className="text-sm font-semibold truncate">{p.name}</span>
                                 {hint && (
                                    <span className="text-[10px] px-1.5 py-0.5 bg-p5-black text-p5-red group-hover:bg-p5-white group-hover:text-p5-red uppercase">
                                       {hint}
                                    </span>
                                 )}
                              </div>
                              <span className="text-xs text-p5-muted group-hover:text-p5-white whitespace-nowrap ml-2">
                                 {p.arcana} · Lv {p.level}
                              </span>
                           </button>
                        );
                     })
                  )}
               </div>
            </Panel>
         )}
      </div>
   );
};
