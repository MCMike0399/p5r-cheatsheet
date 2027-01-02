# Persona compendium sources

## Primary source

- **chinhodado/persona5_calculator** — `data/PersonaDataRoyal.js` (P5R persona list)
  <https://github.com/chinhodado/persona5_calculator/blob/master/data/PersonaDataRoyal.js>

This file was used as the single authoritative open dataset for Persona 5 Royal.
It contains every registerable/fusable persona in Royal, including the Royal-only
Councillor and Faith arcana, and DLC entries.

## Field mapping

| Our field | Source field / derivation |
|-----------|---------------------------|
| `name`    | persona key (string)      |
| `arcana`  | `arcana`, with `Hanged` normalized to `Hanged Man` to match the frozen `Arcana` type |
| `level`   | `level` (base/registration level) |
| `special` | `special` (exact-recipe-only personas) |
| `treasure`| `rare` (treasure demons; Regent, Queen's Necklace, Stone of Scone, Koh-i-Noor, Orlov, Emperor's Amulet, Hope Diamond, Crystal Skull) |
| `dlc`     | `dlc` (DLC personas) |
| `max`     | `max` (max-confidant/top personas), plus `Satanael` explicitly flagged `max` per schema guidance |

## Deviations / known items

- `Satanael` is marked `special: true` by the source and is also the Royal NG+
  ultimate/top persona. Per the project schema guidance (`max:true` for
  story/locked top personas, e.g. Satanael) we added `max: true` in addition to
  the source's `special: true`.
- The `Hanged` arcana string in the source was normalized to `Hanged Man` to
  match the frozen `Arcana` union in `guide/src/types/fusion.ts`.
- All false/undefined flags were omitted, as required by the schema.

## Count

232 personas total:

- 9 treasure demons (8 base + Royal-exclusive treasure demon `Orichalcum`; it is not DLC)
- 25 DLC personas (source flag)
- 24 special-fusion-only personas (source flag)
- 22 max/top personas (21 from source flag + `Satanael` explicitly flagged `max` per schema guidance)

## INDETERMINATE / EXTERNAL items

None. All 232 entries were ported directly from the source dataset and passed
schema validation (unique names, valid arcana, positive integer levels) and the
project build.
