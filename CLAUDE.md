# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Persona 5 Royal guide. The repository is the native iOS app. Facts are JSON in `data/`, checked by `guide/`, and exported into the app. There is no web app in this repo.

## Commands

```bash
bun install                 # Bun 1.5.0, one lockfile at the root
bun run check               # types, schemas, cross-file rules, export, guide tests
bun run ios:data            # Export data/ into ios/GuideKit
bun run ios:data --check    # Exit 1 when the committed export is stale
bun run validate            # Cross-file data rules
bun run release:prepare     # Patch-bump the iOS marketing version (also minor, major)
```

The iOS project is generated from `ios/project.yml` and is not committed. Build steps and the bundle id are in `ios/README.md`. The v1 screen notes are in `ios/DESIGN.md`. `docs/ARCHITECTURE-IOS-FIRST.md` is historical where it still describes a PWA.

## Architecture

**Layout:** `ios/` is the app. `data/` is the facts. `guide/` is the TypeScript that reads them (loader, scoring, outing order, fusion engine) and the Bun workspace `@p5r/guide`. `ios/Config/Version.xcconfig` is the marketing version. `scripts/bump-version.ts` writes that line and opens a `CHANGELOG.md` section. `package.json` has no app version.

**Version rule:** a TestFlight release ships a new marketing version. The release workflow tags `vX.Y.Z` only when `CHANGELOG.md` has a real section for that version. There is no service worker and no `version.json` in this repository. The old rule that `sw.js` must not cache `version.json` belonged to the removed web app.

**Data:** JSON in `data/` is what you edit. The iOS bundle is a generated, committed export.

- `data/confidants/*.json` and `data/confidants.json` — dialogue trees and the roster
- `data/outings.json` — keyed by confidant display name. Renaming a confidant means updating `confidant`, `with[]`, and every `also{}` key or those records silently detach
- `data/jazzClub.json`, `data/crosswords.json`, `data/darts.json`, `data/twinOutings.json`
- `data/negotiation.json` — negotiation Q&A per personality (gloomy, irritable, timid, upbeat)
- `data/fusion/*.json` — compendium, arcana chart, recipes, warden requests
- `data/schema/*.json` — the shapes `scripts/validate-schema.ts` checks

**Three data conventions that are easy to break:**

1. Confidant `values[]` store points **with** a matching-arcana Persona equipped. The index-aligned optional `wo[]` array stores the points **without** one (`null` where unknown). Parse choices with `guide/src/choice.ts` — values may carry a trailing branch tag (`+0(ROMANCE)`, `+3END`), so a regex anchored on `\+(\d+)$` silently fails.
2. Negotiation answers may carry `unconfirmed: Personality[]`, marking outcomes never verified for Royal. Render those visibly distinct; do not present them as facts.
3. Outings use the same two point columns under different keys (`w` / `wo`, not `values`/`wo`) — convert with `guide/src/outing.ts#asParsed` rather than reimplementing the best-answer maths. Two flags must stay visible in the UI: `partial` (only the scoring answers are documented) and `unverified` (no source corroborates it). `choices[].also` is the cross-confidant payout in group scenes and is the main reason this dataset exists — don't drop it when reshaping records.

Provenance and corrections: `docs/audits/`. Dated audits keep the paths they were written with. Fix a link there only when the target moved.

## iOS app

`bun run ios:data` exports `data/` through `@p5r/guide` into `ios/GuideKit`. `bun run ios:data --check` exits 1 when the committed JSON is stale. The exporter fails on a record it does not understand. Recipe order for the graph and the export is `guide/src/fusion/sortRecipes.ts`.

Never edit `ios/GuideKit/.../Resources/*.json` or `expected.json` by hand.

About still links to `https://mcmike0399.github.io/p5r-cheatsheet/privacy.html`. That page is not built from this repo. Leave the live host alone until it is torn down on purpose.

## Releases

CI on a pull request runs data checks and iOS checks when those paths change. The required check is the job named `required`. `release.yml` runs after CI succeeds on a push to `main`. It grants `contents: write` and calls `deploy-testflight.yml`. Miguel approves the `testflight` environment. Testers are the internal group `interno` only.

`scripts/branch-protection.sh` is the ruleset Miguel can apply later. Do not run it with `--apply` unless he asked.

## Formatting

Prettier with **3-space tabs** and **130 char print width** (see `.prettierrc`) for the TypeScript that remains. Do not reformat as part of an unrelated change. Swift uses `ios/.swift-format`.
