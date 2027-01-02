import { Search, Users, MessageSquare, BookOpen, CalendarHeart, Combine } from "lucide-react";
import { APP_VERSION } from "../../version";

interface HomeScreenProps {
   setActiveTab: (tab: string) => void;
   focusSearch: () => void;
   dataCounts: { confidants: number; outings: number; negotiations: number; crosswords: number; fusion?: number };
}

const quickLinks = [
   { tab: "confidants", label: "Confidants", Icon: Users, countKey: "confidants" as const },
   { tab: "outings", label: "Outings", Icon: CalendarHeart, countKey: "outings" as const },
   { tab: "negotiations", label: "Negotiate", Icon: MessageSquare, countKey: "negotiations" as const },
   { tab: "fusion", label: "Fusion", Icon: Combine, countKey: "fusion" as const },
   { tab: "misc", label: "Misc", Icon: BookOpen, countKey: "crosswords" as const },
];

export const HomeScreen = ({ setActiveTab, focusSearch, dataCounts }: HomeScreenProps) => {
   return (
      <div className="p-4 space-y-5 p5-rise">
         {/* Title block */}
         <header className="border-l-4 border-p5-red pl-3">
            <h1 className="p5-heading text-3xl text-p5-white">
               <span className="text-p5-red">P5R</span> Cheatsheet
            </h1>
            <p className="text-p5-muted text-sm mt-1">
               Phantom Thieves field guide <span className="text-p5-muted/60 tabular-nums">· v{APP_VERSION}</span>
            </p>
         </header>

         {/* Search prompt card */}
         <button
            onClick={focusSearch}
            className="group w-full p-5 bg-p5-panel border-l-4 border-p5-red clip-angular text-left transition-colors hover:bg-p5-ink"
         >
            <div className="flex items-center gap-4">
               <div className="p-2.5 bg-p5-red/10">
                  <Search className="w-6 h-6 text-p5-red" />
               </div>
               <div>
                  <p className="text-p5-white font-semibold">Search the guide</p>
                  <p className="text-p5-muted text-sm">Find confidants, negotiations, crosswords, personas...</p>
               </div>
            </div>
         </button>

         {/* Quick-link grid */}
         <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
            {quickLinks.map(({ tab, label, Icon, countKey }) => {
               const count = dataCounts[countKey];
               return (
                  <button
                     key={tab}
                     onClick={() => setActiveTab(tab)}
                     className="p-4 bg-p5-panel border-l-4 border-p5-red clip-angular-sm text-left transition-colors hover:bg-p5-ink focus:outline-none focus:ring-2 focus:ring-p5-red/50"
                  >
                     <Icon className="w-6 h-6 text-p5-red mb-3" />
                     <p className="text-p5-white font-semibold text-sm">{label}</p>
                     <p className="text-p5-muted text-xs mt-1">{typeof count === "number" ? `${count} entries` : "—"}</p>
                  </button>
               );
            })}
         </div>

         {/* Quick tips */}
         <div className="bg-p5-panel border-l-4 border-p5-red clip-angular-sm p-4">
            <h2 className="p5-heading text-lg text-p5-white mb-3">Quick Tips</h2>
            <ul className="space-y-2 text-sm text-p5-muted">
               <li className="flex items-start gap-2">
                  <span className="inline-block w-2 h-2 mt-1.5 rounded-full bg-green-500 shrink-0" />
                  <span>
                     <span className="text-green-400 font-medium">Green (+3)</span> = best confidant response
                  </span>
               </li>
               <li className="flex items-start gap-2">
                  <span className="inline-block w-2 h-2 mt-1.5 rounded-full bg-yellow-500 shrink-0" />
                  <span>
                     <span className="text-yellow-400 font-medium">Yellow (+2)</span> = decent response
                  </span>
               </li>
               <li className="flex items-start gap-2">
                  <span className="inline-block w-2 h-2 mt-1.5 rounded-full bg-p5-red shrink-0" />
                  <span>
                     Search works with just <span className="text-p5-red font-medium">2 characters</span>
                  </span>
               </li>
            </ul>
         </div>
      </div>
   );
};
