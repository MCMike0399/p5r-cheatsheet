import type { FusionEngine } from "./fusion";

export * from "./fusion";

export interface ConfidantResponse {
   response: string;
   values: string[];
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

export interface NegotiationAnswer {
   answer: string;
   gloomy: string;
   irritable: string;
   timid: string;
   upbeat: string;
}

export interface Negotiation {
   id: string;
   question: string;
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
