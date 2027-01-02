# Sources: `fusionChart.json`

## Primary source

- **chinhodado/persona5_calculator** — `data/Data5Royal.ts`, `arcana2CombosRoyal` array.  
  Raw file: https://raw.githubusercontent.com/chinhodado/persona5_calculator/master/data/Data5Royal.ts  
  Repository: https://github.com/chinhodado/persona5_calculator

This repository is the same authoritative source family referenced in `data/fusion/SCHEMA.md`. The `arcana2CombosRoyal` array contains the full Persona 5 Royal 2-persona arcana combination table.

## Transformation applied

- The source shortens the arcana name to `"Hanged"`; this file uses the canonical `"Hanged Man"` required by `guide/src/types/fusion.ts`.
- The source only lists each unordered pair once; the JSON was expanded so that `chart[A][B] === chart[B][A]`.
- Same-arcana diagonal entries `chart[A][A] = A` were added explicitly, matching the `FusionChart` contract.

## Unconfirmed / omitted cells

- **World × non-World arcana**: the source only includes `World + World`.
  In Royal, World contains the DLC personas `Izanagi-no-Okami` and its Picaro
  variant. `Satanael` belongs to Fool. The source does not define World pairings
  with other arcana; these cells were **not invented**. The `World` row contains
  only `"World": "World"`, following the source's diagonal convention.
