import { Ghost } from "lucide-react";

interface NegotiationFiltersProps {
   activeFilter: string;
   setActiveFilter: (filter: string) => void;
   shadows: string[];
   activeShadow: string;
   setActiveShadow: (shadow: string) => void;
   resultCount: number;
   totalCount: number;
}

const filters = [
   { id: "all", label: "All" },
   { id: "gloomy", label: "Gloomy" },
   { id: "irritable", label: "Irritable" },
   { id: "timid", label: "Timid" },
   { id: "upbeat", label: "Upbeat" },
];

export const NegotiationFilters = ({
   activeFilter,
   setActiveFilter,
   shadows,
   activeShadow,
   setActiveShadow,
   resultCount,
   totalCount,
}: NegotiationFiltersProps) => {
   return (
      <div className="mb-4 bg-p5-panel clip-angular border-l-2 border-p5-red p-4">
         <div className="flex flex-wrap items-baseline justify-between gap-2 mb-3">
            <h3 className="p5-heading text-p5-white">
               <span className="text-p5-red">/</span> Filter by personality
            </h3>
            <span className="text-xs text-p5-muted tabular-nums">
               {resultCount} / {totalCount} questions
            </span>
         </div>

         <div className="flex flex-wrap gap-2">
            {filters.map(({ id, label }) => {
               const isActive = activeFilter === id;
               return (
                  <button
                     key={id}
                     onClick={() => setActiveFilter(id)}
                     className={[
                        "px-4 py-2 min-h-10 text-sm font-medium clip-angular-sm transition-opacity duration-150",
                        isActive
                           ? "bg-p5-red text-p5-white"
                           : "bg-p5-ink text-p5-muted hover:text-p5-white hover:opacity-80",
                     ].join(" ")}
                  >
                     {label}
                  </button>
               );
            })}
         </div>

         {/* Narrow to the shadow actually in front of you — the fastest way to find
             the right table mid-negotiation. */}
         <label className="flex flex-wrap items-center gap-2 mt-3">
            <span className="flex items-center gap-1.5 text-sm text-p5-muted">
               <Ghost className="w-4 h-4" />
               Shadow
            </span>
            <select
               value={activeShadow}
               onChange={(event) => setActiveShadow(event.target.value)}
               className="flex-1 min-w-[10rem] max-w-xs px-3 py-2 min-h-10 bg-p5-ink text-p5-white text-sm clip-angular-sm border border-p5-ink focus:border-p5-red outline-none"
            >
               <option value="all">All shadows</option>
               {shadows.map((shadow) => (
                  <option key={shadow} value={shadow}>
                     {shadow}
                  </option>
               ))}
            </select>
            {activeShadow !== "all" && (
               <button
                  onClick={() => setActiveShadow("all")}
                  className="px-3 py-2 min-h-10 text-sm bg-p5-ink text-p5-muted hover:text-p5-white clip-angular-sm transition-colors"
               >
                  Clear
               </button>
            )}
         </label>
      </div>
   );
};
