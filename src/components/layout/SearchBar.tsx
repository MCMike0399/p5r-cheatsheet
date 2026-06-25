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
         <div className="sticky top-0 z-10 bg-p5-black px-3 pt-2 pb-1">
            <div className="flex items-center px-3 py-2 bg-p5-panel clip-angular-sm border border-p5-ink shadow focus-within:border-p5-red transition-colors duration-150">
               <Search className="w-5 h-5 text-p5-muted" />
               <input
                  ref={ref}
                  type="text"
                  value={searchText}
                  onChange={(e) => onSearchChange(e.target.value)}
                  placeholder="Search... (2+ characters)"
                  className="w-full px-3 py-1 ml-2 text-p5-white bg-transparent outline-none placeholder:text-p5-muted"
               />
               {searchText && (
                  <button onClick={onClear} className="text-p5-muted hover:text-p5-white transition-colors duration-150">
                     <X className="w-5 h-5" />
                  </button>
               )}
            </div>

            {hasResults && (
               <div className="flex gap-2 mt-1.5 px-1 text-xs">
                  {resultCounts.confidants > 0 && (
                     <span className="px-2 py-0.5 bg-p5-panel text-p5-white border-l-2 border-p5-red clip-angular-sm">
                        Confidants ({resultCounts.confidants})
                     </span>
                  )}
                  {resultCounts.negotiations > 0 && (
                     <span className="px-2 py-0.5 bg-p5-panel text-p5-white border-l-2 border-p5-red clip-angular-sm">
                        Negotiations ({resultCounts.negotiations})
                     </span>
                  )}
                  {resultCounts.crosswords > 0 && (
                     <span className="px-2 py-0.5 bg-p5-panel text-p5-white border-l-2 border-p5-red clip-angular-sm">
                        Crosswords ({resultCounts.crosswords})
                     </span>
                  )}
               </div>
            )}
         </div>
      );
   }
);
