import type { Confidant, Negotiation, Outing, RawConfidantRank } from "./types";
import rosterFile from "../../data/confidants.json";
import NegotiationData from "../../data/negotiation.json";
import OutingData from "../../data/outings.json";

declare global {
   interface ImportMeta {
      glob(pattern: string, options: { eager: true }): Record<string, { default: unknown }>;
   }
}

type RawNegotiation = Omit<Negotiation, "id">;

interface RosterEntry {
   name: string;
   shortName: string;
   arcana: string;
   file: string;
}

const roster = rosterFile as RosterEntry[];
const rankModules = import.meta.glob("../../data/confidants/*.json", { eager: true });

function ranksByFile(): Map<string, RawConfidantRank[]> {
   const byFile = new Map<string, RawConfidantRank[]>();
   for (const [path, module] of Object.entries(rankModules)) {
      const file = path.slice(path.lastIndexOf("/") + 1);
      if (byFile.has(file)) throw new Error(`Duplicate confidant file ${file}`);
      byFile.set(file, module.default as RawConfidantRank[]);
   }
   return byFile;
}

export const loadData = (): { confidants: Confidant[]; negotiations: Negotiation[]; outings: Outing[] } => {
   const byFile = ranksByFile();
   const listed = new Set<string>();
   const confidants = roster.map((entry, index) => {
      if (listed.has(entry.file)) throw new Error(`Duplicate roster file ${entry.file}`);
      listed.add(entry.file);
      const ranks = byFile.get(entry.file);
      if (!ranks) throw new Error(`${entry.name}: roster file ${entry.file} is missing`);
      return {
         id: (index + 1).toString(),
         name: entry.name,
         shortName: entry.shortName,
         arcana: entry.arcana,
         ranks,
      };
   });
   const extras = [...byFile.keys()].filter((file) => !listed.has(file));
   if (extras.length > 0) throw new Error(`Confidant file is not in the roster: ${extras.join(", ")}`);

   // JSON imports widen the `unconfirmed` string literals to string[], so the
   // personality keys need re-narrowing on the way in.
   const negotiations = (NegotiationData as RawNegotiation[]).map((negotiation, index) => ({
      ...negotiation,
      id: (index + 1).toString(),
   }));

   // Same widening problem for `kind`, which is a literal union.
   const outings = OutingData as unknown as Outing[];

   return { confidants, negotiations, outings };
};
