import { Home, Users, MessageSquare, BookOpen, Combine } from "lucide-react";

interface BottomTabBarProps {
   activeTab: string;
   setActiveTab: (tab: string) => void;
   clearSearch: () => void;
}

const tabs = [
   { id: "home", label: "Home", Icon: Home },
   { id: "confidants", label: "Confidants", Icon: Users },
   { id: "negotiations", label: "Negotiate", Icon: MessageSquare },
   { id: "fusion", label: "Fusion", Icon: Combine },
   { id: "misc", label: "Misc", Icon: BookOpen },
];

export const BottomTabBar = ({ activeTab, setActiveTab, clearSearch }: BottomTabBarProps) => {
   const handleTabClick = (tab: string) => {
      setActiveTab(tab);
      clearSearch();
   };

   return (
      <nav className="fixed bottom-0 left-0 right-0 z-50 h-14 bg-gray-950 border-t border-gray-800 pb-[env(safe-area-inset-bottom)]">
         <div className="flex h-full max-w-screen-lg mx-auto">
            {tabs.map(({ id, label, Icon }) => {
               const isActive = activeTab === id;
               return (
                  <button
                     key={id}
                     onClick={() => handleTabClick(id)}
                     className={`flex-1 flex flex-col items-center justify-center gap-0.5 relative ${
                        isActive ? "text-red-600" : "text-gray-500"
                     }`}
                  >
                     {isActive && <div className="absolute top-0 left-2 right-2 h-0.5 bg-red-600 rounded-b" />}
                     <Icon className="w-5 h-5" />
                     <span className="text-[10px] font-medium">{label}</span>
                  </button>
               );
            })}
         </div>
      </nav>
   );
};
