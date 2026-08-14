/**
 * P5R Cheatsheet service worker.
 *
 * The whole guide is static data, so it works fully offline once visited — which
 * matters most on a phone next to a console, where signal is optional.
 *
 * `__BUILD_ID__` is replaced with the build timestamp by build.ts, so each deploy
 * lands in a fresh cache and the previous one is dropped on activate.
 */
const CACHE = "p5r-__BUILD_ID__";
const SHELL = ["./", "./index.html", "./manifest.webmanifest"];

self.addEventListener("install", (event) => {
   event.waitUntil(
      caches
         .open(CACHE)
         // allSettled, not addAll: one missing shell URL must not abort the install.
         .then((cache) => Promise.allSettled(SHELL.map((url) => cache.add(url))))
         .then(() => self.skipWaiting())
   );
});

self.addEventListener("activate", (event) => {
   event.waitUntil(
      caches
         .keys()
         .then((keys) => Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key))))
         .then(() => self.clients.claim())
   );
});

self.addEventListener("message", (event) => {
   if (event.data === "skipWaiting") self.skipWaiting();
});

self.addEventListener("fetch", (event) => {
   const request = event.request;
   if (request.method !== "GET") return;

   const url = new URL(request.url);
   if (url.origin !== self.location.origin) return;

   // The update beacon must always come from the network. Caching it would mean
   // the app compares its version against its own frozen copy and never updates.
   if (url.pathname.endsWith("/version.json")) {
      event.respondWith(fetch(request, { cache: "no-store" }));
      return;
   }

   // Navigations go network-first so a redeploy is picked up on the next launch,
   // with the cached shell as the offline fallback.
   if (request.mode === "navigate") {
      event.respondWith(
         fetch(request)
            .then((response) => {
               const copy = response.clone();
               caches.open(CACHE).then((cache) => cache.put("./index.html", copy));
               return response;
            })
            .catch(() => caches.match("./index.html").then((hit) => hit || caches.match("./")))
      );
      return;
   }

   // Everything else is content-hashed, so a cache hit is always current.
   event.respondWith(
      caches.match(request).then((hit) => {
         if (hit) return hit;
         return fetch(request).then((response) => {
            if (response.ok && response.type === "basic") {
               const copy = response.clone();
               caches.open(CACHE).then((cache) => cache.put(request, copy));
            }
            return response;
         });
      })
   );
});
