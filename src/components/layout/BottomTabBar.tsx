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
      <nav className="fixed bottom-0 left-0 right-0 z-50 h-14 bg-p5-black border-t-2 border-p5-ink pb-[env(safe-area-inset-bottom)]">
         <div className="flex h-full max-w-screen-lg mx-auto">
            {tabs.map(({ id, label, Icon }) => {
               const isActive = activeTab === id;
               return (
                  <button
                     key={id}
                     onClick={() => handleTabClick(id)}
                     className={`flex-1 flex flex-col items-center justify-center gap-0.5 relative min-h-[48px] transition-colors duration-150 ${
                        isActive
                           ? "text-p5-white"
                           : "text-p5-muted hover:text-p5-white"
                     }`}
                  >
                     {isActive && (
                        <div className="absolute inset-x-2 top-0 h-1 bg-p5-red clip-angular-sm" />
                     )}
                     <Icon className={`w-5 h-5 ${isActive ? "text-p5-red" : ""}`} />
                     <span className="text-[10px] font-bold tracking-wide uppercase">{label}</span>
                  </button>
               );
            })}
         </div>
      </nav>
   );
};
