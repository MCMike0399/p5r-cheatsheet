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

/**
 * Everything you can do with a Confidant that is not a rank-up conversation:
 * hangout-spot outings you start, SNS invitations they send you, study/movie
 * sessions, Leblanc visits and the fixed trips.
 */
export type OutingKind = "invitation" | "outing" | "study" | "movie" | "leblanc" | "trip";

export interface OutingChoice {
   /** 1-based position in the in-game answer list, where the source records it. */
   index?: number | null;
   text: string;
   /** Points WITH a matching-arcana Persona equipped (the wiki's "W" column). */
   w: number | null;
   /** Points WITHOUT one (the "W/O" column). `null` where no source lists it. */
   wo: number | null;
   /**
    * Points WITH the other Confidant's matching-arcana Persona equipped.
    * Each participant's arcana bonus is independent.
    */
   also?: Record<string, number>;
   /** Corresponding other-Confidant points WITHOUT their matching Persona, when documented. */
   alsoWo?: Record<string, number>;
   /** Branch marker, e.g. "romance only". */
   note?: string;
}

export interface OutingPrompt {
   /** Set when a guest, not the Confidant, delivers the line. */
   speaker?: string;
   prompt?: string;
   choices: OutingChoice[];
}

export interface Outing {
   id: string;
   /** Display name — must match a `Confidant.name`. */
   confidant: string;
   arcana: string;
   kind: OutingKind;
   title: string;
   location?: string;
   /** Calendar date the event happens, for fixed events. */
   date?: string;
   /** Date the SNS invite arrives — miss it and the event is gone. */
   invitedOn?: string;
   time?: string;
   /** Other Confidants who show up. */
   with?: string[];
   requires?: string[];
   rewards?: string[];
   /** Decoration or accessory received. */
   gift?: string;
   note?: string;
   prompts: OutingPrompt[];
   /** Only the scoring answers are documented; the other options are unknown. */
   partial?: boolean;
   /** Carried over from the old dataset with no corroborating source. */
   unverified?: boolean;
   sources?: string[];
}

export interface JazzClubSkill {
   date: string;
   skill: string;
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
    * Personality columns whose Royal outcome is unverified or has conflicting
    * source reports. These must remain visibly uncertain in the guide.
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
   outings: Outing[];
   crosswords: CrosswordItem[];
   darts: DartsAnswer[];
   twinOutings: TwinOuting[];
   filteredConfidants: (searchText: string) => Confidant[];
   filteredNegotiations: (searchText: string) => Negotiation[];
   filteredCrosswords: (searchText: string) => CrosswordItem[];
   filteredOutings: (searchText: string) => Outing[];
   outingsFor: (confidantName: string) => Outing[];
   isLoading: boolean;
   fusion: FusionEngine;
}
