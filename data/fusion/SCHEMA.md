# Fusion data — frozen schema & sourcing guide

These four JSON files are the **shared substrate** for the fusion feature. The
engine (`guide/src/fusion/engine.ts`) and the fusion UI both depend on them. Each file
is **owned by exactly one data packet** (see the steering doc). Fill them to
match the TypeScript types in `guide/src/types/fusion.ts` — those types are the
contract; this doc is the human-readable companion with examples and sources.
`data/schema/` is the machine-checked copy. `scripts/validate-schema.ts` rejects a file that breaks its schema.

> **Game:** Persona 5 **Royal** (not vanilla P5). Royal adds the Councillor and
> Faith arcana and several personas/recipes; use Royal data only.

---

## `personas.json` → `Persona[]`  (owner: P-DATA-PERSONAS)

Every fusable/registerable persona. `name` is the unique key used everywhere
else (recipes, warden requests, the chart is by arcana). Match names EXACTLY
across all files (e.g. `"Jack Frost"`, `"Ame-no-Uzume"`, `"King Frost"`).

```jsonc
[
   { "name": "Pixie", "arcana": "Lovers", "level": 2 },
   { "name": "Jack Frost", "arcana": "Magician", "level": 11 },
   { "name": "King Frost", "arcana": "Emperor", "level": 61 },
   { "name": "Black Frost", "arcana": "Fool", "level": 67, "special": true },
   { "name": "Regent", "arcana": "Emperor", "level": 10, "treasure": true },
   { "name": "Satanael", "arcana": "Fool", "level": 95, "special": true, "max": true },
   { "name": "Ariadne", "arcana": "Fortune", "level": 30, "dlc": true }
]
```

Field rules:
- `arcana` MUST be one of the 24 in `Arcana` (see `guide/src/types/fusion.ts`).
- `level` = base/registration level (integer).
- `special: true` → made only by an exact recipe (goes in `specialRecipes.json`).
- `treasure: true` → treasure demon; never a normal fusion result.
- `dlc: true` → DLC persona; can be summoned or fused when its DLC is enabled.
  The current engine excludes DLC results; that is an implementation limitation.
- `max: true` → max-confidant/top persona, plus the story-locked Satanael.
  This flag does not exclude ordinary fusion once the relevant requirement is met.
- Omit a flag when false (don't write `"special": false`).

## `fusionChart.json` → `FusionChart`  (owner: P-DATA-CHART)

`chart[A][B]` = the arcana you get by fusing an `A` persona with a `B` persona.
MUST be symmetric. Include the diagonal (`chart[A][A] = A`, same-arcana fuses
down). This is the standard P5R 2-persona arcana combination table.

```jsonc
{
   "Fool":     { "Fool": "Fool", "Magician": "Death", "Priestess": "Moon", "...": "..." },
   "Magician": { "Fool": "Death", "Magician": "Magician", "...": "..." }
}
```

## `specialRecipes.json` → `SpecialRecipe[]`  (owner: P-DATA-SPECIAL)

Exact-ingredient recipes (the result is NOT determined by the arcana chart).
Includes multi-persona (3+) recipes. `result` and every `ingredients[]` entry
MUST match a `name` in `personas.json`.

```jsonc
[
   { "result": "Black Frost", "ingredients": ["Jack-o'-Lantern", "Jack Frost", "King Frost"] },
   { "result": "Alice",       "ingredients": ["Belial", "Nebiros"] }
]
```

## `wardenRequests.json` → `WardenRequest[]`  (owner: P-DATA-WARDENS)

The **Caroline & Justine (Strength confidant)** advanced-fusion requests, in
rank order. This is the feature's acceptance test: the engine MUST return at
least one recipe for every `persona` here. Use P5R's request list (the twins'
requests differ from vanilla P5).

```jsonc
[
   { "rank": 1, "persona": "Jack Frost",  "reward": "Group Guillotine", "note": "Must know Mabufu" },
   { "rank": 2, "persona": "Ame-no-Uzume", "reward": "", "note": "Must know Frei" }
]
```

Alongside this file, the P-DATA-WARDENS worker writes `wardenRequests.sources.md`
citing where each request + reward was confirmed.

---

## Authoritative sources (prefer these over ad-hoc wiki scraping)

To keep the dataset internally consistent, port from an established open P5R
fusion dataset and then **validate**, rather than hand-transcribing wikis:

- **chinhodado/persona5_calculator** (`persona5_calculator` repo, `data/` JSON) —
  Royal persona list, arcana chart, and special combos in one consistent set.
- **aqiu384/megaten-fusion-tool** — P5R data modules (personas, special recipes,
  arcana chart) used by the canonical fusion calculators.
- Cross-check edge cases against the Megami Tensei Wiki and the SkillUp/GameFAQs
  P5R fusion charts.

**Every data packet must include a `*.sources.md`** noting which source(s) it used
and any deviations, and must run the validation in its packet before opening a PR.
