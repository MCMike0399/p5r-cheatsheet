import { TABS } from "./tabs";
import { APP_VERSION } from "../../version";

interface SideNavProps {
   activeTab: string;
   setActiveTab: (tab: string) => void;
   clearSearch: () => void;
}

/**
 * Desktop navigation. A bottom tab bar wastes the horizontal space a browser
 * window has, so from `lg` up the nav moves into a persistent rail and the
 * bottom bar is hidden.
 */
export const SideNav = ({ activeTab, setActiveTab, clearSearch }: SideNavProps) => {
   const handleClick = (tab: string) => {
      setActiveTab(tab);
      clearSearch();
   };

   return (
      <nav className="hidden lg:flex flex-col shrink-0 w-56 h-screen sticky top-0 border-r-2 border-p5-ink bg-p5-black">
         <div className="px-4 py-4 border-b-2 border-p5-red">
            <h1 className="p5-heading text-2xl text-p5-red">
               P5R <span className="text-p5-white">Guide</span>
            </h1>
            <p className="text-[11px] text-p5-muted mt-0.5">Phantom Thieves field guide</p>
         </div>

         <ul className="flex-1 p-2 space-y-1">
            {TABS.map(({ id, longLabel, Icon }, index) => {
               const isActive = activeTab === id;
               return (
                  <li key={id}>
                     <button
                        onClick={() => handleClick(id)}
                        aria-current={isActive ? "page" : undefined}
                        className={`group w-full flex items-center gap-3 px-3 py-2.5 clip-angular-sm text-left transition-colors duration-150 ${
                           isActive
                              ? "bg-p5-red text-p5-white"
                              : "text-p5-muted hover:bg-p5-ink hover:text-p5-white"
                        }`}
                     >
                        <Icon className={`w-5 h-5 shrink-0 ${isActive ? "text-p5-white" : "text-p5-red"}`} />
                        <span className="font-semibold text-sm truncate">{longLabel}</span>
                        <kbd
                           className={`ml-auto text-[10px] font-mono px-1.5 py-0.5 rounded border ${
                              isActive
                                 ? "border-p5-white/40 text-p5-white/70"
                                 : "border-p5-muted/25 text-p5-muted/70 group-hover:border-p5-muted/50"
                           }`}
                        >
                           {index + 1}
                        </kbd>
                     </button>
                  </li>
               );
            })}
         </ul>

         <div className="p-3 border-t border-p5-ink text-[11px] text-p5-muted space-y-1">
            <p>
               <kbd className="font-mono px-1 py-0.5 rounded border border-p5-muted/25">⌘K</kbd> search
            </p>
            <p>
               <kbd className="font-mono px-1 py-0.5 rounded border border-p5-muted/25">Esc</kbd> clear / back
            </p>
            <p className="pt-1 text-p5-muted/60 tabular-nums">v{APP_VERSION}</p>
         </div>
      </nav>
   );
};
