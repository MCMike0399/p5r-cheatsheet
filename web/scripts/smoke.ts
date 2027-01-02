/**
 * Browser check for the built PWA, served from a subpath the way GitHub Pages does.
 *
 * Opens the guide, searches, visits another page and a missing page, reloads the
 * guide offline, then changes version.json and expects the update offer.
 * version.json must never appear in Cache Storage.
 *
 * Run after `bun run build`: `bun web/scripts/smoke.ts`
 */
import { cp, mkdtemp, readFile, rm, writeFile } from "fs/promises";
import { tmpdir } from "os";
import path from "path";
import { chromium, type Browser, type Page } from "playwright";

const prefix = "/p5r-cheatsheet";
const sourceDist = path.resolve(import.meta.dir, "../dist");

async function cacheReport(page: Page): Promise<{ urls: string[]; shell: string }> {
   return page.evaluate(async () => {
      const urls: string[] = [];
      const shells: string[] = [];
      for (const name of await caches.keys()) {
         const cache = await caches.open(name);
         for (const request of await cache.keys()) {
            urls.push(request.url);
            if (request.url.endsWith("/index.html")) {
               const response = await cache.match(request);
               if (response) shells.push(await response.text());
            }
         }
      }
      return { urls, shell: shells.join("\n") };
   });
}

async function assertShell(page: Page, where: string) {
   const { urls, shell } = await cacheReport(page);
   if (shell.includes("Privacy policy") || shell.includes("<h1>Not found</h1>")) {
      throw new Error(`${where}: another page replaced the offline app`);
   }
   if (!shell.includes("manifest.webmanifest")) {
      throw new Error(`${where}: the cached app shell is missing`);
   }
   if (urls.some((url) => url.includes("version.json"))) {
      throw new Error(`${where}: version.json was stored in Cache Storage: ${urls.join(", ")}`);
   }
}

const work = await mkdtemp(path.join(tmpdir(), "p5r-smoke-"));
const dist = path.join(work, "dist");
let browser: Browser | undefined;
let stop: (() => void) | undefined;

try {
   await cp(sourceDist, dist, { recursive: true });
   const server = Bun.serve({
      hostname: "127.0.0.1",
      port: 0,
      async fetch(req) {
         const url = new URL(req.url);
         if (url.pathname === prefix) return Response.redirect(`${prefix}/`, 302);
         if (!url.pathname.startsWith(`${prefix}/`)) {
            return new Response("<!doctype html><title>Not found</title><h1>Not found</h1>", {
               status: 404,
               headers: { "Content-Type": "text/html; charset=utf-8" },
            });
         }
         const rel = decodeURIComponent(url.pathname.slice(prefix.length)).replace(/^\/+/, "");
         const safe = rel === "" ? "index.html" : rel;
         const filePath = path.resolve(dist, safe);
         const root = path.resolve(dist);
         if (filePath !== root && !filePath.startsWith(`${root}${path.sep}`)) {
            return new Response("<!doctype html><title>Not found</title><h1>Not found</h1>", {
               status: 404,
               headers: { "Content-Type": "text/html; charset=utf-8" },
            });
         }
         const file = Bun.file(filePath);
         if (!(await file.exists())) {
            return new Response("<!doctype html><title>Not found</title><h1>Not found</h1>", {
               status: 404,
               headers: { "Content-Type": "text/html; charset=utf-8" },
            });
         }
         const headers: Record<string, string> = { "Content-Type": file.type || "application/octet-stream" };
         if (safe.endsWith("version.json")) headers["Cache-Control"] = "no-store";
         return new Response(file, { headers });
      },
   });
   stop = () => server.stop(true);
   const appUrl = `http://127.0.0.1:${server.port}${prefix}/`;

   browser = await chromium.launch({ headless: true, args: ["--no-sandbox", "--disable-dev-shm-usage"] });
   const context = await browser.newContext();
   const page = await context.newPage();
   page.setDefaultTimeout(20_000);

   await page.goto(appUrl);
   await page.getByRole("heading", { name: /cheatsheet/i }).waitFor();
   await page.waitForFunction(async () => Boolean((await navigator.serviceWorker.getRegistration())?.active));
   if (!(await page.evaluate(() => navigator.serviceWorker.controller))) {
      await page.reload();
      await page.waitForFunction(() => navigator.serviceWorker.controller !== null);
   }

   await page.getByLabel("Search the guide").fill("Ryuji");
   await page.getByText("Ryuji", { exact: false }).first().waitFor();
   await assertShell(page, "after the app loaded");

   await page.goto(`${appUrl}privacy.html`);
   await page.getByRole("heading", { name: "Privacy policy" }).waitFor();
   await assertShell(page, "after privacy.html");

   await page.goto(`${appUrl}not-a-page.html`);
   await page.getByRole("heading", { name: "Not found" }).waitFor();
   await assertShell(page, "after a missing page");

   await context.setOffline(true);
   await page.goto(appUrl);
   await page.getByRole("heading", { name: /cheatsheet/i }).waitFor();
   await page.getByLabel("Search the guide").waitFor();
   await assertShell(page, "offline");

   await context.setOffline(false);
   const versionPath = path.join(dist, "version.json");
   const current = JSON.parse(await readFile(versionPath, "utf8")) as { version: string; buildId: string };
   await writeFile(versionPath, JSON.stringify({ ...current, version: "9.9.9", buildId: "smoke" }));
   await page.goto(appUrl);
   await page.getByText("New version available").waitFor();
   await page.getByText("v9.9.9").waitFor();
   await assertShell(page, "after the update offer");

   console.log(`smoke ok ${appUrl} (was ${current.version} ${current.buildId})`);
} catch (error) {
   console.error(error instanceof Error ? error.message : error);
   const pages = browser?.contexts().flatMap((context) => context.pages()) ?? [];
   for (const open of pages) {
      const headings = await open
         .locator("h1")
         .allInnerTexts()
         .catch(() => []);
      console.error(`page ${open.url()} headings: ${headings.join(" | ") || "(none)"}`);
   }
   process.exitCode = 1;
} finally {
   await browser?.close();
   stop?.();
   await rm(work, { recursive: true, force: true });
}
