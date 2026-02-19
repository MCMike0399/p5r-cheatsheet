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
- `src/index.tsx` — Bun HTTP server with SPA fallback and a few `/api/hello` endpoints
- `src/frontend.tsx` — React root bootstrap
- `build.ts` — Custom build script (finds HTML entrypoints in `src/`, runs `Bun.build()` with Tailwind plugin, outputs to `dist/`)

**UI:** Single-file component architecture in `src/App.tsx` (~1100 lines). Contains all components, context providers, and state logic. No React Router — tab-based navigation with state.

**Key component hierarchy:**
```
App → DataProvider → AppContent
  ├── Header (tab nav: Home, Confidants, Negotiations, Misc)
  ├── Search bar (global, 4+ char minimum, auto-switches tabs)
  └── Content (routed by activeTab)
      ├── ConfidantGrid → ConfidantCard → EnhancedConfidantView
      ├── ImprovedNegotiationsListView (filterable by personality)
      └── CrosswordList
```

**Data:** Static JSON files loaded via imports, served through React Context (`DataContext`/`useData()`).
- `src/data/confidants/*.json` — 19 confidant dialogue trees (one file per confidant)
- `src/data/negotiation.json` — Shadow negotiation Q&A with outcomes per personality type

Crossword data is hardcoded in `App.tsx`.

## Formatting

Prettier with **3-space tabs** and **130 char print width** (see `.prettierrc`). Path alias `@/*` maps to `./src/*`.
