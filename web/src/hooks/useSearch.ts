import { useState, useEffect, useRef, useCallback } from "react";

interface UseSearchResult {
   searchText: string;
   debouncedText: string;
   setSearchText: (text: string) => void;
   clearSearch: () => void;
}

export const useSearch = (debounceMs: number = 150): UseSearchResult => {
   const [searchText, setSearchText] = useState("");
   const [debouncedText, setDebouncedText] = useState("");
   const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

   useEffect(() => {
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => {
         setDebouncedText(searchText);
      }, debounceMs);

      return () => {
         if (timerRef.current) clearTimeout(timerRef.current);
      };
   }, [searchText, debounceMs]);

   const clearSearch = useCallback(() => {
      setSearchText("");
      setDebouncedText("");
   }, []);

   return { searchText, debouncedText, setSearchText, clearSearch };
};
