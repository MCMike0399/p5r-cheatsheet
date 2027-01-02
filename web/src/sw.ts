import { isVersionBeacon, shellDependencyUrls, shouldReplaceAppShell } from "./swPolicy";

/**
 * P5R Cheatsheet service worker.
 *
 * The guide is static, so it works offline once the app itself has been opened.
 * `__BUILD_ID__` is replaced by build.ts. Each deploy uses a new cache and drops
 * the previous one on activate.
 *
 * Navigations are network-first. Only a successful response for this worker's
 * own URL is saved as ./index.html. Saving every navigation would make
 * privacy.html, a preview, or an error page the offline app.
 * Install also stores the script and stylesheet named by that document. The
 * first visit downloads them before this worker controls the page, so they
 * would otherwise be missing when the phone is offline.
 * version.json is never stored.
 */
const CACHE = "p5r-__BUILD_ID__";
const SHELL = ["./", "./index.html", "./manifest.webmanifest"];

interface WorkerEvent {
   waitUntil(promise: Promise<unknown>): void;
   respondWith(response: Promise<Response> | Response): void;
   request: Request;
   data: unknown;
}

interface WorkerScope {
   location: Location;
   registration: { scope: string };
   skipWaiting(): Promise<void>;
   clients: { claim(): Promise<void> };
   addEventListener(type: string, listener: (event: WorkerEvent) => void): void;
}

const worker = self as unknown as WorkerScope;

async function offlineApp(): Promise<Response> {
   const hit = (await caches.match("./index.html")) ?? (await caches.match("./"));
   return hit ?? new Response("Offline", { status: 503, headers: { "Content-Type": "text/plain" } });
}

async function unavailable(): Promise<Response> {
   return new Response("", { status: 504, headers: { "Cache-Control": "no-store" } });
}

/** Fetch the app document and the assets it names. Relative URLs resolve against this script. */
async function cacheShell(): Promise<void> {
   const cache = await caches.open(CACHE);
   let index: Response;
   try {
      index = await fetch(new Request("./index.html", { cache: "reload" }));
   } catch {
      return;
   }
   if (!index.ok) return;
   const html = await index.clone().text();
   await cache.put("./index.html", index.clone());
   await cache.put("./", index);
   const deps = [...SHELL.filter((url) => url !== "./" && url !== "./index.html"), ...shellDependencyUrls(html)];
   await Promise.allSettled(deps.map((url) => cache.add(new Request(url, { cache: "reload" }))));
}

worker.addEventListener("install", (event) => {
   event.waitUntil(cacheShell().then(() => worker.skipWaiting()));
});

worker.addEventListener("activate", (event) => {
   event.waitUntil(
      caches
         .keys()
         .then((keys) => Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key))))
         .then(() => worker.clients.claim()),
   );
});

worker.addEventListener("message", (event) => {
   if (event.data === "skipWaiting") void worker.skipWaiting();
});

worker.addEventListener("fetch", (event) => {
   const request = event.request;
   if (request.method !== "GET") return;

   const url = new URL(request.url);
   if (url.origin !== worker.location.origin) return;

   if (isVersionBeacon(url)) {
      event.respondWith(fetch(request, { cache: "no-store" }).catch(unavailable));
      return;
   }

   if (request.mode === "navigate") {
      event.respondWith(
         fetch(request)
            .then((response) => {
               if (shouldReplaceAppShell(response.url, worker.registration.scope, response.ok)) {
                  const copy = response.clone();
                  void caches.open(CACHE).then((cache) => cache.put("./index.html", copy));
               }
               return response;
            })
            .catch(() => offlineApp()),
      );
      return;
   }

   event.respondWith(
      caches.match(request).then((hit) => {
         if (hit) return hit;
         return fetch(request)
            .then((response) => {
               if (response.ok && response.type === "basic" && !isVersionBeacon(new URL(response.url || request.url))) {
                  const copy = response.clone();
                  void caches.open(CACHE).then((cache) => cache.put(request, copy));
               }
               return response;
            })
            .catch(unavailable);
      }),
   );
});
