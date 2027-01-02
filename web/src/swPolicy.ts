/**
 * What the service worker is allowed to store.
 *
 * The installed app is one document. A later visit to privacy.html, a preview
 * under another prefix, or an error page must not replace that document, or the
 * phone opens the wrong page when it is offline. version.json is the update
 * beacon: a cached copy makes the app compare itself with itself.
 */

export function isVersionBeacon(url: URL): boolean {
   return url.pathname.endsWith("/version.json");
}

export function isAppDocument(url: URL, scope: string): boolean {
   let scopeUrl: URL;
   try {
      scopeUrl = new URL(scope);
   } catch {
      return false;
   }
   if (url.origin !== scopeUrl.origin) return false;
   const scopePath = scopeUrl.pathname.endsWith("/") ? scopeUrl.pathname : `${scopeUrl.pathname}/`;
   return url.pathname === scopePath || url.pathname === scopePath.slice(0, -1) || url.pathname === `${scopePath}index.html`;
}

/** True only for a successful response whose final URL is this worker's app. */
export function shouldReplaceAppShell(responseUrl: string, scope: string, ok: boolean): boolean {
   if (!ok || responseUrl === "") return false;
   try {
      return isAppDocument(new URL(responseUrl), scope);
   } catch {
      return false;
   }
}

function tagAttr(tag: string, name: string): string | undefined {
   const match = tag.match(new RegExp(`\\b${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)')`, "i"));
   return match?.[1] ?? match?.[2];
}

/**
 * Scripts and stylesheets the app document needs in order to render.
 * The worker fetches these during install. The first visit loads them before
 * the worker is in control, so a later offline open would otherwise be a blank page.
 * version.json is never included.
 */
export function shellDependencyUrls(html: string): string[] {
   const urls = new Set<string>();
   for (const tag of html.match(/<script\b[^>]*>|<link\b[^>]*>/gi) ?? []) {
      const lower = tag.toLowerCase();
      const candidate = lower.startsWith("<script") ? tagAttr(tag, "src") : undefined;
      const rel = (tagAttr(tag, "rel") ?? "").toLowerCase().split(/\s+/);
      const href = rel.includes("stylesheet") ? tagAttr(tag, "href") : undefined;
      for (const value of [candidate, href]) {
         if (!value) continue;
         if (value.startsWith("data:") || value.startsWith("blob:") || value.startsWith("//")) continue;
         if (/^[a-z][a-z0-9+.-]*:/i.test(value)) continue;
         if (/(^|\/)version\.json(?:$|\?)/.test(value)) continue;
         urls.add(value);
      }
   }
   return [...urls];
}
