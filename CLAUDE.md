# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Persona 5 Royal cheatsheet web app — a gaming guide providing confidant dialogue responses, shadow negotiation tables, and crossword answers. Built with Bun, React 19, and TypeScript.

## Commands

```bash
bun install              # Install dependencies
bun dev                  # Hot-reload dev server
bun run build            # Production build to dist/
bun run bump             # Patch-bump the version in package.json (also :minor, :major)
bun run publish          # Bump + build + deploy to GitHub Pages
bun run publish:same     # Redeploy without bumping
```

No test runner or linter is configured. Type-check with `bunx tsc --noEmit`.

## Architecture

**Runtime:** Bun (used as both runtime and bundler — no Node.js, no Webpack/Vite).

**Entry points:**
- `src/index.tsx` — Bun HTTP server with SPA fallback, `/api/hello` endpoints, and dev-only routes serving `public/`
- `src/frontend.tsx` — React root bootstrap
- `build.ts` — Custom build script (finds HTML entrypoints in `src/`, runs `Bun.build()` with Tailwind plugin, outputs to `dist/`), then copies `public/` verbatim and injects the PWA tags into the emitted `index.html`

**PWA:** `public/` holds `manifest.webmanifest`, `sw.js` and the icon set. These are
kept out of `src/index.html` on purpose — Bun content-hashes anything it can resolve
from the HTML, and these need stable URLs. All paths are relative because the site is
served from a GitHub Pages subpath. `build.ts` stamps a build id into `sw.js` so each
deploy gets a fresh cache.

**Versioning & auto-update:** `package.json`'s `version` is the single source of truth.
`build.ts` bakes it into the bundle (`__APP_VERSION__` / `__BUILD_ID__` defines, read
through `src/version.ts`) *and* writes the same values to `dist/version.json`.
`useVersionCheck` polls that file every 15 minutes — paused while the tab is hidden,
re-run on focus — and `UpdateBanner` offers a one-tap reload. Three things this
depends on, all easy to break:

- `sw.js` must never cache `version.json`, or a stale copy makes the app compare
  against itself and never update.
- `bun run publish` bumps the patch version first. A deploy that reuses a version
  tells nobody to refresh.
- Reading `__APP_VERSION__` directly throws under `bun dev` (no `define` there) —
  always go through `src/version.ts`, which guards with `typeof`.

**UI structure:** Modular component architecture. No React Router — tab-based navigation with state managed in `AppContent.tsx`.

**Key component hierarchy:**
```
App (src/App.tsx) → DataProvider → AppContent (src/AppContent.tsx)
  ├── SearchBar (layout/) — global search, 2+ char minimum, debounced
  ├── BottomTabBar (layout/) — tab nav: Home, Confidants, Negotiations, Misc
  └── Content (routed by activeTab state)
      ├── HomeScreen (home/)
      ├── ConfidantGrid → ConfidantCard → ConfidantView (confidants/)
      ├── OutingsScreen → OutingCard / JazzClub (outings/)
      ├── NegotiationsListView (negotiations/)
      ├── FusionScreen → PersonaSearch / FusionGraph (fusion/)
      └── CrosswordList / DartsList / TwinOutingsList (misc/)
```

`ConfidantView` also renders that confidant's `OutingCard`s below the ranks, so the
card component has to work in both a per-confidant and an all-confidants context
(`showConfidant` prop).

`BottomTabBar` is mobile-only; from `lg` up `SideNav` takes over. Both read the
shared tab list in `components/layout/tabs.ts` — add a tab there, not in each nav.

**State & data flow:**
- `src/context/DataContext.tsx` — React Context providing all data + filtered search functions via `useData()` hook
- `src/hooks/useSearch.ts` — Debounced search hook (150ms default)
- `src/data/loader.ts` — Synchronous data loader that imports all JSON files and structures them
- `src/data/crosswords.ts` — Crossword data (hardcoded array)
- `src/types/index.ts` — All TypeScript interfaces (Confidant, Negotiation, CrosswordItem, etc.)
- `src/utils/` — Helper functions for confidant display, negotiation formatting, search highlighting

**Data:** Static JSON/TS files loaded via imports, served through React Context.
- `src/data/confidants/*.json` — 20 confidant dialogue trees (one file per confidant)
- `src/data/outings.json` — hangout outings, SNS invitations, study/movie/Leblanc events and trips, **keyed by confidant display name**; renaming a confidant means updating `confidant`, `with[]` and every `also{}` key or those records silently detach
- `src/data/jazzClub.ts` — Kichijoji Jazz Club drink effects and Sunday skill calendar
- `src/data/negotiation.json` — Shadow negotiation Q&A per personality type (gloomy, irritable, timid, upbeat)
- `src/data/fusion/*.json` — persona compendium, arcana chart, special/treasure recipes, warden requests
- `src/data/{crosswords,darts,twinOutings}.ts` — minigame reference data

**Three data conventions that are easy to break:**

1. Confidant `values[]` store points **with** a matching-arcana Persona equipped. The
   index-aligned optional `wo[]` array stores the points **without** one (`null` where
   unknown). Parse choices with `utils/choice.ts` — values may carry a trailing branch
   tag (`+0(ROMANCE)`, `+3END`), so a regex anchored on `\+(\d+)$` silently fails.
2. Negotiation answers may carry `unconfirmed: Personality[]`, marking outcomes never
   verified for Royal. Render those visibly distinct; do not present them as facts.
3. Outings use the same two point columns under different keys (`w` / `wo`, not
   `values`/`wo`) — convert with `utils/outing.ts#asParsed` rather than reimplementing
   the best-answer maths. Two flags must stay visible in the UI: `partial` (only the
   scoring answers are documented) and `unverified` (no source corroborates it).
   `choices[].also` is the cross-confidant payout in group scenes and is the main
   reason this dataset exists — don't drop it when reshaping records.

Provenance and corrections: `docs/audits/`.

## iOS app

A SwiftUI app lives under `ios/`. `src/data` is still the only place facts are edited. `bun run ios:data` exports that data into `ios/GuideKit`; `bun run ios:data --check` exits 1 when the committed JSON is stale. The exporter fails on a record it does not understand. Recipe order for the graph and the export is `src/fusion/sortRecipes.ts` (fewest ingredients, then lowest combined level). The Xcode project is generated from `ios/project.yml` and is not committed. Build steps and the settled bundle id are in `ios/README.md`. The screen split is in `ios/DESIGN.md`.

## Formatting

Prettier with **3-space tabs** and **130 char print width** (see `.prettierrc`). Path alias `@/*` maps to `./src/*`.
