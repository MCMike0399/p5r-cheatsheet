/** Tailwind text colour for a point value — shared by rank and outing views. */
export const pointColor = (points: number | null): string => {
   if (points === null) return "text-p5-muted";
   if (points >= 3) return "text-green-400";
   if (points === 2) return "text-yellow-400";
   if (points === 1) return "text-yellow-600";
   return "text-p5-muted";
};
