export const getResponseColor = (response: string): string => {
   if (response.includes("GOOD")) return "text-green-500";
   if (response.includes("OK")) return "text-yellow-500";
   if (response.includes("BAD")) return "text-red-500";
   return "text-gray-500";
};

export const stripEmoji = (text: string): string => {
   if (text === "-") return "-";
   return text.replace(/[\p{Emoji_Presentation}\p{Extended_Pictographic}]/gu, "").trim();
};
