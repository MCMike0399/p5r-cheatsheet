# Confidant Dialogue Gap Audit – Group B

**Scope:** `src/data/confidants/*.json` for group B confidants plus a missing-confidant sweep.  
**Canonical basis:** Persona 5 Royal dialogue tables on the Megami Tensei Wiki (Fandom). Point values shown are the wiki’s “Points (W)” column, i.e. with a matching-Arcana Persona, which is the convention the existing JSON files generally follow.

---

## Per-confidant gap summary

| Confidant | Issues found |
|---|---|
| Ryuji Sakamoto | 6 |
| Sadayo Kawakami | 14 |
| Shinya Oda | 5 |
| Sojiro Sakura | 4 |
| Tae Takemi | 5 |
| Takuto Maruki | 4 |
| Toranosuke Yoshida | 2 |
| Yusuke Kitagawa | 2 |
| Yuuki Mishima | 4 |

---

## Ryuji Sakamoto

| Rank | Issue type | Current (in JSON) | Correct (choice → +pts) | Source | Severity |
|---|---|---|---|---|---|
| Rank 1 | Missing rank | Entire rank omitted | Three 0-point response blocks exist canonically | Fandom – Confidant/Ryuji Sakamoto | low |
| Rank 5 Followup | Missing point annotation | `I haven't agreed to anything.` (no `+0`) | `I haven't agreed to anything. → +0` | Fandom – Confidant/Ryuji Sakamoto | low |
| Rank 6 Followup | Missing point annotation | `Just like you.` (no `+0`) | `Just like you. → +0` | Fandom – Confidant/Ryuji Sakamoto | low |
| Rank 8 Followup | Text mismatch | `So. Closed case? → +2` | `So. Case closed? → +2` | Fandom – Confidant/Ryuji Sakamoto | medium |
| Rank 9 Response 1 | Text mismatch | `Not Running? → +2` | `Not running? → +2` | Fandom – Confidant/Ryuji Sakamoto | low |
| Rank 9 Response 3 | Text mismatch | `You’re Right. → +3` | `You're right. → +3` | Fandom – Confidant/Ryuji Sakamoto | low |

---

## Sadayo Kawakami

| Rank | Issue type | Current (in JSON) | Correct (choice → +pts) | Source | Severity |
|---|---|---|---|---|---|
| Rank 1 | Missing response blocks | Only the Followup is present | Missing Response 1–3 blocks (all `+0`) | Fandom – Confidant/Sadayo Kawakami | low |
| Rank 2 Followup | Conflicting point values / INDETERMINATE | `You have the wrong number → +0`, `Uh, what the hell? → +0` | INDETERMINATE: Fandom lists both as `+2`; TheGamer lists the first as `0` and the second as `+2` | Fandom / TheGamer | INDETERMINATE |
| Rank 3 Response 1 | Text mismatch | `Can I have a different maid. → +0` | `Can I have a different maid? → +0` | Fandom – Confidant/Sadayo Kawakami | low |
| Rank 3 Response 4 | Text mismatch | `Are they expensive? → +0` | `Are they that expensive? → +0` | Fandom – Confidant/Sadayo Kawakami | low |
| Rank 5 Response 2 | Text mismatch | `How Terrible… → +2` | `How terrible... → +2` | Fandom – Confidant/Sadayo Kawakami | low |
| Rank 5 Response 5 | Text mismatch | `I want see you again. → +0` | `I want to see you again. → +0` | Fandom – Confidant/Sadayo Kawakami | low |
| Rank 6 Response 2 | Text mismatch | `Have you see a doctor? → +2` | `Have you seen a doctor? → +2` | Fandom – Confidant/Sadayo Kawakami | low |
| Rank 6 Followup | Wrong point value | `How are you feeling, though? → +2` | `How are you feeling, though? → +3` (P5R matching Persona) | Fandom – Confidant/Sadayo Kawakami | medium |
| Rank 8 Followup | Conflicting point values / INDETERMINATE | `So much for being a maid. → +2`, `I'll do anything for you. → +2` | INDETERMINATE: Fandom lists `+2`; TheGamer lists both as `0` | Fandom / TheGamer | INDETERMINATE |
| Rank 8.5 | Extra non-rank scene | JSON contains a “Rank 8.5” block with three 0-point prompts | No canonical rank 8.5; this is the Mementos-request scene | Fandom – Confidant/Sadayo Kawakami | info |
| Rank 9 Response 3 | Non-standard label | `Not really. → +2END`, `I want to keep seeing you. → +2(ROMANCE)` | `Not really. → +2`, `I want to keep seeing you. → +2` | Fandom – Confidant/Sadayo Kawakami | low |
| Rank 9 Response 4 | Non-standard label | `Got it. → +2END` | `Got it. → +2` | Fandom – Confidant/Sadayo Kawakami | low |
| Rank 9 | Missing response block | Phone followup absent | `I agree. → +0`, `You can do it. → +2`, `You were a pretty good maid. → +0` (friendship path) | Fandom – Confidant/Sadayo Kawakami | medium |
| Rank 10 | Missing branch | Only `Rank MAX(ROMANCE)` present | Full `Rank 10 (Friendship)` branch is missing | Fandom – Confidant/Sadayo Kawakami | high |

