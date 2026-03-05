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
- `src/index.tsx` — Bun HTTP server with SPA fallback and `/api/hello` endpoints
- `src/frontend.tsx` — React root bootstrap
- `build.ts` — Custom build script (finds HTML entrypoints in `src/`, runs `Bun.build()` with Tailwind plugin, outputs to `dist/`)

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
      └── CrosswordList (misc/)
```

**State & data flow:**
- `src/context/DataContext.tsx` — React Context providing all data + filtered search functions via `useData()` hook
- `src/hooks/useSearch.ts` — Debounced search hook (150ms default)
- `src/data/loader.ts` — Synchronous data loader that imports all JSON files and structures them
- `src/data/crosswords.ts` — Crossword data (hardcoded array)
- `src/types/index.ts` — All TypeScript interfaces (Confidant, Negotiation, CrosswordItem, etc.)
- `src/utils/` — Helper functions for confidant display, negotiation formatting, search highlighting

**Data:** Static JSON files loaded via imports, served through React Context.
- `src/data/confidants/*.json` — 19 confidant dialogue trees (one file per confidant)
- `src/data/negotiation.json` — Shadow negotiation Q&A with outcomes per personality type (gloomy, irritable, timid, upbeat)

## Formatting

Prettier with **3-space tabs** and **130 char print width** (see `.prettierrc`). Path alias `@/*` maps to `./src/*`.
