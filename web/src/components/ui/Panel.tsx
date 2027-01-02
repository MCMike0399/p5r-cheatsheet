import type { ReactNode } from "react";

interface PanelProps {
   children: ReactNode;
   className?: string;
   /** Angular P5R clipped corner (default true). */
   angular?: boolean;
   /** Red left-accent bar (default true). */
   accent?: boolean;
}

/**
 * Shared P5R surface primitive. Iteration-2 redesign packets may use this for
 * consistent panels, or compose tokens directly — either is fine.
 */
export const Panel = ({ children, className = "", angular = true, accent = true }: PanelProps) => (
   <div
      className={[
         "bg-p5-panel",
         accent ? "border-l-2 border-p5-red" : "",
         angular ? "clip-angular" : "rounded-md",
         className,
      ]
         .filter(Boolean)
         .join(" ")}
   >
      {children}
   </div>
);