---

## Shinya Oda

| Rank | Issue type | Current (in JSON) | Correct (choice → +pts) | Source | Severity |
|---|---|---|---|---|---|
| Rank 1 | Missing response blocks | Only the Followup is present | Missing the two prior 0-point response blocks | Fandom – Confidant/Shinya Oda | low |
| Rank 1 Followup | Wrong point value | `Call me when it's game time. → +2` | `Call me when it's game time. → +3` (P5R matching Persona) | Fandom – Confidant/Shinya Oda | medium |
| Rank 8 Response 3 | Text mismatch | `Is that too much for you? → +0` | `Is it too much for you? → +0` | Fandom – Confidant/Shinya Oda | low |
| Rank 9 Response 2 | Text mismatch | `A little bit, yea. → +2` | `A little bit, yeah. → +2` | Fandom – Confidant/Shinya Oda | low |
| Rank 9 Followup | Text mismatch | `You really think It was them? → +2` | `You really think it was them? → +2` | Fandom – Confidant/Shinya Oda | low |

---

## Sojiro Sakura

| Rank | Issue type | Current (in JSON) | Correct (choice → +pts) | Source | Severity |
|---|---|---|---|---|---|
| Rank 1 | Missing response blocks | Only the Followup is present | Missing the first three 0-point response blocks | Fandom – Confidant/Sojiro Sakura | low |
| Rank 8 Response 2 | Wrong point value | `I was just protecting Futaba. → +3` | `I was just protecting Futaba. → +2` (P5R matching Persona) | Fandom – Confidant/Sojiro Sakura | medium |
| Rank 9 Followup | Wrong point value | `You did great. → +3` | `You did great. → +2` | Fandom – Confidant/Sojiro Sakura | medium |
| Rank 9 Followup | Wrong point value | `Futaba did great. → +3` | `Futaba did great. → +2` | Fandom – Confidant/Sojiro Sakura | medium |

---

## Tae Takemi

| Rank | Issue type | Current (in JSON) | Correct (choice → +pts) | Source | Severity |
|---|---|---|---|---|---|
| Rank 1 | Missing response blocks | Only the Followup is present | Missing seven prior 0-point response blocks | Fandom – Confidant/Tae Takemi | low |
| Rank 1 Followup | Wrong point value | `Fine by me. → +1` | `Fine by me. → +2` (P5R matching Persona) | Fandom – Confidant/Tae Takemi | medium |
| Rank 1 Followup | Wrong point value | `So many pretty lights... → +1` | `So many pretty lights… → +2` | Fandom – Confidant/Tae Takemi | medium |
| Rank 3 | Missing response block | Response 4 absent | `You... haven't told anyone about my drugs, right?` → `Of course not. → +2`, `I don't think I did... → +0`, `Have you? → +0` | Fandom – Confidant/Tae Takemi | medium |
| Rank 10 | Missing branch label | `Rank MAX(ROMANCE)` only | `Rank 10 (Friendship)` branch is not represented separately | Fandom – Confidant/Tae Takemi | low |

---

## Takuto Maruki

| Rank | Issue type | Current (in JSON) | Correct (choice → +pts) | Source | Severity |
|---|---|---|---|---|---|
| Rank 1 | Missing rank | Entire rank omitted | Multiple 0-point response blocks exist canonically | Fandom – Confidant/Takuto Maruki | low |
| Rank 7 Response 1 | Wrong point value | `Are they even relevant? → +3` | `Are they even relevant? → +0` | Fandom – Confidant/Takuto Maruki | medium |
| Rank 7 Response 4 | Wrong point value | `I have no clue. → +3` | `I have no clue. → +0` | Fandom – Confidant/Takuto Maruki | medium |
| Rank 10 | Missing rank choices | `Rank MAX` has an empty `responses` array | Rank 10 contains many 0-point dialogue choices | Fandom – Confidant/Takuto Maruki | low |

---

## Toranosuke Yoshida

