import { expect, test } from "bun:test";
import { isAppDocument, isVersionBeacon, shellDependencyUrls, shouldReplaceAppShell } from "./swPolicy";

const scope = "https://mcmike0399.github.io/p5r-cheatsheet/";
const preview = "https://d111.cloudfront.net/pr-4/";

test("the app document is the scope or its index", () => {
   expect(isAppDocument(new URL(scope), scope)).toBe(true);
   expect(isAppDocument(new URL(`${scope}index.html`), scope)).toBe(true);
   expect(isAppDocument(new URL(`${scope}index.html?tab=home`), scope)).toBe(true);
   expect(isAppDocument(new URL("https://mcmike0399.github.io/p5r-cheatsheet"), scope)).toBe(true);
});

test("another page on the same site is not the app", () => {
   expect(isAppDocument(new URL(`${scope}privacy.html`), scope)).toBe(false);
   expect(isAppDocument(new URL(`${scope}pr-4/`), scope)).toBe(false);
   expect(isAppDocument(new URL(`${scope}pr-4/index.html`), scope)).toBe(false);
   expect(isAppDocument(new URL("https://evil.example/p5r-cheatsheet/"), scope)).toBe(false);
});

test("a preview's own index is the app only inside that scope", () => {
   expect(isAppDocument(new URL(preview), preview)).toBe(true);
   expect(isAppDocument(new URL(`${preview}index.html`), preview)).toBe(true);
   expect(isAppDocument(new URL(`${preview}privacy.html`), preview)).toBe(false);
   expect(isAppDocument(new URL("https://d111.cloudfront.net/"), preview)).toBe(false);
});

test("only a successful response for the app replaces the offline shell", () => {
   expect(shouldReplaceAppShell(scope, scope, true)).toBe(true);
   expect(shouldReplaceAppShell(`${scope}index.html`, scope, true)).toBe(true);
   expect(shouldReplaceAppShell(`${scope}privacy.html`, scope, true)).toBe(false);
   expect(shouldReplaceAppShell(`${scope}missing.html`, scope, false)).toBe(false);
   expect(shouldReplaceAppShell(scope, scope, false)).toBe(false);
   expect(shouldReplaceAppShell("", scope, true)).toBe(false);
   expect(shouldReplaceAppShell("not a url", scope, true)).toBe(false);
});

test("install precaches the document's script and stylesheet only", () => {
   const html = `
      <link rel="icon" href="./favicon.ico" />
      <link rel="stylesheet" crossorigin href="./chunk.css" />
      <script type="module" crossorigin src="./chunk.js"></script>
      <link rel="manifest" href="./manifest.webmanifest" />
      <link rel="apple-touch-startup-image" href="./icons/splash.png" />
      <script src="./version.json?t=1"></script>
      <script src="https://cdn.example/lib.js"></script>
   `;
   expect(shellDependencyUrls(html)).toEqual(["./chunk.css", "./chunk.js"]);
});

test("a stylesheet is found when href comes before rel", () => {
   expect(shellDependencyUrls(`<link href="./app.css" rel="stylesheet" />`)).toEqual(["./app.css"]);
});

test("version.json is the update beacon on any path", () => {
   expect(isVersionBeacon(new URL(`${scope}version.json`))).toBe(true);
   expect(isVersionBeacon(new URL(`${scope}version.json?t=1`))).toBe(true);
   expect(isVersionBeacon(new URL(`${preview}version.json`))).toBe(true);
   expect(isVersionBeacon(new URL(`${scope}index.html`))).toBe(false);
   expect(isVersionBeacon(new URL(`${scope}my-version.json`))).toBe(false);
});
