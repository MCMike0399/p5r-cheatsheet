import { useState, useEffect, useRef, useCallback } from "react";
import { useData } from "./context/DataContext";
import { useSearch } from "./hooks/useSearch";
import { SearchBar } from "./components/layout/SearchBar";
import { BottomTabBar } from "./components/layout/BottomTabBar";
import { HomeScreen } from "./components/home/HomeScreen";
import { ConfidantGrid } from "./components/confidants/ConfidantGrid";
import { ConfidantView } from "./components/confidants/ConfidantView";
import { NegotiationsListView } from "./components/negotiations/NegotiationsListView";
import { CrosswordList } from "./components/misc/CrosswordList";
import { DartsList } from "./components/misc/DartsList";
import { TwinOutingsList } from "./components/misc/TwinOutingsList";
import { FusionScreen } from "./components/fusion/FusionScreen";

const SEARCH_MIN = 2;

export const AppContent = () => {
   const [activeTab, setActiveTab] = useState<string>("home");
   const [selectedConfidantId, setSelectedConfidantId] = useState<string | null>(null);
   const searchInputRef = useRef<HTMLInputElement>(null);

   const {
      confidants,
      negotiations,
      crosswords,
      darts,
      twinOutings,
      filteredConfidants,
      filteredNegotiations,
      filteredCrosswords,
      isLoading,
   } = useData();

   const { searchText, debouncedText, setSearchText, clearSearch } = useSearch(150);

   const confResults = debouncedText.length >= SEARCH_MIN ? filteredConfidants(debouncedText) : [];
   const negResults = debouncedText.length >= SEARCH_MIN ? filteredNegotiations(debouncedText) : [];
   const crossResults = debouncedText.length >= SEARCH_MIN ? filteredCrosswords(debouncedText) : [];
   const isSearching = debouncedText.length >= SEARCH_MIN;

   const resultCounts = isSearching
      ? { confidants: confResults.length, negotiations: negResults.length, crosswords: crossResults.length }
      : null;

   // Auto-tab-switch when only one category matches
   useEffect(() => {
      if (!isSearching) return;
      const hasConf = confResults.length > 0;
      const hasNeg = negResults.length > 0;
      const hasCross = crossResults.length > 0;

      if (hasConf && !hasNeg && !hasCross) setActiveTab("confidants");
      else if (hasNeg && !hasConf && !hasCross) setActiveTab("negotiations");
      else if (hasCross && !hasConf && !hasNeg) setActiveTab("misc");
   }, [debouncedText]);

   // Escape key handler
   useEffect(() => {
      const handleGlobalKeyDown = (e: KeyboardEvent) => {
         if (e.key === "Escape") {
            if (searchText.length > 0) clearSearch();
            else if (selectedConfidantId) setSelectedConfidantId(null);
         }
      };
      document.addEventListener("keydown", handleGlobalKeyDown);
      return () => document.removeEventListener("keydown", handleGlobalKeyDown);
   }, [searchText, selectedConfidantId, clearSearch]);

   const focusSearch = useCallback(() => {
      searchInputRef.current?.focus();
   }, []);

   const dataCounts = {
      confidants: confidants.length,
      negotiations: negotiations.length,
      crosswords: crosswords.length,
   };

   const renderContent = () => {
      if (isLoading) {
         return (
            <div className="flex justify-center items-center h-32">
               <div className="text-xl text-gray-400">Loading...</div>
            </div>
         );
      }

      // Search results
      if (isSearching) {
         const noResults = confResults.length === 0 && negResults.length === 0 && crossResults.length === 0;

         return (
            <div className="p-3">
               <h2 className="text-xl p5-heading text-p5-white mb-3">Search Results</h2>

               {noResults ? (
                  <div className="flex justify-center items-center h-32">
                     <div className="text-xl text-gray-400">No results found</div>
                  </div>
               ) : (
                  <>
                     {confResults.length > 0 && (
                        <div className="mb-6">
                           <h2 className="text-2xl p5-heading text-p5-white mb-4">Confidants</h2>
                           {confResults.map((confidant) => (
                              <ConfidantView
                                 key={confidant.id}
                                 confidant={confidant}
                                 onBack={() => setSelectedConfidantId(null)}
                                 highlightQuery={debouncedText}
                              />
                           ))}
                        </div>
                     )}
                     {negResults.length > 0 && (
                        <div className="mb-6">
                           <h2 className="text-2xl p5-heading text-p5-white mb-4">Negotiations</h2>
                           <NegotiationsListView negotiations={negResults} highlightQuery={debouncedText} />
                        </div>
                     )}
                     {crossResults.length > 0 && (
                        <div className="mb-6">
                           <h2 className="text-2xl p5-heading text-p5-white mb-4">Crosswords</h2>
                           <CrosswordList items={crossResults} highlightQuery={debouncedText} />
                        </div>
                     )}
                  </>
               )}
            </div>
         );
      }

      // Tab content
      switch (activeTab) {
         case "home":
            return <HomeScreen setActiveTab={setActiveTab} focusSearch={focusSearch} dataCounts={dataCounts} />;

         case "confidants":
            if (selectedConfidantId) {
               const selected = confidants.find((c) => c.id === selectedConfidantId);
               if (selected) {
                  return <ConfidantView confidant={selected} onBack={() => setSelectedConfidantId(null)} />;
               }
            }
            return (
               <div>
                  <h2 className="text-xl p5-heading text-p5-white p-4">Confidants</h2>
                  <ConfidantGrid
                     confidants={confidants}
                     onSelectConfidant={setSelectedConfidantId}
                     selectedConfidantId={selectedConfidantId}
                  />
               </div>
            );

         case "negotiations":
            return (
               <div className="p-3">
                  <h2 className="text-xl p5-heading text-p5-white mb-3">Shadow Negotiations</h2>
                  <NegotiationsListView negotiations={negotiations} />
               </div>
            );

         case "fusion":
            return <FusionScreen />;

         case "misc":
            return (
               <div className="p-3">
                  <h2 className="text-xl p5-heading text-p5-white mb-3">Crossword Answers</h2>
                  <CrosswordList />

                  <h2 className="text-xl p5-heading text-p5-white mb-3 mt-6">Darts Encouragement Answers</h2>
                  <p className="text-sm text-gray-400 mb-2">
                     Best responses during Round 4 of the darts minigame at Penguin Sniper (Kichijoji).
                  </p>
                  <DartsList items={darts} />

                  <h2 className="text-xl p5-heading text-p5-white mb-3 mt-6">Justine & Caroline Outings</h2>
                  <p className="text-sm text-gray-400 mb-2">
                     Talk to Justine outside the Velvet Room at night. Available until 12/19 (except the final outing).
                  </p>
                  <TwinOutingsList items={twinOutings} />
               </div>
            );

         default:
            return <HomeScreen setActiveTab={setActiveTab} focusSearch={focusSearch} dataCounts={dataCounts} />;
      }
   };

   return (
      <div className="min-h-screen bg-p5-black text-p5-white">
         {/* Slim top title bar */}
         <header className="bg-p5-black border-b-2 border-p5-red">
            <div className="container mx-auto px-4 py-2">
               <h1 className="p5-heading text-xl text-p5-red">
                  P5R <span className="text-p5-white">Guide</span>
               </h1>
            </div>
         </header>

         <main className="container mx-auto pb-16">
            <SearchBar
               ref={searchInputRef}
               searchText={searchText}
               onSearchChange={setSearchText}
               onClear={clearSearch}
               resultCounts={resultCounts}
            />
            <div className="mt-2">{renderContent()}</div>
         </main>

         <BottomTabBar activeTab={activeTab} setActiveTab={setActiveTab} clearSearch={clearSearch} />
      </div>
   );
};