| Rank | Issue type | Current (in JSON) | Correct (choice → +pts) | Source | Severity |
|---|---|---|---|---|---|
| Rank 1 | Missing response blocks | Only the Followup is present | Missing the first four 0-point response blocks | Fandom – Confidant/Toranosuke Yoshida | low |
| Rank 3 Response 2 | Text mismatch | `No His speaking skills. → +2` | `His speaking skills. → +2` | Fandom – Confidant/Toranosuke Yoshida | medium |

---

## Yusuke Kitagawa

| Rank | Issue type | Current (in JSON) | Correct (choice → +pts) | Source | Severity |
|---|---|---|---|---|---|
| Rank 1 | Missing response blocks | Only the Followup is present | Missing several prior 0-point response blocks | Fandom – Confidant/Yusuke Kitagawa | low |
| Rank 3 Response 2 | Text mismatch | `What a dick. → +0` | `What a dick... → +0` | Fandom – Confidant/Yusuke Kitagawa | low |

---

## Yuuki Mishima

| Rank | Issue type | Current (in JSON) | Correct (choice → +pts) | Source | Severity |
|---|---|---|---|---|---|
| Rank 1 | Missing rank | Entire rank omitted | Multiple 0-point response blocks exist canonically | Fandom – Confidant/Yuuki Mishima | low |
| Rank 6 Response 2 | Wrong text + point value | `It’s none of your business. → +0` | `It's none of our business. → +2` | Fandom – Confidant/Yuuki Mishima | medium |
| Rank 9 Response 1 | Text mismatch | `You, dead as a doornail. → +0` | `Yup, dead as a doornail. → +0` | Fandom – Confidant/Yuuki Mishima | low |
| Rank 9 Followup | Text mismatch | `The sparkle in your eye. → +2`, `..... → +0` | `The sparkle in your eyes. → +2`, `...... → +0` | Fandom – Confidant/Yuuki Mishima | low |

---

## Missing confidants

The loader currently contains 19 confidant files. The following P5R confidant has dialogue choices but no file in `src/data/confidants/`:

| Confidant | Arcana | Severity | Notes |
|---|---|---|---|
| Morgana | Magician | high | Entire confidant missing. Canonical guides note that Morgana’s dialogue choices do not grant points, but the rank-up scenes still present choices that are absent from the dataset. |

Other missing arcana (Igor/Fool, Sae Niijima/Judgement, Caroline & Justine/Strength) are story- or fusion-driven and do not have choice-based rank-up dialogue, so they are not listed here.

---

## INDETERMINATE items

These items could not be reconciled because cited sources disagree on the point value:

- **Kawakami Rank 2 Followup:** Fandom awards `+2` to both “You have the wrong number.” and “Uh, what the hell?”; TheGamer awards `0` to the first and `+2` to the second.
- **Kawakami Rank 8 Followup:** Fandom awards `+2` to “So much for being a maid.” and “I'll do anything for you.”; TheGamer awards `0` to both.

These should be re-verified against in-game data before fixing.

---

## Sources

- Megami Tensei Wiki – Confidant/Ryuji Sakamoto: https://megamitensei.fandom.com/wiki/Confidant/Ryuji_Sakamoto
- Megami Tensei Wiki – Confidant/Sadayo Kawakami: https://megamitensei.fandom.com/wiki/Confidant/Sadayo_Kawakami
- Megami Tensei Wiki – Confidant/Shinya Oda: https://megamitensei.fandom.com/wiki/Confidant/Shinya_Oda
- Megami Tensei Wiki – Confidant/Sojiro Sakura: https://megamitensei.fandom.com/wiki/Confidant/Sojiro_Sakura
- Megami Tensei Wiki – Confidant/Tae Takemi: https://megamitensei.fandom.com/wiki/Confidant/Tae_Takemi
- Megami Tensei Wiki – Confidant/Takuto Maruki: https://megamitensei.fandom.com/wiki/Confidant/Takuto_Maruki
- Megami Tensei Wiki – Confidant/Toranosuke Yoshida: https://megamitensei.fandom.com/wiki/Confidant/Toranosuke_Yoshida
- Megami Tensei Wiki – Confidant/Yusuke Kitagawa: https://megamitensei.fandom.com/wiki/Confidant/Yusuke_Kitagawa
- Megami Tensei Wiki – Confidant/Yuuki Mishima: https://megamitensei.fandom.com/wiki/Confidant/Yuuki_Mishima
- TheGamer – Kawakami Confidant Guide: https://www.thegamer.com/persona-5-royal-temperance-sadayo-kawakami-confidant-guide/
