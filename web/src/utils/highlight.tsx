import type { ReactNode } from "react";

interface HighlightTextProps {
   text: string;
   query?: string;
}

export const HighlightText = ({ text, query }: HighlightTextProps): ReactNode => {
   if (!query || query.length < 2) return text;

   const regex = new RegExp(`(${query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")})`, "gi");
   const parts = text.split(regex);

   if (parts.length === 1) return text;

   return (
      <>
         {parts.map((part, i) =>
            regex.test(part) ? (
               <mark key={i} className="bg-red-600/30 text-inherit rounded px-0.5">
                  {part}
               </mark>
            ) : (
               part
            ),
         )}
      </>
   );
};
