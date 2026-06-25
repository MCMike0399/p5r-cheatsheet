import { ChevronDown, ChevronUp } from "lucide-react";
import type { ConfidantResponse as ConfidantResponseType } from "../../types";
import { HighlightText } from "../../utils/highlight";

interface ConfidantResponseProps {
   response: ConfidantResponseType;
   isOpen: boolean;
   toggleResponse: () => void;
   highlightQuery?: string;
}

export const ConfidantResponse = ({ response, isOpen, toggleResponse, highlightQuery }: ConfidantResponseProps) => {
   const highlightValue = (value: string) => {
      const matches = value.match(/\+(\d+)$/);
      if (matches) {
         const points = matches[1];
         const text = value.replace(/\+\d+$/, "");

         let color: string;
         if (parseInt(points) === 3) color = "text-green-500";
         else if (parseInt(points) === 2) color = "text-yellow-400";
         else color = "text-p5-muted";

         return (
            <>
               <HighlightText text={text} query={highlightQuery} />{" "}
               <span className={`font-bold ${color}`}>+{points}</span>
            </>
         );
      }
      return <HighlightText text={value} query={highlightQuery} />;
   };

   return (
      <div className="mb-2">
         <div
            className="flex justify-between items-center p-3 bg-p5-ink clip-angular-sm cursor-pointer hover:bg-p5-panel transition-colors"
            onClick={toggleResponse}
         >
            <span className="font-medium text-p5-white">
               <HighlightText text={response.response} query={highlightQuery} />
            </span>
            {isOpen ? <ChevronUp className="w-5 h-5 text-p5-muted" /> : <ChevronDown className="w-5 h-5 text-p5-muted" />}
         </div>

         {isOpen && (
            <div className="mt-1 ml-4 pl-2 border-l-2 border-p5-red">
               {response.values.map((value, index) => (
                  <div key={index} className="py-1 text-p5-white">
                     {highlightValue(value)}
                  </div>
               ))}
            </div>
         )}
      </div>
   );
};
