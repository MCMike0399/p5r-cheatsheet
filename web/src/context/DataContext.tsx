import { useState, useEffect, createContext, useContext, type ReactNode } from "react";
import {
   crosswordData,
   dartsData,
   fusionEngine,
   loadData,
   twinOutingsData,
   type Confidant,
   type CrosswordItem,
   type DartsAnswer,
   type FusionEngine,
   type Negotiation,
   type Outing,
   type TwinOuting,
} from "@p5r/guide";

/** React state for the PWA. It stays here because it describes the web client, not the facts. */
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

const DataContext = createContext<DataContextType | null>(null);

const SEARCH_MIN = 2;

export const DataProvider = ({ children }: { children: ReactNode }) => {
   const [confidants, setConfidants] = useState<Confidant[]>([]);
   const [negotiations, setNegotiations] = useState<Negotiation[]>([]);
   const [outings, setOutings] = useState<Outing[]>([]);
   const [isLoading, setIsLoading] = useState<boolean>(true);

   useEffect(() => {
      const data = loadData();
      setConfidants(data.confidants);
      setNegotiations(data.negotiations);
      setOutings(data.outings);
      setIsLoading(false);
   }, []);

   const filteredConfidants = (searchText: string): Confidant[] => {
      if (!searchText || searchText.length < SEARCH_MIN) return [];

      const searchTextLower = searchText.toLowerCase();

      return confidants
         .map((confidant) => {
            const filteredRanks = confidant.ranks.filter((currentRank) => {
               if (currentRank.rank.toLowerCase().includes(searchTextLower)) return true;
               return currentRank.responses.some((response) => {
                  if (response.response.toLowerCase().includes(searchTextLower)) return true;
                  return response.values.some((value) => value.toLowerCase().includes(searchTextLower));
               });
            });

            if (filteredRanks.length > 0) return { ...confidant, ranks: filteredRanks };
            if (confidant.name.toLowerCase().includes(searchTextLower)) return confidant;
            return null;
         })
         .filter((confidant): confidant is Confidant => confidant !== null);
   };

   const filteredNegotiations = (searchText: string): Negotiation[] => {
      if (!searchText || searchText.length < SEARCH_MIN) return [];

      const searchTextLower = searchText.toLowerCase();

      return negotiations.filter((negotiation) => {
         if (negotiation.question.toLowerCase().includes(searchTextLower)) return true;
         if (negotiation.shadows?.some((shadow) => shadow.toLowerCase().includes(searchTextLower))) return true;
         return negotiation.answers.some(
            (answer) =>
               answer.answer.toLowerCase().includes(searchTextLower) ||
               answer.gloomy.toLowerCase().includes(searchTextLower) ||
               answer.irritable.toLowerCase().includes(searchTextLower) ||
               answer.timid.toLowerCase().includes(searchTextLower) ||
               answer.upbeat.toLowerCase().includes(searchTextLower)
         );
      });
   };

   const outingsFor = (confidantName: string): Outing[] =>
      outings.filter((outing) => outing.confidant === confidantName);

   const filteredOutings = (searchText: string): Outing[] => {
      if (!searchText || searchText.length < SEARCH_MIN) return [];

      const needle = searchText.toLowerCase();
      const hit = (value?: string) => !!value && value.toLowerCase().includes(needle);

      return outings.filter((outing) => {
         if (hit(outing.confidant) || hit(outing.title) || hit(outing.location) || hit(outing.gift)) return true;
         if (outing.date === searchText || hit(outing.note)) return true;
         if (outing.with?.some(hit) || outing.rewards?.some(hit) || outing.requires?.some(hit)) return true;
         return outing.prompts.some(
            (prompt) => hit(prompt.prompt) || prompt.choices.some((choice) => hit(choice.text))
         );
      });
   };

   const filteredCrosswords = (searchText: string): CrosswordItem[] => {
      if (!searchText || searchText.length < SEARCH_MIN) return [];

      const searchTextLower = searchText.toLowerCase();

      return crosswordData.filter(
         (item) => item.clue.toLowerCase().includes(searchTextLower) || item.answer.toLowerCase().includes(searchTextLower)
      );
   };

   return (
      <DataContext.Provider
         value={{
            confidants,
            negotiations,
            outings,
            crosswords: crosswordData,
            darts: dartsData,
            twinOutings: twinOutingsData,
            filteredConfidants,
            filteredNegotiations,
            filteredCrosswords,
            filteredOutings,
            outingsFor,
            isLoading,
            fusion: fusionEngine,
         }}
      >
         {children}
      </DataContext.Provider>
   );
};

export const useData = (): DataContextType => {
   const context = useContext(DataContext);
   if (context === undefined || context === null) {
      throw new Error("useData must be used within a DataProvider");
   }
   return context;
};
