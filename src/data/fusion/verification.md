# Fusion dataset verification — P-VERIFY-FUSION

Packet: **P-VERIFY-FUSION** — Verify the fusion dataset against authoritative P5R sources.  
Game: **Persona 5 Royal** (Councillor & Faith arcana included).  
Date: 2026-06-25.

## Sources used

- **aqiu384/megaten-fusion-tool** — P5R data modules (canonical open-source fusion calculator).
  - Special recipes: `src/app/p5/data/roy-special-recipes.json`
  - Persona list + arcana/levels: `src/app/p5/data/roy-demon-data.json`
  - Arcana chart: `src/app/p5/data/roy-fusion-chart.json`
- **Megami Tensei Wiki (Fandom)** — English P5R reference.
  - `Confidant/Caroline_&_Justine` — Strength confidant warden requests, rewards, and required skills.
  - `Special_fusion` — P5R special-fusion table.
  - `Arsène` — confirms Royal-specific spelling and P5R persona list.
- **TheGamer / Pro Game Guides / RPG Site** — P5R Strength confidant guides (cross-check for rank 9 Bugs and rewards).

## Warden requests (Caroline & Justine / Strength Confidant)

All 10 ranks confirmed against the Megami Tensei Wiki P5R table and cross-checked with TheGamer / Pro Game Guides.

| Rank | Persona | Required skill | Reward | Status |
|------|---------|----------------|--------|--------|
| 1 | Jack Frost | Mabufu | Group Guillotine | Confirmed |
| 2 | Ame-no-Uzume | Frei | — | Confirmed |
| 3 | Flauros | Tarukaja | Lockdown | Confirmed |
| 4 | Phoenix | Counter | — | Confirmed (user-known-good) |
| 5 | Setanta | Rakukaja | Special Treatment | Confirmed |
| 6 | Neko Shogun | Dekaja | — | Confirmed |
| 7 | Lachesis | Tetraja | — | Confirmed |
| 8 | Hecatoncheires | Masukunda | Guillotine Booster | Confirmed |
| 9 | **Bugs** | Samarecarm | — | **Confirmed** — Bugs is the real P5R rank-9 request (Fool Lv.49, special fusion: Pixie + Pisaca + Hariti). |
| 10 | Seth | High Counter | VIP Treatment | Confirmed |

**Corrections:** None. The suspected rank-9 entry "Bugs" is correct.

## Special-recipe completeness

The current `specialRecipes.json` contains **24 special fusions**. This matches the non-empty recipe count in aqiu384's `roy-special-recipes.json` and the Megami Tensei Wiki P5R special-fusion list.

Confirmed entries (result + ingredients):

- Alice ← Belial, Nebiros
- Ardha ← Shiva, Parvati
- Asura ← Jikokuten, Zouchouten, Koumokuten, Bishamonten
- Black Frost ← Jack-o'-Lantern, Jack Frost, King Frost
- Bugs ← Pixie, Pisaca, Hariti
- Chi You ← White Rider, Hecatoncheires, Thor, Cu Chulainn, Yoshitsune
- Flauros ← Berith, Eligor, Orobas
- Hell Biker ← Archangel, Matador, Decarabia
- Izanagi-no-Okami ← Yamata-no-Orochi, Throne, Inugami, Raja Naga, Barong, Norn
- Izanagi-no-Okami Picaro ← Okuninushi, Orthrus, Kali, Mithras, Cu Chulainn, Lucifer
- Kohryu ← Seiryu, Byakko, Suzaku, Genbu
- Lucifer ← Anubis, Ananta, Trumpeter, Michael, Metatron, Satan
- Metatron ← Principality, Power, Dominion, Melchizedek, Sandalphon, Michael
- Michael ← Gabriel, Raphael, Uriel
- Neko Shogun ← Kodama, Sudama, Anzu
- Ongyo-Ki ← Kin-Ki, Sui-Ki, Fuu-Ki
- Satanael ← Arsène, Anzu, Ishtar, Satan, Lucifer, Michael
- Seth ← Isis, Thoth, Anubis, Horus
- Shiva ← Barong, Rangda
- Sraosha ← Mitra, Mithras, Melchizedek, Lilith, Gabriel
- Tam Lin ← Cait Sith, High Pixie, Leanan Sidhe
- Trumpeter ← White Rider, Red Rider, Black Rider, Pale Rider
- Vasuki ← Naga, Ananta, Raja Naga
- Yoshitsune ← Shiki-Ouji, Arahabaki, Okuninushi, Yatagarasu, Futsunushi

**Notes / discrepancies resolved:**

- The Megami Tensei Wiki `Special_fusion` P5R table sometimes truncates multi-ingredient recipes to four columns (e.g., Izanagi-no-Okami, Satanael, Lucifer). The full ingredient lists are confirmed by aqiu384's P5R dataset and the per-persona wiki pages.
- aqiu384 spells the starter persona "Arsene" (no diacritic) and the Temperance persona "Mithra"; this dataset uses the Royal-correct spellings **Arsène** and **Mitra**, keeping names consistent with `personas.json` and the in-game compendium.

**Corrections:** None.

## Persona arcana / levels (spot-check)

A full programmatic comparison of `personas.json` against aqiu384 `roy-demon-data.json` found:

- **232 personas** in both datasets.
- **0 arcana mismatches** (after mapping aqiu384's `Hanged` → `Hanged Man`).
- **0 level mismatches**.
- The only naming differences are the intentional Royal spellings **Arsène** and **Mitra** (see above).

Sample confirmations:

- Phoenix — Faith, Lv.21
- Bugs — Fool, Lv.49, `special: true`
- Seth — Tower, Lv.51
- Satanael — Fool, Lv.95, `special: true`, `max: true`
- Izanagi-no-Okami — World, Lv.80, `special: true`, `dlc: true`

## Arcana fusion chart (spot-check)

The existing `fusionChart.json` was compared against aqiu384's `roy-fusion-chart.json` and chinhodado's `arcana2CombosRoyal`. Every defined cell matches the authoritative P5R chart. The chart omits impossible arcana pairings (e.g., Judgement × Chariot, Judgement × Justice, Judgement × Strength, Judgement × Death, and all World × non-World pairs). This is consistent with the source data; the `FusionChart` TypeScript contract stores only valid resulting arcanas, so impossible cells are left unset rather than invented.

Sample confirmed cells:

- Fool + Magician → Death
- Fool + Fortune → Faith
- Magician + Emperor → Faith
- Lovers + Emperor → Fool
- Death + Temperance → Hanged Man

## Cross-reference invariants

```text
OK personas:232 special:24 wardens:10
```

All special-recipe results and ingredients resolve to names in `personas.json`, and all warden-request personas exist in `personas.json`. No duplicate persona names.

## INDETERMINATE items

None. Every checked value was confirmable across at least two sources.

## Conclusion

The Iteration-1 fusion dataset is **correct and complete** for Persona 5 Royal. No corrections were required; only this verification report was added.
