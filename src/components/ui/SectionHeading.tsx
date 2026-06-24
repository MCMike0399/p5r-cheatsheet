import type { ReactNode } from "react";

interface SectionHeadingProps {
   children: ReactNode;
   className?: string;
}

/** Slanted, bold, uppercase P5R section heading. */
export const SectionHeading = ({ children, className = "" }: SectionHeadingProps) => (
   <h2 className={`p5-heading text-xl text-p5-white ${className}`}>{children}</h2>
);
