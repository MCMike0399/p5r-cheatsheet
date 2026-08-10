import { useCallback, useEffect, useState } from "react";

/**
 * useState backed by localStorage, shared across every hook instance using the
 * same key (a window event keeps sibling components in sync). Falls back to
 * plain state when storage is unavailable, e.g. Safari private browsing.
 */
export const usePersistedState = <T,>(key: string, initial: T): [T, (value: T) => void] => {
   const [value, setValue] = useState<T>(() => {
      try {
         const stored = localStorage.getItem(key);
         return stored === null ? initial : (JSON.parse(stored) as T);
      } catch {
         return initial;
      }
   });

   useEffect(() => {
      const sync = (event: Event) => {
         const detail = (event as CustomEvent<{ key: string; value: unknown }>).detail;
         if (detail?.key === key) setValue(detail.value as T);
      };
      window.addEventListener("p5r:persisted", sync);
      return () => window.removeEventListener("p5r:persisted", sync);
   }, [key]);

   const update = useCallback(
      (next: T) => {
         setValue(next);
         try {
            localStorage.setItem(key, JSON.stringify(next));
         } catch {
            /* storage unavailable — keep in-memory value */
         }
         window.dispatchEvent(new CustomEvent("p5r:persisted", { detail: { key, value: next } }));
      },
      [key]
   );

   return [value, update];
};
