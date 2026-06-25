interface NegotiationFiltersProps {
   activeFilter: string;
   setActiveFilter: (filter: string) => void;
}

const filters = [
   { id: "all", label: "All" },
   { id: "gloomy", label: "Gloomy" },
   { id: "irritable", label: "Irritable" },
   { id: "timid", label: "Timid" },
   { id: "upbeat", label: "Upbeat" },
];

export const NegotiationFilters = ({ activeFilter, setActiveFilter }: NegotiationFiltersProps) => {
   return (
      <div className="mb-4 bg-p5-panel clip-angular border-l-2 border-p5-red p-4">
         <h3 className="p5-heading text-p5-white mb-3">
            <span className="text-p5-red">/</span> Filter by personality
         </h3>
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
      </div>
   );
};
