import type { OutingKind } from "@p5r/guide";

/** Labels and Tailwind classes for outing kinds. The classes have to live in the PWA so Tailwind can see them. */
export const KIND_META: Record<OutingKind, { label: string; className: string }> = {
   invitation: { label: "Invitation", className: "border-sky-400/40 bg-sky-500/10 text-sky-300" },
   outing: { label: "Outing", className: "border-p5-red/50 bg-p5-red/15 text-p5-red-bright" },
   study: { label: "Study", className: "border-emerald-400/40 bg-emerald-500/10 text-emerald-300" },
   movie: { label: "Movie", className: "border-violet-400/40 bg-violet-500/10 text-violet-300" },
   leblanc: { label: "Leblanc", className: "border-amber-400/40 bg-amber-500/10 text-amber-300" },
   trip: { label: "Trip", className: "border-pink-400/40 bg-pink-500/10 text-pink-300" },
};
