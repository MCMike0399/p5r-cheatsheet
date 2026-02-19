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
         else color = "text-gray-400";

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
            className="flex justify-between items-center p-2 bg-gray-800 rounded cursor-pointer hover:bg-gray-700"
            onClick={toggleResponse}
         >
            <span className="font-medium text-gray-200">
               <HighlightText text={response.response} query={highlightQuery} />
            </span>
            {isOpen ? <ChevronUp className="w-5 h-5 text-gray-400" /> : <ChevronDown className="w-5 h-5 text-gray-400" />}
         </div>

         {isOpen && (
            <div className="mt-1 ml-4 pl-2 border-l-2 border-red-600">
               {response.values.map((value, index) => (
                  <div key={index} className="py-1 text-gray-300">
                     {highlightValue(value)}
                  </div>
               ))}
            </div>
         )}
      </div>
   );
};
