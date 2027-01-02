# Treasure-demon fusion rules — sources and algorithm

This file documents the P5R treasure-demon ("rare persona") fusion rules consumed by
`guide/src/fusion/engine.ts`.

## Sources

Primary source (canonical P5R implementation):

* **chinhodado/persona5_calculator** — `data/Data5Royal.ts` (`rarePersonaeRoyal`,
  `rareCombosRoyal`) and `src/FusionCalculator.ts` (`fuseRare`).
  * `rarePersonaeRoyal` order: Crystal Skull, Koh-i-Noor, Queen's Necklace, Regent,
    Stone of Scone, Orlov, Emperor's Amulet, Hope Diamond, Orichalcum.
  * `rareCombosRoyal` maps each arcana to a 9-element array of rank shifts in that
    same order.
  * URL: <https://github.com/chinhodado/persona5_calculator>

Cross-checked against:

* **aqiu384/megaten-fusion-tool** — `src/app/p5/data/roy-element-chart.json`
  (`elems`, `races`, `table`). The entire `table` matches chinhodado's
  `rareCombosRoyal` value-for-value, including the Royal-only `Faith` and
  `Councillor` columns and the Royal-only treasure demon `Orichalcum`.
  * URL: <https://github.com/aqiu384/megaten-fusion-tool>
* **Megami Tensei Wiki — Treasure Demon** and **GameRant P5R treasure-demon guide** —
  both reproduce the same per-arcana rank-shift table for the base-P5 arcanas and
  for `Councillor`, but **differ on the `Faith` column** (see "Discrepancies").
  * URLs: <https://megamitensei.fandom.com/wiki/Treasure_Demon>,
    <https://gamerant.com/persona-5-royal-treasure-demons-find-beat-use/>

## Data shape

`treasureRules.json` is an array of objects:

```json
{
  "treasure": "<treasure demon name>",
  "shifts": {
    "<arcana>": <signed integer rank shift>,
    ...
  }
}
```

This is a richer shape than the provisional `{ "treasure": ..., "rankShift": ... }`
contract because P5R's real mechanic requires a **per-arcana** shift, not a single
global shift. The engine must consume `shifts[normalPersona.arcana]`.

## Exact algorithm (matching chinhodado/aqiu384)

To fuse a treasure demon `T` with a normal persona `N`:

1. Look up `T` in `treasureRules.json` and read `shifts[N.arcana]`. Call this
   `modifier`.
2. Build the list `personae` of all personas in `N.arcana`, sorted ascending by
   base level. This list includes normal, DLC, special, and max personas that
   occupy rank positions in that arcana. Treasure demons are **not** in normal
   arcanas, so they do not appear.
3. Find `index = personae.indexOf(N)`.
4. Compute `targetIndex = index + modifier`.
5. If `targetIndex` is out of bounds, the fusion is impossible (`undefined` / no
   result). (chinhodado returns `null`; the project engine may mirror that.)
6. If the persona at `targetIndex` is a special fusion or treasure demon, walk in
   the direction of `modifier` (increment if positive, decrement if negative) until
   a valid normal result is found or the list ends.
7. Return the resulting persona.

Note: the project currently treats `dlc` personas as non-results but may include
 them as ingredients. The engine packet decides whether DLC personas appear in
`personae`; the data contract only supplies the canonical rank-shift table.

## Anchor checks verified against sources

| Ingredients | Expected result | Source confirming |
|---|---|---|
| Queen's Necklace + Pixie | Saki Mitama (Lovers Lv6) | chinhodado (+1 Lovers shift), aqiu384, GameRant |
| Regent + Saki Mitama | Pixie (Lovers Lv2) | chinhodado (-1 Lovers shift), aqiu384, GameRant |
| Regent + Cait Sith | Jack Frost (Magician Lv11) | chinhodado (+1 Magician shift), aqiu384, GameRant |
| Queen's Necklace + Cait Sith | Jack-o'-Lantern (Magician Lv2) | chinhodado (-1 Magician shift), aqiu384, GameRant |

## Discrepancies and incidents

1. **`Faith` arcana values in wiki/GameRant vs. calculators.**
   The Megami Tensei Wiki and GameRant tables list almost every treasure demon as
   `+2` for `Faith`, while chinhodado and aqiu384's megaten-fusion-tool give a
   mixed pattern (e.g., Regent `-1`, Crystal Skull `+1`, Orichalcum `+2`). Because
   the two independently maintained calculators agree exactly on the full P5R
   table including the Royal-only `Faith`/`Councillor` columns and `Orichalcum`,
   this file follows the calculator data and marks the wiki/GameRant `Faith`
   column as **unconfirmed / likely erroneous**.

2. **Packet test case `Regent + Pixie = Saki Mitama`.**
   The iter-4 STEERING packet lists `fuse(Regent, Pixie)` as a known-correct anchor
   that must yield Saki Mitama. Canonical sources (chinhodado, aqiu384, wiki)
   all give **Regent + Lovers = -1**. With Pixie at index 0 in the Lovers arcana,
   a `-1` shift is out of bounds, so `Regent + Pixie` has no valid treasure-fusion
   result at base level. The symmetric correct anchor is
   **Regent + Saki Mitama = Pixie** (see table above). The equivalent anchor that
   does yield Saki Mitama is **Queen's Necklace + Pixie = Saki Mitama** because
   Queen's Necklace has `+1` for Lovers. This is flagged to the Expert/engine
   packet; no data was fabricated to force the incorrect anchor.
