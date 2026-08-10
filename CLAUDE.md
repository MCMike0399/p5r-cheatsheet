# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Persona 5 Royal cheatsheet web app — a gaming guide providing confidant dialogue responses, shadow negotiation tables, and crossword answers. Built with Bun, React 19, and TypeScript.

## Commands

```bash
bun install              # Install dependencies
bun dev                  # Hot-reload dev server
bun run build            # Production build to dist/
bun run publish          # Build + deploy to GitHub Pages
```

No test runner or linter is configured.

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

**UI structure:** Modular component architecture. No React Router — tab-based navigation with state managed in `AppContent.tsx`.

**Key component hierarchy:**
```
App (src/App.tsx) → DataProvider → AppContent (src/AppContent.tsx)
  ├── SearchBar (layout/) — global search, 2+ char minimum, debounced
  ├── BottomTabBar (layout/) — tab nav: Home, Confidants, Negotiations, Misc
  └── Content (routed by activeTab state)
      ├── HomeScreen (home/)
      ├── ConfidantGrid → ConfidantCard → ConfidantView (confidants/)
      ├── NegotiationsListView (negotiations/)
      ├── FusionScreen → PersonaSearch / FusionGraph (fusion/)
      └── CrosswordList / DartsList / TwinOutingsList (misc/)
```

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
- `src/data/hangouts.ts` — extra hangout ranks merged in by the loader, **keyed by display name**; renaming a confidant means updating this key too or its hangouts silently vanish
- `src/data/negotiation.json` — Shadow negotiation Q&A per personality type (gloomy, irritable, timid, upbeat)
- `src/data/fusion/*.json` — persona compendium, arcana chart, special/treasure recipes, warden requests
- `src/data/{crosswords,darts,twinOutings}.ts` — minigame reference data

**Two data conventions that are easy to break:**

1. Confidant `values[]` store points **with** a matching-arcana Persona equipped. The
   index-aligned optional `wo[]` array stores the points **without** one (`null` where
   unknown). Parse choices with `utils/choice.ts` — values may carry a trailing branch
   tag (`+0(ROMANCE)`, `+3END`), so a regex anchored on `\+(\d+)$` silently fails.
2. Negotiation answers may carry `unconfirmed: Personality[]`, marking outcomes never
   verified for Royal. Render those visibly distinct; do not present them as facts.

Provenance and corrections: `docs/audits/`.

## Formatting

Prettier with **3-space tabs** and **130 char print width** (see `.prettierrc`). Path alias `@/*` maps to `./src/*`.
