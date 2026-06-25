# P5R Fusion Dataset — Gap Audit (Wave 4)

Scope: verify the fusion-relevant dataset (`personas.json`, `specialRecipes.json`,
`fusionChart.json`, `wardenRequests.json`, `treasureRules.json`) against canonical
P5R sources and flag any remaining omissions or incorrect mechanics.

Sources used:

- **chinhodado/persona5_calculator** — `data/PersonaDataRoyal.js`, `data/Data5Royal.ts`
  (`specialCombosRoyal`, `rarePersonaeRoyal`, `rareCombosRoyal`).
- **aqiu384/megaten-fusion-tool** — `src/app/p5/data/roy-demon-data.json`,
  `roy-special-recipes.json`, `roy-fusion-chart.json`, `roy-fusion-prereqs.json`,
  `roy-demon-unlocks.json`.
- **Megami Tensei Wiki** — *List of Persona 5 Royal Personas* (cross-check for
  max-confidant / date-restricted personas and DLC identification).

All name-level comparisons normalize the trivial `Hanged` ↔ `Hanged Man` and
`Arsene` ↔ `Arsène` / `Mithra` ↔ `Mitra` differences that are due to the
project's frozen naming convention, not actual missing personas.

---

## 1. Persona coverage

**Status: COMPLETE — no missing personas.**

The project contains **232 personas**, identical to the canonical P5R lists from
chinhodado and aqiu384. Breakdown:

| Category | Count | Names (project convention) |
|----------|-------|----------------------------|
| Base compendium (non-DLC, non-treasure) | 198 | (all standard Royal personas) |
| Treasure demons | 9 | Crystal Skull, Koh-i-Noor, Queen's Necklace, Regent, Stone of Scone, Orlov, Emperor's Amulet, Hope Diamond, Orichalcum |
| DLC personas | 25 | Orpheus F, Orpheus F Picaro, Izanagi, Izanagi Picaro, Orpheus, Orpheus Picaro, Raoul, Athena, Athena Picaro, Ariadne, Ariadne Picaro, Asterius, Asterius Picaro, Thanatos, Thanatos Picaro, Magatsu-Izanagi, Magatsu-Izanagi Picaro, Kaguya, Kaguya Picaro, Tsukiyomi, Tsukiyomi Picaro, Messiah, Messiah Picaro, Izanagi-no-Okami, Izanagi-no-Okami Picaro |

**Cross-check result:** every name/arcana/level triple in chinhodado's
`personaMapRoyal` and in aqiu384's `roy-demon-data.json` is present in
`personas.json`. No personas from the canonical Royal compendium are missing.

**Proposed additions:** none.

**Priority:** —

---

## 2. Special recipes

**Status: COMPLETE — all 24 P5R special-fusion personas are covered.**

`specialRecipes.json` contains exactly the 24 non-empty special recipes from
chinhodado's `specialCombosRoyal` and aqiu384's `roy-special-recipes.json`.
Ingredient lists are identical after name normalization.

Verified special personas/recipes:

- Alice, Ardha, Asura, Black Frost, Bugs, Chi You, Flauros, Hell Biker,
  Izanagi-no-Okami, Izanagi-no-Okami Picaro, Kohryu, Lucifer, Metatron,
  Michael, Neko Shogun, Ongyo-Ki, Satanael, Seth, Shiva, Sraosha, Tam Lin,
  Trumpeter, Vasuki, Yoshitsune.

**Proposed additions:** none.

**Priority:** —

---

## 3. DLC personas

**Status: COMPLETE — the 25 DLC personas match P5R's DLC set.**

The project's `dlc: true` set matches both chinhodado and aqiu384 exactly:

- Izanagi / Izanagi Picaro
- Orpheus / Orpheus Picaro
- Orpheus F / Orpheus F Picaro
- Ariadne / Ariadne Picaro
- Asterius / Asterius Picaro
- Thanatos / Thanatos Picaro
- Magatsu-Izanagi / Magatsu-Izanagi Picaro
- Kaguya / Kaguya Picaro
- Tsukiyomi / Tsukiyomi Picaro
- Messiah / Messiah Picaro
- Athena / Athena Picaro
- Izanagi-no-Okami / Izanagi-no-Okami Picaro
- Raoul

No missing or extra DLC entries.

**Proposed additions:** none (data is complete; engine-side enablement is a
mechanics item, see §4).

**Priority:** —

---

## 4. Mechanics / fusion rules still lacking

### 4.1 Treasure-demon fusion rules — **HIGH priority**

`src/data/fusion/treasureRules.json` is currently seeded as `[]`. P5R treasure
fusion uses a per-demon, per-arcana rank-shift table, not the standard arcana
chart. The canonical data (chinhodado `rareCombosRoyal`) is:

| Treasure demon | Arcana order in `rareCombosRoyal` |
|---|---|
| Crystal Skull | Fool |
| Koh-i-Noor | Priestess |
| Queen's Necklace | Empress |
| Regent | Emperor |
| Stone of Scone | Fortune |
| Orlov | Strength |
| Emperor's Amulet | Hanged Man |
| Hope Diamond | Death |
| Orichalcum | Faith |

Rank shifts by arcana (same order as above, one integer per treasure demon):

