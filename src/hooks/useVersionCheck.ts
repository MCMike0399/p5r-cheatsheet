import { useCallback, useEffect, useRef, useState } from "react";
import { APP_VERSION, BUILD_ID, type VersionManifest } from "../version";

/** How often to ask the server whether a newer build exists. */
const POLL_MS = 15 * 60 * 1000;

/**
 * Watches `version.json` for a deploy newer than the running bundle.
 *
 * This app is a PWA people install on a phone and then leave open next to a
 * console, so a tab can easily outlive several deploys. Polling is paused while
 * the tab is hidden and re-run the moment it comes back, which is when a
 * backgrounded phone app realistically notices anything at all.
 *
 * The path is relative because the site is served from a GitHub Pages subpath,
 * and the query string plus `no-store` defeat both the HTTP cache and any
 * intermediary — the service worker already refuses to cache this URL.
 */
export const useVersionCheck = () => {
   const [latest, setLatest] = useState<VersionManifest | null>(null);
   const timer = useRef<ReturnType<typeof setInterval> | null>(null);

   const check = useCallback(async () => {
      // "dev" means the defines were never substituted, i.e. the dev server.
      if (APP_VERSION === "dev") return;
      try {
         const response = await fetch(`./version.json?t=${Date.now()}`, { cache: "no-store" });
         if (!response.ok) return;
         const manifest = (await response.json()) as VersionManifest;
         if (!manifest?.version) return;
         if (manifest.version !== APP_VERSION || manifest.buildId !== BUILD_ID) setLatest(manifest);
      } catch {
         /* offline is the normal case for this app — stay quiet */
      }
   }, []);

   useEffect(() => {
      const start = () => {
         void check();
         timer.current = setInterval(() => void check(), POLL_MS);
      };
      const stop = () => {
         if (timer.current) clearInterval(timer.current);
         timer.current = null;
      };
      const onVisibility = () => (document.hidden ? stop() : start());

      start();
      document.addEventListener("visibilitychange", onVisibility);
      return () => {
         stop();
         document.removeEventListener("visibilitychange", onVisibility);
      };
   }, [check]);

   /**
    * Pull the new build in. Telling the waiting service worker to skip waiting
    * first matters: without it the reload is served by the *old* worker and the
    * user sees the same version again, which reads as a broken button.
    */
   const applyUpdate = useCallback(async () => {
      try {
         const registration = await navigator.serviceWorker?.getRegistration();
         if (registration) {
            await registration.update();
            (registration.waiting ?? registration.installing)?.postMessage("skipWaiting");
         }
      } catch {
         /* no service worker (or it failed) — a plain reload still works */
      }
      window.location.reload();
   }, []);

   return { current: APP_VERSION, latest, updateAvailable: latest !== null, applyUpdate };
};
