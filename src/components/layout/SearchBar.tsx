import { forwardRef } from "react";
import { Search, X } from "lucide-react";

interface SearchBarProps {
   searchText: string;
   onSearchChange: (text: string) => void;
   onClear: () => void;
   resultCounts?: { confidants: number; negotiations: number; crosswords: number } | null;
}

export const SearchBar = forwardRef<HTMLInputElement, SearchBarProps>(
   ({ searchText, onSearchChange, onClear, resultCounts }, ref) => {
      const hasResults = resultCounts && (resultCounts.confidants > 0 || resultCounts.negotiations > 0 || resultCounts.crosswords > 0);

      return (
         <div className="sticky top-0 z-10 bg-black px-3 pt-2 pb-1">
            <div className="flex items-center px-3 py-2 bg-gray-800 rounded-lg shadow">
               <Search className="w-5 h-5 text-gray-400" />
               <input
                  ref={ref}
                  type="text"
                  value={searchText}
                  onChange={(e) => onSearchChange(e.target.value)}
                  placeholder="Search... (2+ characters)"
                  className="w-full px-3 py-1 ml-2 text-gray-200 bg-transparent outline-none"
               />
               {searchText && (
                  <button onClick={onClear} className="text-gray-400 hover:text-gray-200">
                     <X className="w-5 h-5" />
                  </button>
               )}
            </div>

            {hasResults && (
               <div className="flex gap-2 mt-1.5 px-1 text-xs">
                  {resultCounts.confidants > 0 && (
                     <span className="px-2 py-0.5 bg-gray-800 text-gray-300 rounded">
                        Confidants ({resultCounts.confidants})
                     </span>
                  )}
                  {resultCounts.negotiations > 0 && (
                     <span className="px-2 py-0.5 bg-gray-800 text-gray-300 rounded">
                        Negotiations ({resultCounts.negotiations})
                     </span>
                  )}
                  {resultCounts.crosswords > 0 && (
                     <span className="px-2 py-0.5 bg-gray-800 text-gray-300 rounded">
                        Crosswords ({resultCounts.crosswords})
                     </span>
                  )}
               </div>
            )}
         </div>
      );
   }
);
