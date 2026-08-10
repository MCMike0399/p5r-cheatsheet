import { useState, useEffect, useRef, useCallback } from "react";
import { useData } from "./context/DataContext";
import { useSearch } from "./hooks/useSearch";
import { SearchBar } from "./components/layout/SearchBar";
import { BottomTabBar } from "./components/layout/BottomTabBar";
import { SideNav } from "./components/layout/SideNav";
import { TABS } from "./components/layout/tabs";
import { HomeScreen } from "./components/home/HomeScreen";
import { ConfidantGrid } from "./components/confidants/ConfidantGrid";
import { ConfidantView } from "./components/confidants/ConfidantView";
import { NegotiationsListView } from "./components/negotiations/NegotiationsListView";
import { CrosswordList } from "./components/misc/CrosswordList";
import { DartsList } from "./components/misc/DartsList";
import { TwinOutingsList } from "./components/misc/TwinOutingsList";
import { FusionScreen } from "./components/fusion/FusionScreen";
import { SectionHeading } from "./components/ui/SectionHeading";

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

   const focusSearch = useCallback(() => {
      searchInputRef.current?.focus();
      searchInputRef.current?.select();
   }, []);

   // Global keyboard shortcuts. Desktop users get ⌘K / "/" to search and 1-5 to
   // jump between tabs; typing in a field must never be hijacked.
   useEffect(() => {
      const isTyping = (target: EventTarget | null): boolean => {
         const el = target as HTMLElement | null;
         if (!el) return false;
         return el.tagName === "INPUT" || el.tagName === "TEXTAREA" || el.tagName === "SELECT" || el.isContentEditable;
      };

      const handleGlobalKeyDown = (e: KeyboardEvent) => {
         if (e.key === "Escape") {
            if (searchText.length > 0) clearSearch();
            else if (selectedConfidantId) setSelectedConfidantId(null);
            return;
         }

         if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
            e.preventDefault();
            focusSearch();
            return;
         }

         if (isTyping(e.target) || e.metaKey || e.ctrlKey || e.altKey) return;

         if (e.key === "/") {
            e.preventDefault();
            focusSearch();
            return;
         }

         const index = Number.parseInt(e.key, 10);
         if (Number.isInteger(index) && index >= 1 && index <= TABS.length) {
            e.preventDefault();
            setActiveTab(TABS[index - 1].id);
            clearSearch();
         }
      };

      document.addEventListener("keydown", handleGlobalKeyDown);
      return () => document.removeEventListener("keydown", handleGlobalKeyDown);
   }, [searchText, selectedConfidantId, clearSearch, focusSearch]);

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
               <SectionHeading>Search Results</SectionHeading>

               {noResults ? (
                  <div className="flex flex-col items-center justify-center h-32 gap-1">
                     <div className="text-xl text-p5-muted">No results found</div>
                     <div className="text-sm text-p5-muted/70">Try a shorter phrase, a shadow name, or an answer.</div>
                  </div>
               ) : (
                  <>
                     {confResults.length > 0 && (
                        <div className="mb-6">
                           <SectionHeading count={confResults.length}>Confidants</SectionHeading>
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
                           <SectionHeading count={negResults.length}>Negotiations</SectionHeading>
                           <NegotiationsListView negotiations={negResults} highlightQuery={debouncedText} />
                        </div>
                     )}
                     {crossResults.length > 0 && (
                        <div className="mb-6">
                           <SectionHeading count={crossResults.length}>Crosswords</SectionHeading>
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
                  return (
                     <div className="p-3">
                        <ConfidantView confidant={selected} onBack={() => setSelectedConfidantId(null)} />
                     </div>
                  );
               }
            }
            return (
               <div className="p-3">
                  <SectionHeading count={confidants.length}>Confidants</SectionHeading>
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
                  <SectionHeading count={negotiations.length}>Shadow Negotiations</SectionHeading>
                  <NegotiationsListView negotiations={negotiations} />
               </div>
            );

         case "fusion":
            return <FusionScreen />;

         case "misc":
            return (
               <div className="p-3 grid gap-6 xl:grid-cols-2 xl:items-start">
                  <section>
                     <SectionHeading count={crosswords.length}>Crossword Answers</SectionHeading>
                     <p className="text-sm text-p5-muted mb-2">
                        Answers are always in this order regardless of the date you solve them.
                     </p>
                     <CrosswordList />
                  </section>

                  <div className="space-y-6">
                     <section>
                        <SectionHeading count={darts.length}>Darts Encouragement</SectionHeading>
                        <p className="text-sm text-p5-muted mb-2">
                           Best responses during Round 4 of the darts minigame at Penguin Sniper (Kichijoji). Akechi
                           never asks — he only plays 701.
                        </p>
                        <DartsList items={darts} />
                     </section>

                     <section>
                        <SectionHeading count={twinOutings.length}>Justine &amp; Caroline Outings</SectionHeading>
                        <p className="text-sm text-p5-muted mb-2">
                           Talk to Justine outside the Velvet Room. Events queue in order and most expire on 12/19.
                        </p>
                        <TwinOutingsList items={twinOutings} />
                     </section>
                  </div>
               </div>
            );

         default:
            return <HomeScreen setActiveTab={setActiveTab} focusSearch={focusSearch} dataCounts={dataCounts} />;
      }
   };

   return (
      <div className="min-h-screen bg-p5-black text-p5-white lg:flex lg:items-start">
         <SideNav activeTab={activeTab} setActiveTab={setActiveTab} clearSearch={clearSearch} />

         <div className="flex-1 min-w-0">
            {/* Mobile title bar — on desktop the sidebar carries the branding. */}
            <header className="lg:hidden bg-p5-black border-b-2 border-p5-red pt-[env(safe-area-inset-top)]">
               <div className="px-4 py-2">
                  <h1 className="p5-heading text-xl text-p5-red">
                     P5R <span className="text-p5-white">Guide</span>
                  </h1>
               </div>
            </header>

            <main className="pb-20 lg:pb-8 mx-auto w-full max-w-screen-2xl">
               <SearchBar
                  ref={searchInputRef}
                  searchText={searchText}
                  onSearchChange={setSearchText}
                  onClear={clearSearch}
                  resultCounts={resultCounts}
               />
               <div className="mt-2">{renderContent()}</div>
            </main>
         </div>

         <BottomTabBar activeTab={activeTab} setActiveTab={setActiveTab} clearSearch={clearSearch} />
      </div>
   );
};
