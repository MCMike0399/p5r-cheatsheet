import { useMemo, useState, type ReactNode } from "react";
import { Info } from "lucide-react";
import { useData } from "../../context/DataContext";
import { usePersistedState } from "../../hooks/usePersistedState";
import { byDate, KIND_ORDER, type Outing, type OutingKind } from "@p5r/guide";
import { KIND_META } from "../../utils/outingKind";
import { SectionHeading } from "../ui/SectionHeading";
import { Panel } from "../ui/Panel";
import { ArcanaToggle } from "../ui/ArcanaToggle";
import { OutingCard } from "./OutingCard";
import { JazzClub } from "./JazzClub";

type View = "calendar" | "confidant" | "jazz";

const VIEWS: { id: View; label: string }[] = [
   { id: "calendar", label: "Calendar" },
   { id: "confidant", label: "By confidant" },
   { id: "jazz", label: "Jazz Club" },
];

const Pill = ({
   active,
   onClick,
   children,
}: {
   active: boolean;
   onClick: () => void;
   children: ReactNode;
}) => (
   <button
      onClick={onClick}
      aria-pressed={active}
      className={`px-3 py-1.5 text-xs font-semibold uppercase tracking-wide clip-angular-sm transition-colors ${
         active ? "bg-p5-red text-white" : "bg-p5-ink text-p5-muted hover:text-p5-white"
      }`}
   >
      {children}
   </button>
);

export const OutingsScreen = () => {
   const { outings, confidants } = useData();
   const [view, setView] = useState<View>("calendar");
   const [kinds, setKinds] = useState<Set<OutingKind>>(new Set());
   const [arcanaMatch, setArcanaMatch] = usePersistedState<boolean>("p5r.arcanaMatch", true);

   const shown = useMemo(
      () => (kinds.size === 0 ? outings : outings.filter((outing) => kinds.has(outing.kind))),
      [outings, kinds]
   );

   const dated = useMemo(() => shown.filter((outing) => outing.date).sort(byDate), [shown]);
   const anytime = useMemo(() => shown.filter((outing) => !outing.date), [shown]);

   const grouped = useMemo(() => {
      const map = new Map<string, Outing[]>();
      shown.forEach((outing) => {
         const list = map.get(outing.confidant) ?? [];
         list.push(outing);
         map.set(outing.confidant, list);
      });
      return confidants
         .map((confidant) => ({ confidant, items: map.get(confidant.name) ?? [] }))
         .filter((entry) => entry.items.length > 0);
   }, [shown, confidants]);

   const toggleKind = (kind: OutingKind) => {
      const next = new Set(kinds);
      if (next.has(kind)) next.delete(kind);
      else next.add(kind);
      setKinds(next);
   };

   return (
      <div className="p-3">
         <SectionHeading count={outings.length}>Outings &amp; Invitations</SectionHeading>

         <Panel className="p-3 mb-4" accent={false}>
            <p className="flex items-start gap-2 text-sm text-p5-muted">
               <Info className="w-4 h-4 shrink-0 mt-0.5 text-p5-red" />
               <span>
                  Reply to an invitation <strong className="text-p5-white">immediately</strong> and that event's points
                  are multiplied by 1.2. Entering the Metaverse on the invite day usually cancels the text, and the
                  women stop inviting you once a platonic bond reaches Rank 9.
               </span>
            </p>
            <p className="mt-2 pl-6 text-xs text-p5-muted">
               <span className="px-1.5 py-0.5 mr-1 rounded-sm border border-p5-muted/25 bg-p5-black/40">
                  Best answers only
               </span>
               means the sources record just the scoring lines — every option not listed is worth 0.
            </p>
         </Panel>

         <div className="flex flex-wrap gap-1.5 mb-3">
            {VIEWS.map(({ id, label }) => (
               <Pill key={id} active={view === id} onClick={() => setView(id)}>
                  {label}
               </Pill>
            ))}
         </div>

         {view === "jazz" ? (
            <JazzClub />
         ) : (
            <>
               <div className="flex flex-wrap gap-1.5 mb-3">
                  <Pill active={kinds.size === 0} onClick={() => setKinds(new Set())}>
                     All
                  </Pill>
                  {KIND_ORDER.map((kind) => (
                     <Pill key={kind} active={kinds.has(kind)} onClick={() => toggleKind(kind)}>
                        {KIND_META[kind].label}
                     </Pill>
                  ))}
               </div>

               <ArcanaToggle value={arcanaMatch} onChange={setArcanaMatch} />

               {view === "calendar" ? (
                  <div className="mt-4 space-y-6">
                     <section>
                        <SectionHeading count={dated.length}>Fixed dates</SectionHeading>
                        <div className="space-y-2">
                           {dated.map((outing) => (
                              <OutingCard key={outing.id} outing={outing} arcanaMatch={arcanaMatch} showConfidant />
                           ))}
                        </div>
                     </section>

                     <section>
                        <SectionHeading count={anytime.length}>Any free day</SectionHeading>
                        <div className="space-y-2">
                           {anytime.map((outing) => (
                              <OutingCard key={outing.id} outing={outing} arcanaMatch={arcanaMatch} showConfidant />
                           ))}
                        </div>
                     </section>
                  </div>
               ) : (
                  <div className="mt-4 space-y-6">
                     {grouped.map(({ confidant, items }) => (
                        <section key={confidant.id}>
                           <SectionHeading count={items.length}>{confidant.name}</SectionHeading>
                           <div className="space-y-2">
                              {[...items].sort(byDate).map((outing) => (
                                 <OutingCard key={outing.id} outing={outing} arcanaMatch={arcanaMatch} />
                              ))}
                           </div>
                        </section>
                     ))}
                  </div>
               )}
            </>
         )}
      </div>
   );
};
