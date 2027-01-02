# Sources: `wardenRequests.json`

Data set: Caroline & Justine (Strength Confidant) advanced-fusion requests for **Persona 5 Royal**.

## Primary sources

1. **Megami Tensei Wiki — "Confidant/Caroline & Justine"**
   - URL: https://megamitensei.fandom.com/wiki/Confidant/Caroline_%26_Justine
   - Sections used:
     - "Skills / Persona 5 Royal" for the rank-reward abilities.
     - "Requests / Persona 5 Royal" for the requested Persona + required skill at each rank.
   - Cross-checked every rank 1–10. This is the authoritative reference for the P5R request list.

2. **DualShockers — "Persona 5 Royal: Justine & Caroline Confidant Guide"**
   - URL: https://www.dualshockers.com/persona-5-royal-strength-confidant-guide/
   - Sections used:
     - Confidant abilities table (ranks 1, 3, 5, 8, 10).
     - Per-rank fusion solutions (ranks 1–7 and partial 8).
   - Confirmed the P5R-specific swaps for ranks 2–5 (Ame-no-Uzume, Flauros, Phoenix, Setanta).

3. **RPG Site — "Persona 5 Royal Strength Confidant Fusion Solutions guide"**
   - URL: https://www.rpgsite.net/feature/5486-persona-5-royal-strength-confidant-fusion-solutions-guide
   - Used as a secondary cross-check for the full P5R rank order and required skills.

## Persona name normalization

Persona names are written to match the canonical English P5R compendium naming used by the
`chinhodado/persona5_calculator` Royal data set and the Megami Tensei Wiki:

- `Ame-no-Uzume` (hyphenated, not "Ame No Uzume").
- `Jack Frost`, `Flauros`, `Phoenix`, `Setanta`, `Neko Shogun`, `Lachesis`, `Bugs`, `Seth`.
- `Hecatoncheires` (the plural form used in P5R; some guides shorten to "Hecatoncheir").

## Uncertainties / notes

- **Reward field**: set to the Confidant ability unlocked at that rank. Ranks 2, 4, 6, 7, and 9 do not
  grant an ability in P5R, so their `reward` is an empty string. This matches the wiki's "-" entries.
- **Required skills**: stored in the optional `note` field as "Must know <skill>" for engine/UI reference.
- No values were invented; every request + reward is directly traceable to the sources above.
