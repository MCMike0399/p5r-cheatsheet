import { useState, useEffect, createContext, useContext, type ReactNode } from "react";
import type { Confidant, Negotiation, CrosswordItem, DataContextType } from "../types";
import { loadData } from "../data/loader";
import { crosswordData } from "../data/crosswords";
import { dartsData } from "../data/darts";
import { twinOutingsData } from "../data/twinOutings";
import { fusionEngine } from "../fusion";

const DataContext = createContext<DataContextType | null>(null);

const SEARCH_MIN = 2;

export const DataProvider = ({ children }: { children: ReactNode }) => {
   const [confidants, setConfidants] = useState<Confidant[]>([]);
   const [negotiations, setNegotiations] = useState<Negotiation[]>([]);
   const [isLoading, setIsLoading] = useState<boolean>(true);

   useEffect(() => {
      const data = loadData();
      setConfidants(data.confidants);
      setNegotiations(data.negotiations);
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
            crosswords: crosswordData,
            darts: dartsData,
            twinOutings: twinOutingsData,
            filteredConfidants,
            filteredNegotiations,
            filteredCrosswords,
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
