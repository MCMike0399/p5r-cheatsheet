import { Search, Users, MessageSquare, BookOpen } from "lucide-react";

interface HomeScreenProps {
   setActiveTab: (tab: string) => void;
   focusSearch: () => void;
   dataCounts: { confidants: number; negotiations: number; crosswords: number };
}

const quickLinks = [
   { tab: "confidants", label: "Confidants", Icon: Users, countKey: "confidants" as const },
   { tab: "negotiations", label: "Negotiations", Icon: MessageSquare, countKey: "negotiations" as const },
   { tab: "misc", label: "Crosswords", Icon: BookOpen, countKey: "crosswords" as const },
];

export const HomeScreen = ({ setActiveTab, focusSearch, dataCounts }: HomeScreenProps) => {
   return (
      <div className="p-4 space-y-4">
         {/* Search prompt card */}
         <button
            onClick={focusSearch}
            className="w-full p-5 bg-gray-900 border border-gray-800 rounded-lg hover:border-red-600 transition-colors text-left clip-angular"
         >
            <div className="flex items-center gap-3">
               <div className="p-2 bg-red-600/20 rounded-lg">
                  <Search className="w-6 h-6 text-red-500" />
               </div>
               <div>
                  <p className="text-gray-100 font-semibold">Search the guide</p>
                  <p className="text-gray-400 text-sm">Find confidant responses, negotiations, crosswords...</p>
               </div>
            </div>
         </button>

         {/* Quick-link grid */}
         <div className="grid grid-cols-3 gap-3">
            {quickLinks.map(({ tab, label, Icon, countKey }) => (
               <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className="p-4 bg-gray-900 border border-gray-800 rounded-lg hover:border-red-600 hover:bg-gray-800 transition-colors clip-angular-sm"
               >
                  <Icon className="w-6 h-6 text-red-500 mb-2" />
                  <p className="text-gray-100 font-medium text-sm">{label}</p>
                  <p className="text-gray-500 text-xs mt-1">{dataCounts[countKey]}</p>
               </button>
            ))}
         </div>

         {/* Quick tips */}
         <div className="bg-gray-900 border border-gray-800 rounded-lg p-4 p5r-border-left">
            <h3 className="text-gray-100 font-semibold mb-3">Quick Tips</h3>
            <ul className="space-y-2 text-sm text-gray-300">
               <li className="flex items-start gap-2">
                  <span className="inline-block w-2 h-2 mt-1.5 rounded-full bg-green-500 shrink-0" />
                  <span><span className="text-green-400 font-medium">Green (+3)</span> = best response for confidant rank ups</span>
               </li>
               <li className="flex items-start gap-2">
                  <span className="inline-block w-2 h-2 mt-1.5 rounded-full bg-yellow-500 shrink-0" />
                  <span><span className="text-yellow-400 font-medium">Yellow (+2)</span> = decent response</span>
               </li>
               <li className="flex items-start gap-2">
                  <span className="inline-block w-2 h-2 mt-1.5 rounded-full bg-red-500 shrink-0" />
                  <span>Search works with just <span className="text-red-400 font-medium">2 characters</span></span>
               </li>
            </ul>
         </div>
      </div>
   );
};