```text
Fool:        [+2, +1, +1, -1, -1, -1, -1, +1, +1]
Magician:    [+1, -1, -1, +1, +2, +1, +1, +1, -2]
Priestess:   [+1, +2, +1, -1, -1, +1, -1, +1, +1]
Empress:     [+1, +1, +2, -1, -1, +1, +1, -1, +1]
Emperor:     [-1, -1, -1, +2, +1, -1, +1, +1, -1]
Hierophant:  [-1, -2, -1, +1, +1, -1, -1, -1, +2]
Lovers:      [+1, +1, +1, -1, -1, -1, -1, -2, -1]
Chariot:     [-1, -1, -1, +1, +1, +1, -2, -1, -1]
Justice:     [+1, +2, -1, +1, -1, -2, +1, -1, +1]
Hermit:      [-2, +1, -1, +2, -1, -1, +1, +1, -1]
Fortune:     [-1, -1, -1, +1, +2, +1, -1, +1, +1]
Strength:    [-1, +1, +1, -1, +1, +2, +1, -1, -1]
Hanged Man:  [-1, -1, +1, +1, -1, +1, +2, -1, +1]
Death:       [+1, +1, -1, +1, +1, -1, -1, +2, +1]
Temperance:  [+2, -1, +1, -1, -1, +1, +1, -1, -1]
Devil:       [-1, +1, +1, -2, -1, -1, +2, -1, +1]
Tower:       [-1, +1, -2, -1, +1, -1, +1, -1, -1]
Star:        [+1, -1, -1, +1, +1, +2, -1, +1, +1]
Moon:        [-1, -1, +2, -1, -2, +1, -1, -1, -1]
Sun:         [+1, +1, -1, +1, -1, +1, -1, +2, +1]
Judgement:   [-1, -1, -1, -1, +1, -1, +1, -1, +1]
Faith:       [+1, +1, +1, -1, +1, -1, +1, +1, +2]
Councillor:  [+1, +1, +1, +1, +1, -1, +1, +1, +1]
World:       [+1, +1, +1, +1, +1, +1, +1, +1, +1]
```

The steering doc already proposes a `{treasure, rankShift}` shape. The exact
algorithm is: fusing treasure demon `T` with normal persona `N` returns the
persona in `N`'s arcana whose sorted-by-level index is `index(N) + rankShift`,
clamped to the arcana list and skipping other treasure/special/DLC results as
needed. (This is the known Wave 4 work already assigned to P-DATA-TREASURE /
P-ENGINE-TREASURE.)

**Proposed addition:** populate `treasureRules.json` with the table above and
implement the treasure-demon rank-shift algorithm in the engine.

**Priority:** HIGH

---

### 4.2 DLC personas as fusion ingredients — **HIGH priority**

The engine currently hard-codes `canBeIngredient(p) = !p.treasure && !p.dlc`,
excluding all DLC personas from recipes. In P5R, purchased DLC personas are
valid fusion ingredients (and can be fusion results from the compendium). The
dataset already contains all 25 DLC personas, so only the engine rule needs to
change.

**Proposed addition:** remove the `!p.dlc` restriction from `canBeIngredient`
and ensure the recipe cache recomputes when DLC ownership is toggled.

**Priority:** HIGH

---

### 4.3 Fusion prerequisites / availability conditions — **LOW priority**

The dataset flags `max: true` personas but does not record *why* they are
locked. P5R has three kinds of fusion-relevant availability conditions that a
player-facing guide would benefit from:

1. **Max-confidant requirements** — 23 personas require Rank 10 in their arcana's
   confidant (e.g., Vishnu/Fool, Futsunushi/Magician, Cybele/Priestess, …,
   Vohu Manah/Councillor, Maria/Faith).
2. **Story-progression requirements** — Black Frost and Bugs require clearing
   specific Mementos requests; Chimera/Macabre/Loa and Byakhee/Hastur/Alilat/
   Fafnir require the Third Semester; Satanael requires clearing the good ending
   and starting New Game+.
3. **Treasure-demon acquisition locations** — where each treasure demon can be
   recruited (e.g., Regent in Museum / Path of Chemdah).

These are not needed to compute *whether* a recipe exists, but they are needed
for a complete P5R fusion guide to tell the player *when* a recipe is usable.

**Proposed addition:** add a new `src/data/fusion/fusionPrereqs.json` (or extend
`personas.json` with a `prereq` field) capturing, at minimum, the conditions in
aqiu384's `roy-demon-unlocks.json` and `roy-fusion-prereqs.json`.

Example shape:

```jsonc
{
  "Satanael": { "condition": "New Game+ after good ending", "category": "story" },
  "Vishnu": { "condition": "Fool Confidant Rank 10", "category": "confidant" },
  "Regent": { "condition": "Recruit in Museum of Vanity or Path of Chemdah", "category": "location" }
}
```

**Priority:** LOW (quality-of-life enhancement; core recipe correctness does not
depend on it).

---

## 5. Summary table

| Area | Status | Proposed additions | Priority |
|------|--------|--------------------|----------|
| Persona coverage | Complete (232/232) | None | — |
| Special recipes | Complete (24/24) | None | — |
| DLC personas | Complete (25/25) | None (data); engine toggle | — |
| Treasure-demon fusion rules | Missing | Fill `treasureRules.json` + engine rank-shift algorithm | HIGH |
| DLC as ingredients | Missing | Remove `!p.dlc` from `canBeIngredient` | HIGH |
| Fusion prerequisites / unlocks | Missing | Add `fusionPrereqs.json` or `prereq` field | LOW |

---

## 6. INDETERMINATE items

None. All persona, special-recipe, and DLC entries were confirmable against at
least two independent sources (chinhodado + aqiu384 + Megami Tensei Wiki for
persona identity/level/arcana).
