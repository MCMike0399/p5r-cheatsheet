import { useState } from "react";
import { RefreshCw, X } from "lucide-react";
import { useVersionCheck } from "../../hooks/useVersionCheck";

/**
 * Offers the newer build when one lands. It sits above the bottom tab bar on
 * mobile so it never covers navigation, and is dismissible — a guide you are
 * reading mid-conversation should not nag.
 */
export const UpdateBanner = () => {
   const { latest, updateAvailable, applyUpdate } = useVersionCheck();
   const [dismissed, setDismissed] = useState<string | null>(null);
   const [applying, setApplying] = useState(false);

   if (!updateAvailable || dismissed === latest?.version) return null;

   return (
      <div className="fixed inset-x-3 bottom-16 lg:bottom-4 lg:left-auto lg:right-4 lg:w-96 z-50 p5-rise">
         <div className="flex items-center gap-3 p-3 bg-p5-panel border-l-4 border-p5-red clip-angular-sm shadow-lg">
            <RefreshCw className={`w-4 h-4 shrink-0 text-p5-red ${applying ? "animate-spin" : ""}`} />
            <div className="min-w-0 flex-1">
               <p className="text-sm text-p5-white font-semibold">New version available</p>
               <p className="text-xs text-p5-muted">v{latest?.version} — reload to get the latest data.</p>
            </div>
            <button
               onClick={() => {
                  setApplying(true);
                  void applyUpdate();
               }}
               className="shrink-0 px-3 py-1.5 bg-p5-red text-white text-xs font-bold uppercase tracking-wide clip-angular-sm hover:bg-p5-red-bright transition-colors"
            >
               Update
            </button>
            <button
               onClick={() => setDismissed(latest?.version ?? null)}
               aria-label="Dismiss"
               className="shrink-0 text-p5-muted hover:text-p5-white transition-colors"
            >
               <X className="w-4 h-4" />
            </button>
         </div>
      </div>
   );
};
