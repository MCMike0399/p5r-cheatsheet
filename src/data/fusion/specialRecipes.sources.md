# `specialRecipes.json` sources

## Primary source

- **chinhodado/persona5_calculator** `master` branch
  - `data/Data5Royal.ts` — `specialCombosRoyal` array (Persona 5 Royal exact-ingredient recipes).
  - `data/PersonaDataRoyal.ts` — canonical Royal persona names used to validate every `result` and `ingredients[]` entry.

The recipe names were copied verbatim from `specialCombosRoyal` and sorted alphabetically by `result`.

## Cross-check

- **aqiu384/megaten-fusion-tool** `src/app/p5/data/roy-special-recipes.json` was used as a sanity check. The non-empty recipe sets are functionally identical; the only material naming differences are in `Satanael` (`Arsène` in chinhodado vs `Arsene` in aqiu384) and `Sraosha` (`Mitra` vs `Mithra`). This packet follows the chinhodado naming to stay consistent with `PersonaDataRoyal.ts`.

## Omissions

- Treasure demons (`Regent`, `Queen's Necklace`, `Stone of Scone`, `Koh-i-Noor`, `Orlov`, `Emperor's Amulet`, `Hope Diamond`, `Crystal Skull`, `Orichalcum`) appear in aqiu384's special-recipes file with empty ingredient lists. They are excluded from `specialRecipes.json` because the frozen `SpecialRecipe` contract requires every recipe to have at least two named ingredients; treasure demons are instead flagged `treasure: true` in `personas.json` (owner: P-DATA-PERSONAS).

## Confirmability

All 24 non-empty special recipes in `specialCombosRoyal` were confirmed against `PersonaDataRoyal.ts` persona keys. No items were skipped.
