# P5R Cheatsheet

A Persona 5 Royal field guide — confidant dialogue answers, shadow negotiation
tables, persona fusion, crosswords and minigames. Built with Bun, React 19 and
Tailwind 4. Installable as a PWA and fully usable offline.

## Development

```bash
bun install              # install dependencies
bun dev                  # hot-reload dev server
bun run build            # production build to dist/
bun run publish          # build + deploy to GitHub Pages
```

No test runner or linter is configured. Type-check with `bunx tsc --noEmit`.

## Reading the data

Two things are easy to get wrong when using this guide, so the UI makes both explicit.

**Confidant points depend on your equipped Persona.** Every dialogue choice has two
values: points *with* a matching-arcana Persona equipped, and points *without*. They
differ often enough that the best answer changes in about 4% of prompts. The
confidant screen has a toggle for this — set it to match your actual party setup and
the starred "best answer" updates accordingly. Prompts where the two disagree are
badged **Varies**.

**Some negotiation outcomes are unverified.** About 9% of the outcome cells were
carried over from vanilla Persona 5 and have never been confirmed for Royal. Those
render dimmed and dashed with a `?` — treat them as a best guess, not a fact.

See [`docs/audits/2026-08-data-refresh.md`](docs/audits/2026-08-data-refresh.md) for
provenance and the full list of corrections.

## Installing on iPhone

The app is a PWA, so it gets a real home-screen icon and runs without browser chrome.

1. Open the site in **Safari** (Chrome on iOS cannot install PWAs).
2. Tap the **Share** button.
3. Choose **Add to Home Screen**, then **Add**.

It caches itself on first load, so it works with no signal — handy next to a console.
After a redeploy, launching the app fetches the new version; reopen it once to pick
up the update.

## Layout

- **Mobile** — bottom tab bar, single column.
- **Desktop** (`lg` and up) — persistent sidebar, multi-column content.
  Keyboard: `⌘K` or `/` focuses search, `1`–`5` switch tabs, `Esc` clears/goes back.

## PWA assets

Everything in `public/` is copied verbatim into `dist/` by `build.ts`, which then
injects the manifest link, iOS meta tags and service-worker registration into the
built `index.html`. They are deliberately kept out of `src/index.html` so Bun's
bundler does not try to resolve and content-hash them — the manifest, service worker
and icons all need stable URLs.

All paths are relative because the site is served from a GitHub Pages subpath.
`build.ts` stamps a fresh build id into `sw.js` each build so a deploy invalidates the
previous cache.

To change the icon, edit `public/icons/icon.svg` (and `icon-maskable.svg`, which keeps
its artwork inside the maskable safe zone) and re-rasterize:

```bash
qlmanage -t -s 512 -o . public/icons/icon.svg   # → icon.svg.png
sips -z 192 192 icon-512.png --out icon-192.png
sips -z 180 180 icon-512.png --out apple-touch-icon.png
```
