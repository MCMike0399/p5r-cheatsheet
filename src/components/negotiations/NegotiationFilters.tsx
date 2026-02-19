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
      <div className="mb-4 bg-gray-900 p-3 rounded-lg">
         <h3 className="text-white font-medium mb-2">Filter by personality type:</h3>
         <div className="flex flex-wrap gap-2">
            {filters.map(({ id, label }) => (
               <button
                  key={id}
                  onClick={() => setActiveFilter(id)}
                  className={`px-3 py-1 rounded ${activeFilter === id ? "bg-red-600 text-white" : "bg-gray-700 text-gray-300"}`}
               >
                  {label}
               </button>
            ))}
         </div>
      </div>
   );
};
