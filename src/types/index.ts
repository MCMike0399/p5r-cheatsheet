import type { FusionEngine } from "./fusion";

export * from "./fusion";

export interface ConfidantResponse {
   response: string;
   values: string[];
   /**
    * Points WITHOUT a matching-arcana Persona equipped, index-aligned with `values`.
    * `values` carries the WITH-matching-Persona points (the wiki's "W" column);
    * this is the "W/O" column. `null` where the wiki has no entry for that choice.
    */
   wo?: (number | null)[];
}

export interface ConfidantRank {
   rank: string;
   responses: ConfidantResponse[];
}

export interface RawConfidantRank {
   rank: string;
   responses: ConfidantResponse[];
}

export interface Confidant {
   id: string;
   name: string;
   shortName?: string;
   arcana?: string;
   icon?: string;
   ranks: ConfidantRank[];
}

export interface CrosswordItem {
   clue: string;
   answer: string;
}

export type Personality = "gloomy" | "irritable" | "timid" | "upbeat";

export interface NegotiationAnswer {
   answer: string;
   gloomy: string;
   irritable: string;
   timid: string;
   upbeat: string;
   /**
    * Personality columns whose outcome is carried over from vanilla Persona 5 and
    * never confirmed for Royal — the source marks these as unverified. ~9% of cells.
    */
   unconfirmed?: Personality[];
}

export interface Negotiation {
   id: string;
   question: string;
   /** Shadows known to ask this question. */
   shadows?: string[];
   answers: NegotiationAnswer[];
}

export interface DartsAnswer {
   character: string;
   encouragement: string;
}

export interface TwinOuting {
   location: string;
   availableDate: string;
   requirements: string;
   rewards: string[];
}

export interface DataContextType {
   confidants: Confidant[];
   negotiations: Negotiation[];
   crosswords: CrosswordItem[];
   darts: DartsAnswer[];
   twinOutings: TwinOuting[];
   filteredConfidants: (searchText: string) => Confidant[];
   filteredNegotiations: (searchText: string) => Negotiation[];
   filteredCrosswords: (searchText: string) => CrosswordItem[];
   isLoading: boolean;
   fusion: FusionEngine;
}
