# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Persona 5 Royal guide. The native iOS app is the main product, and the PWA is the second client of the same facts. Built with SwiftUI, Bun, React 19, and TypeScript.

## Commands

```bash
bun install              # Install dependencies (one lockfile at the root)
bun run ios:data         # Export data/ into ios/GuideKit
bun run ios:data --check # Exit 1 when the committed export is stale
bun run validate         # Cross-file data rules
bun dev                  # PWA hot-reload dev server
bun run build            # PWA production build to web/dist/
bunx tsc --noEmit        # Type-check guide, web, and scripts
bun run bump             # Patch-bump the shared version (also :minor, :major)
bun run publish          # Bump + build + deploy the PWA to GitHub Pages
bun run publish:same     # Redeploy the PWA without bumping
```

The iOS project is generated from `ios/project.yml` and is not committed. Build steps and the bundle id are in `ios/README.md`. The v1 screen split is in `ios/DESIGN.md`. `docs/ARCHITECTURE-IOS-FIRST.md` replaces that file's paths and CI sections.

## Architecture

**Layout:** `ios/` is the app. `data/` is the facts. `guide/` is the TypeScript that reads them (loader, scoring, outing order, fusion engine). `web/` is the PWA. `guide` and `web` are Bun workspaces named `@p5r/guide` and `@p5r/web`. The root `package.json` version is the single source of truth for both apps. `ios/Config/Version.xcconfig` holds the iOS marketing version, and `scripts/bump-version.ts` writes it. Those two numbers stay apart until the shared release: PWA `1.1.2`, iOS `1.0.0`.

**Runtime:** Bun (runtime and bundler — no Node.js, no Webpack/Vite). Run `web/build.ts` from `web/` (`bun run build` does). Tailwind then stops scanning Swift and JSON.

**PWA entry points:**
- `web/src/index.tsx` — Bun HTTP server with SPA fallback and dev routes for `web/public/`
- `web/src/frontend.tsx` — React root bootstrap
- `web/build.ts` — finds HTML entrypoints in `web/src/`, runs `Bun.build()` with the Tailwind plugin, outputs to `web/dist/`, copies `web/public/` verbatim, and injects the PWA tags into the emitted `index.html`. It reads the version from the root `package.json`.

**PWA:** `web/public/` holds `manifest.webmanifest`, `sw.js`, and the icon set. These are kept out of `web/src/index.html` on purpose — Bun content-hashes anything it can resolve from the HTML, and these need stable URLs. All paths are relative because the site is served from a GitHub Pages subpath. `web/build.ts` stamps a build id into `sw.js` so each deploy gets a fresh cache.

**Versioning and auto-update:** the root `package.json` `version` is the single source of truth for both apps. `web/build.ts` bakes it into the bundle (`__APP_VERSION__` / `__BUILD_ID__` defines, read through `web/src/version.ts`) and writes the same values to `web/dist/version.json`. `useVersionCheck` polls that file every 15 minutes — paused while the tab is hidden, re-run on focus — and compares both the version and the build id, so a same-version redeploy does show the update prompt. A production deploy still ships a new version, because the visible number is what support asks for. `UpdateBanner` offers a one-tap reload. Rules that are easy to break:

- `sw.js` must never cache `version.json`, or a stale copy makes the app compare against itself and never update. `sw.js` and the manifest are not content-hashed.
- PWA paths stay relative, because Pages serves the site from a subpath.
- Read the version through `web/src/version.ts`, never `__APP_VERSION__` directly. Reading `__APP_VERSION__` directly throws under `bun dev` (no `define` there). The helper guards with `typeof`.
- A production deploy always ships a new version.
- Never edit `ios/GuideKit/.../Resources/*.json` or `expected.json` by hand.

**UI structure:** No React Router — tab state lives in `web/src/AppContent.tsx`.

```
App (web/src/App.tsx) → DataProvider → AppContent
  ├── SearchBar (layout/) — global search, 2+ char minimum, debounced
  ├── BottomTabBar (layout/) — tab nav: Home, Confidants, Negotiations, Misc
  └── Content (routed by activeTab state)
```

`BottomTabBar` is mobile-only; from `lg` up `SideNav` takes over. Both read `web/src/components/layout/tabs.ts`.

`ConfidantView` also renders that confidant's outing cards, so the card has to work per confidant and in the full list (`showConfidant`).

**State and data flow:**
- `web/src/context/DataContext.tsx` — React context. `DataContextType` lives here because it describes React state.
- `guide/src/loader.ts` — loads `data/**` JSON. The roster table inside it becomes `data/confidants.json` in the data slice.
- `guide/src/facts/` — crossword, darts, jazz club, and twin outing tables, still TypeScript until that slice converts them to JSON.
- `guide/src/types/` — shared interfaces. Path alias `@/*` in `web/tsconfig.json` maps to `web/src/*`.
- `web/src/utils/pointColor.ts` and `web/src/utils/outingKind.ts` — Tailwind class strings. They stay in `web/` so the scanner sees them.
- Scoring and outing order live in `guide/src/choice.ts` and `guide/src/outing.ts`.

**Data:** JSON in `data/` is what you edit. The iOS bundle is a generated, committed export.

- `data/confidants/*.json` — 20 confidant dialogue trees
- `data/outings.json` — keyed by confidant display name. Renaming a confidant means updating `confidant`, `with[]`, and every `also{}` key or those records silently detach
- `guide/src/facts/jazzClub.ts` — Jazz Club drinks and the Sunday skill calendar
- `data/negotiation.json` — negotiation Q&A per personality (gloomy, irritable, timid, upbeat)
- `data/fusion/*.json` — compendium, arcana chart, recipes, warden requests
- `guide/src/facts/{crosswords,darts,twinOutings}.ts` — minigame tables until they become JSON

**Three data conventions that are easy to break:**

1. Confidant `values[]` store points **with** a matching-arcana Persona equipped. The index-aligned optional `wo[]` array stores the points **without** one (`null` where unknown). Parse choices with `guide/src/choice.ts` — values may carry a trailing branch tag (`+0(ROMANCE)`, `+3END`), so a regex anchored on `\+(\d+)$` silently fails.
2. Negotiation answers may carry `unconfirmed: Personality[]`, marking outcomes never verified for Royal. Render those visibly distinct; do not present them as facts.
3. Outings use the same two point columns under different keys (`w` / `wo`, not `values`/`wo`) — convert with `guide/src/outing.ts#asParsed` rather than reimplementing the best-answer maths. Two flags must stay visible in the UI: `partial` (only the scoring answers are documented) and `unverified` (no source corroborates it). `choices[].also` is the cross-confidant payout in group scenes and is the main reason this dataset exists — don't drop it when reshaping records.

Provenance and corrections: `docs/audits/`. Dated audits keep the paths they were written with. Fix a link there only when the target moved.

## iOS app

`bun run ios:data` exports `data/` through `@p5r/guide` into `ios/GuideKit`. `bun run ios:data --check` exits 1 when the committed JSON is stale. The exporter fails on a record it does not understand. Recipe order for the graph and the export is `guide/src/fusion/sortRecipes.ts`.

## Formatting

Prettier with **3-space tabs** and **130 char print width** (see `.prettierrc`). Do not reformat as part of an unrelated change.
