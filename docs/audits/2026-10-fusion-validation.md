# Fusion data validation — 2026-10-11

Scope: every stored field in all five fusion JSON datasets. This is a fresh comparison,
not a reuse of the June/August reports. No fusion JSON corrections were necessary.
The documentation did contain incorrect Royal facts and examples; those are corrected.

## Sources and evidence

Source-owner datasets downloaded on 2026-10-11:

- [chinhodado Royal persona data](https://github.com/chinhodado/persona5_calculator/blob/802422dad1f5b9eee441e594e738aceaeb9e5a85/data/PersonaDataRoyal.ts)
  and [Royal chart, recipes and treasure shifts](https://github.com/chinhodado/persona5_calculator/blob/802422dad1f5b9eee441e594e738aceaeb9e5a85/data/Data5Royal.ts).
  Repository revision: `802422dad1f5b9eee441e594e738aceaeb9e5a85`.
- [aqiu384 Royal datasets](https://github.com/aqiu384/megaten-fusion-tool/tree/0b207612f6cdcff092e62af16f5c355271a1d892/src/app/p5/data):
  `roy-demon-data.json`, `roy-special-recipes.json`, `roy-fusion-chart.json`,
  `roy-element-chart.json`, `roy-demon-unlocks.json`, `roy-fusion-prereqs.json`.
  Repository revision: `0b207612f6cdcff092e62af16f5c355271a1d892`.
- [RPG Site's firsthand Strength request guide](https://www.rpgsite.net/feature/5486-persona-5-royal-strength-confidant-fusion-solutions-guide)
  freshly checked for all ten Royal requests, required skills and ability rewards;
  [Royal request gameplay recording](https://www.youtube.com/watch?v=xudTgVnXs8o)
  located as primary audiovisual evidence, but video frames were not accessible in this environment.

These calculators are primary sources for their own data and implementation, not official
Atlus specifications or independently replayed game tests. Their agreement is useful
corroboration; it does not establish that both can never share an error.

## Exhaustive comparison results

| Dataset | Coverage | Result |
|---|---|---|
| Personas | 232 name/arcana/base-level records; all `special`, `treasure`, `dlc`, `max` flags | Exact match after documented normalization |
| Special recipes | 24 results, all 94 ingredient references | Exact match in both calculators, ingredient order ignored |
| Arcana chart | All 576 possible ordered cells: 522 defined, 54 intentionally absent | Exact match in both calculators |
| Treasure shifts | All 9 treasures × 24 arcana = 216 values | Exact match in both calculators |
| Warden requests | All 10 ranks, personas, required skills, and 5 ability rewards | Match Royal guide |

Normalization: `Hanged` → `Hanged Man`, `Arsene` → `Arsène`; the historical
`Mithra` → `Mitra` alias is accepted, although the freshly downloaded aqiu384
special recipe already uses `Mitra`. The locally intentional `max: true` on
Satanael is retained: it represents its NG+ story requirement, rather than a
max-confidant flag in chinhodado's source. All special results/ingredients and
warden personas resolve to stored compendium names. No duplicate persona names.
Flags total: 24 special, 9 treasure, 25 DLC, 22 max/top including Satanael.

## Documentation corrections

The corrected facts below follow the linked Royal calculator datasets:

- `fusionChart.sources.md` incorrectly placed Satanael in World and said it was
  the only World persona. Satanael is **Fool, level 95**; World has the two
  Izanagi-no-Okami variants.
- `personas.sources.md` incorrectly called Orichalcum DLC. It is a Royal-exclusive
  Faith treasure demon and has no DLC flag in either stored/source persona data.
- `SCHEMA.md` examples contained vanilla/wrong levels, arcanas and recipes
  (including Jack Frost level 19, Regent Star level 9, and a nonexistent Ariadne
  special recipe). Examples now use actual stored Royal values and requests.
- `SCHEMA.md` described DLC as never fusable and max-confidant personas as never
  normal fusion results. Source calculators allow unlocked DLC and max-confidant
  fusion; the documentation now distinguishes those facts from engine limitations.

## Remaining context and implementation limits

The stored JSON is consistent with both sources. These limitations are visible
in the current code but changing fusion behavior is outside this data pass:

- The engine excludes DLC **results** while allowing DLC ingredients. Installed
  DLC can be fused in Royal; its inclusion also affects result ordering. See
  [source calculator](https://github.com/chinhodado/persona5_calculator/blob/802422dad1f5b9eee441e594e738aceaeb9e5a85/src/FusionCalculator.ts)
  and the DLC setup in its [Royal entry point](https://github.com/chinhodado/persona5_calculator/blob/802422dad1f5b9eee441e594e738aceaeb9e5a85/indexRoyal.html).
- The local compendium has no detailed unlock requirements. The freshly checked
  `roy-demon-unlocks.json` distinguishes 23 max-confidant unlocks, story/Mementos
  requirements, and DLC ownership. `max` alone is insufficient to explain them.
- Treasure recipes assume stored base levels. Royal uses the non-treasure
  ingredient's current level; the source-owner's [mechanics reference](https://aqiu384.github.io/megaten-database/p5r/metaverse)
  documents this distinction. A correct shift table does not validate recipes
  for a persona the player has already leveled up.
- The longstanding Faith treasure-table disagreement with some guide/wiki
  tables remains. Both freshly downloaded source-owner calculators agree with
  our 9 Faith values; no disputed values were changed without game evidence.

Earlier audits are historical, not current validation evidence. In particular,
`p5r-gaps.md`'s empty-treasure-dataset finding was already addressed before this
pass, and its clamping explanation should not be used as the present algorithm.
