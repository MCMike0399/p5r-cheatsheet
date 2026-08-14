import { forwardRef } from "react";
import { Search, X } from "lucide-react";

interface SearchBarProps {
   searchText: string;
   onSearchChange: (text: string) => void;
   onClear: () => void;
   resultCounts?: { confidants: number; outings: number; negotiations: number; crosswords: number } | null;
}

export const SearchBar = forwardRef<HTMLInputElement, SearchBarProps>(
   ({ searchText, onSearchChange, onClear, resultCounts }, ref) => {
      const chips = resultCounts
         ? ([
              ["Confidants", resultCounts.confidants],
              ["Outings", resultCounts.outings],
              ["Negotiations", resultCounts.negotiations],
              ["Crosswords", resultCounts.crosswords],
           ] as const).filter(([, count]) => count > 0)
         : [];

      return (
         <div className="sticky top-0 z-30 bg-p5-black/95 backdrop-blur-sm px-3 pt-2 pb-1">
            <div className="flex items-center px-3 py-2 bg-p5-panel clip-angular-sm border border-p5-ink shadow focus-within:border-p5-red transition-colors duration-150">
               <Search className="w-5 h-5 text-p5-muted shrink-0" />
               <input
                  ref={ref}
                  type="text"
                  value={searchText}
                  onChange={(e) => onSearchChange(e.target.value)}
                  placeholder="Search confidants, shadows, answers... (2+ characters)"
                  aria-label="Search the guide"
                  className="w-full px-3 py-1 ml-2 text-p5-white bg-transparent outline-none placeholder:text-p5-muted"
               />
               {searchText ? (
                  <button
                     onClick={onClear}
                     aria-label="Clear search"
                     className="text-p5-muted hover:text-p5-white transition-colors duration-150"
                  >
                     <X className="w-5 h-5" />
                  </button>
               ) : (
                  <kbd className="hidden lg:block shrink-0 text-[10px] font-mono px-1.5 py-0.5 rounded border border-p5-muted/25 text-p5-muted">
                     ⌘K
                  </kbd>
               )}
            </div>

            {chips.length > 0 && (
               <div className="flex flex-wrap gap-2 mt-1.5 px-1 text-xs">
                  {chips.map(([label, count]) => (
                     <span
                        key={label}
                        className="px-2 py-0.5 bg-p5-panel text-p5-white border-l-2 border-p5-red clip-angular-sm"
                     >
                        {label} ({count})
                     </span>
                  ))}
               </div>
            )}
         </div>
      );
   }
);

SearchBar.displayName = "SearchBar";
