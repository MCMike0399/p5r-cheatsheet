import type { ReactNode } from "react";

interface SectionHeadingProps {
   children: ReactNode;
   className?: string;
   /** Optional entry count rendered as a muted badge beside the title. */
   count?: number;
}

/** Slanted, bold, uppercase P5R section heading. */
export const SectionHeading = ({ children, className = "", count }: SectionHeadingProps) => (
   <h2 className={`flex items-baseline gap-2 p5-heading text-xl text-p5-white mb-3 ${className}`}>
      <span className="text-p5-red">/</span>
      <span>{children}</span>
      {typeof count === "number" && (
         <span className="text-xs font-normal not-italic tracking-normal text-p5-muted tabular-nums">{count}</span>
      )}
   </h2>
);
