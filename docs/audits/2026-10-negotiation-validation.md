# Negotiation validation — October 11, 2026

## Result and scope

All **277 original records**, their **831 answer slots**, and **3,324 mood cells** were freshly compared with the community Royal source. They matched exactly, including the missing cells and carryover flags. That was a copy-integrity check, not independent verification of gameplay: the source itself describes the guide as incomplete and explicitly distinguishes unknown outcomes from unconfirmed vanilla outcomes. [Royal source](https://github.com/joyce-chen/persona5-negotiation/blob/69111d5e02c769f47403d5dff7e41bb7c1574f80/royal.md), [source legend](https://github.com/joyce-chen/persona5-negotiation/blob/master/info.md).

The independent source found during this pass is a **game-extracted Royal dataset**, shared after the community table's last update. Its author explicitly says Royal data has been extracted; Joyce acknowledges that provenance in the same discussion. The extraction has **264 encounters**, eleven speech types with 24 encounters each, three answers per encounter, and **3,168 populated reaction cells**. This is the source author's extraction claim; this audit did not independently run an extractor against a local copy of the game. [Extraction announcement and maintainer acknowledgement](https://github.com/joyce-chen/persona5-negotiation/issues/41#issuecomment-1676751623), [pinned extracted data](https://github.com/sexnine/p5-negotiation-guide/blob/4bfc370e6d803767347a2ac361b33af40788bd26/src/lib/questions/p5-royal.json).

The stored data now contains **264 extraction-backed Royal encounters plus six retained unresolved community records**, for **270 total records**. All 3,168 Royal reaction cells and all answer strings/order agree with the pinned extraction. The six unmatched records retain their original values, visibly flagged as unconfirmed; they account for all **56 remaining blank cells**. **27 additional Royal reaction cells** retain uncertainty flags because existing Royal reports conflict with the extraction. **43 cells are therefore flagged overall**. The read-only validator reproduces those coverage counts; a successful result establishes source agreement, not in-game testing.

## Source pin and column interpretation

| Source | Pin / checksum |
|---|---|
| sexnine game-extracted Royal JSON | Commit `4bfc370e6d803767347a2ac361b33af40788bd26`; SHA-256 `d47275006402b09c74490d5a034b0e36a85785d00bb9fb221acf7931cdb903c8` |
| Joyce community Royal HTML tables | Last data-changing commit `69111d5e02c769f47403d5dff7e41bb7c1574f80`; SHA-256 `0629d76c8728c935f22769927480b962e874cf2aa00f361c439889f220b8dcc4` |

The extracted reaction columns are **timid, irritable, upbeat, gloomy**, unlike this app's stored key order. The source UI headers and its direct iteration over `reactions_table` establish that mapping. Each cell is `good`, `ok` or `bad`; none is blank or marked inapplicable. Filling previously unknown cells is justified by explicit Royal outcomes, not inferred from the personality likes/dislikes heuristic. [Pinned source UI](https://github.com/sexnine/p5-negotiation-guide/blob/4bfc370e6d803767347a2ac361b33af40788bd26/src/lib/components/QuestionsList.svelte#L54), [pinned data](https://github.com/sexnine/p5-negotiation-guide/blob/4bfc370e6d803767347a2ac361b33af40788bd26/src/lib/questions/p5-royal.json).

Run the validation from the project root:

```bash
python3 scripts/validate-negotiations.py
# Or use the exact pinned source downloaded earlier, with its checksum checked:
python3 scripts/validate-negotiations.py --source /path/to/p5-royal.json
```

The script is read-only, checks the source checksum before interpreting it, verifies prompt/answer identity and column mapping, detects missing/duplicate Royal encounters, verifies all 3,168 outcome cells, ensures retained unmatched rows and all 27 conflicting Royal reaction cells cannot lose their uncertainty labels, and rejects placeholder/obsolete/duplicate shadow labels.

## Corrections and completeness

- **271 original rows map to 259 distinct Royal encounters**. **Twelve redundant or alternative-wording rows were merged**, retaining the union of their observed shadows. Five missing Royal encounters were added. The other six original rows remain unresolved rather than being deleted.
- **145 previously populated outcome cells** differ from the extracted Royal data. Most were unconfirmed vanilla carryovers. The full per-cell delta is below. Five conflicts previously presented as confirmed are independently supported by a Royal gameplay report; 27 conflicting confirmed cells remain visibly tentative.
- **1,379 blank cells on matching answer strings** acquired explicit extracted outcomes. Additional obsolete option replacements and duplicate merges mean simple before/after blank subtraction is not a valid count of cells filled.
- **249 carryover flags on matching answer strings** were retired after Royal extraction verification. Flags attached to obsolete answer strings are not transferred onto different Royal choices. The new conflict flags are documented below.
- **58 original question strings** were adjusted to the Royal extraction's displayed prompt. Answer options were checked as identities, never merely by ordinal position. This caught missing/replaced Royal options, reordered choices and small transcriptions such as the specialty-site answer and the denial of being handsome.
- All genuine observed shadow attributions remain present. The **118 distinct original non-placeholder labels** become **117 distinct shadow names** after correcting `Dyonisus` → `Dionysus` in one attribution and `Jack-o-Lantern` → `Jack-o'-Lantern` in five attributions. The same upstream Royal shadow roster and the app's Royal compendium establish both spellings. `None` was an upstream placeholder, not a shadow, and was removed from all attribution lists. The extraction identifies speech pools but no per-Persona attribution, so the five new encounters have empty shadow lists; no attribution was invented. [Royal shadow roster](https://github.com/joyce-chen/persona5-negotiation/blob/master/shadows_royal.md).

The duplicate/variant merges are encounter-level comparisons, not just equal question strings. These include the elder admonition wording, two dinner-invitation phrasings, short versus full smell prompt, and leading ellipsis variants in the bangs prompt. The obsolete three-choice version of the outdated-thinking question was replaced by the extracted Royal version. [Pinned extraction](https://github.com/sexnine/p5-negotiation-guide/blob/4bfc370e6d803767347a2ac361b33af40788bd26/src/lib/questions/p5-royal.json), [original community tables](https://github.com/joyce-chen/persona5-negotiation/blob/69111d5e02c769f47403d5dff7e41bb7c1574f80/royal.md).

### Five missing encounters added

| Extracted encounter | Speech pool / question stage | Attribution |
|---|---|---|
| [priest_1_13](https://github.com/sexnine/p5-negotiation-guide/blob/4bfc370e6d803767347a2ac361b33af40788bd26/src/lib/questions/p5-royal.json#L2418) | priest / second question | Not provided by extraction |
| [priest_1_15](https://github.com/sexnine/p5-negotiation-guide/blob/4bfc370e6d803767347a2ac361b33af40788bd26/src/lib/questions/p5-royal.json#L2488) | priest / second question | Not provided by extraction |
| [baba_1_11](https://github.com/sexnine/p5-negotiation-guide/blob/4bfc370e6d803767347a2ac361b33af40788bd26/src/lib/questions/p5-royal.json#L6548) | baba / second question | Not provided by extraction |
| [heehaw_1_7](https://github.com/sexnine/p5-negotiation-guide/blob/4bfc370e6d803767347a2ac361b33af40788bd26/src/lib/questions/p5-royal.json#L8928) | heehaw / second question | Not provided by extraction |
| [heehaw_1_13](https://github.com/sexnine/p5-negotiation-guide/blob/4bfc370e6d803767347a2ac361b33af40788bd26/src/lib/questions/p5-royal.json#L9138) | heehaw / second question | Not provided by extraction |

### Independently corroborated formerly confirmed corrections

The first-person Royal issue submissions support four of these changes. The Royal walkthrough supports the fifth. These support individual outcomes, not the entire extraction. The first issue thread also contains conflicting reports; those were not treated as blanket confirmation.

| Encounter / answer number | Mood | Previous → corrected | Independent evidence |
|---|---|---|---|
| [lady_1_4](https://github.com/sexnine/p5-negotiation-guide/blob/4bfc370e6d803767347a2ac361b33af40788bd26/src/lib/questions/p5-royal.json#L4623) / 2 | gloomy | OK → GOOD | [Royal report](https://github.com/joyce-chen/persona5-negotiation/issues/15#issuecomment-607508388) |
| [lady_0_1](https://github.com/sexnine/p5-negotiation-guide/blob/4bfc370e6d803767347a2ac361b33af40788bd26/src/lib/questions/p5-royal.json#L4238) / 2 | gloomy | BAD → GOOD | [Royal report](https://github.com/joyce-chen/persona5-negotiation/issues/15#issuecomment-607508388) |
| [youngwomen_1_0](https://github.com/sexnine/p5-negotiation-guide/blob/4bfc370e6d803767347a2ac361b33af40788bd26/src/lib/questions/p5-royal.json#L5323) / 2 | timid | OK → GOOD | [Royal report](https://gamefaqs.gamespot.com/ps4/260936-persona-5-royal/faqs/78256/persona-negotiation-answers) |
| [kemono_0_3](https://github.com/sexnine/p5-negotiation-guide/blob/4bfc370e6d803767347a2ac361b33af40788bd26/src/lib/questions/p5-royal.json#L7668) / 3 | gloomy | BAD → GOOD | [Royal report](https://github.com/joyce-chen/persona5-negotiation/issues/15#issuecomment-608614019) |
| [child_0_1](https://github.com/sexnine/p5-negotiation-guide/blob/4bfc370e6d803767347a2ac361b33af40788bd26/src/lib/questions/p5-royal.json#L6758) / 2 | upbeat | OK → GOOD | [Royal report](https://github.com/joyce-chen/persona5-negotiation/issues/15#issuecomment-607508388) |

The GameFAQs page's full fetch was blocked, but its indexed search result exposes the author's Royal negotiation table and this exact entry. The four GitHub reports were retrieved in full through the GitHub comments API. The report confirming two reactions in the beloved-neighbor question also agrees with extraction, resolving the source's ambiguous carryover marker. [Royal confirmation](https://github.com/joyce-chen/persona5-negotiation/issues/16#issuecomment-1528944250).

### Unresolved conflicts: 27 extraction-backed cells

For each cell below, the app uses the extracted Royal value while retaining an `unconfirmed` flag. The previous community Royal value is recorded so a future in-game capture can resolve the disagreement. No definitive claim that the extraction wins is made for these cells. [Original table](https://github.com/joyce-chen/persona5-negotiation/blob/69111d5e02c769f47403d5dff7e41bb7c1574f80/royal.md), pinned per-encounter extraction links below.

| Encounter / answer number | Mood | Community Royal value | Extracted value (flagged) |
|---|---|---|---|
| [jigaku_1_14](https://github.com/sexnine/p5-negotiation-guide/blob/4bfc370e6d803767347a2ac361b33af40788bd26/src/lib/questions/p5-royal.json#L773) / 2 | gloomy | BAD | GOOD |
| [youngmen_0_5](https://github.com/sexnine/p5-negotiation-guide/blob/4bfc370e6d803767347a2ac361b33af40788bd26/src/lib/questions/p5-royal.json#L1018) / 1 | upbeat | BAD | OK |
| [youngmen_1_1](https://github.com/sexnine/p5-negotiation-guide/blob/4bfc370e6d803767347a2ac361b33af40788bd26/src/lib/questions/p5-royal.json#L1158) / 3 | timid | GOOD | OK |
| [youngmen_1_13](https://github.com/sexnine/p5-negotiation-guide/blob/4bfc370e6d803767347a2ac361b33af40788bd26/src/lib/questions/p5-royal.json#L1578) / 2 | irritable | OK | GOOD |
| [priest_1_5](https://github.com/sexnine/p5-negotiation-guide/blob/4bfc370e6d803767347a2ac361b33af40788bd26/src/lib/questions/p5-royal.json#L2138) / 3 | timid | OK | BAD |
| [priest_1_5](https://github.com/sexnine/p5-negotiation-guide/blob/4bfc370e6d803767347a2ac361b33af40788bd26/src/lib/questions/p5-royal.json#L2138) / 3 | upbeat | BAD | OK |
| [oyaji_0_2](https://github.com/sexnine/p5-negotiation-guide/blob/4bfc370e6d803767347a2ac361b33af40788bd26/src/lib/questions/p5-royal.json#L2593) / 1 | upbeat | BAD | OK |
| [oyaji_1_10](https://github.com/sexnine/p5-negotiation-guide/blob/4bfc370e6d803767347a2ac361b33af40788bd26/src/lib/questions/p5-royal.json#L3153) / 2 | timid | GOOD | BAD |
| [majo_1_0](https://github.com/sexnine/p5-negotiation-guide/blob/4bfc370e6d803767347a2ac361b33af40788bd26/src/lib/questions/p5-royal.json#L3643) / 2 | upbeat | BAD | OK |
| [lady_0_0](https://github.com/sexnine/p5-negotiation-guide/blob/4bfc370e6d803767347a2ac361b33af40788bd26/src/lib/questions/p5-royal.json#L4203) / 1 | gloomy | OK | GOOD |
| [lady_0_2](https://github.com/sexnine/p5-negotiation-guide/blob/4bfc370e6d803767347a2ac361b33af40788bd26/src/lib/questions/p5-royal.json#L4273) / 1 | timid | OK | GOOD |
| [lady_0_6](https://github.com/sexnine/p5-negotiation-guide/blob/4bfc370e6d803767347a2ac361b33af40788bd26/src/lib/questions/p5-royal.json#L4413) / 1 | gloomy | OK | GOOD |
| [lady_0_7](https://github.com/sexnine/p5-negotiation-guide/blob/4bfc370e6d803767347a2ac361b33af40788bd26/src/lib/questions/p5-royal.json#L4448) / 3 | gloomy | OK | GOOD |
| [lady_1_5](https://github.com/sexnine/p5-negotiation-guide/blob/4bfc370e6d803767347a2ac361b33af40788bd26/src/lib/questions/p5-royal.json#L4658) / 3 | timid | BAD | OK |
| [lady_1_6](https://github.com/sexnine/p5-negotiation-guide/blob/4bfc370e6d803767347a2ac361b33af40788bd26/src/lib/questions/p5-royal.json#L4693) / 2 | timid | OK | BAD |
| [lady_1_7](https://github.com/sexnine/p5-negotiation-guide/blob/4bfc370e6d803767347a2ac361b33af40788bd26/src/lib/questions/p5-royal.json#L4728) / 1 | gloomy | GOOD | OK |
| [youngwomen_1_1](https://github.com/sexnine/p5-negotiation-guide/blob/4bfc370e6d803767347a2ac361b33af40788bd26/src/lib/questions/p5-royal.json#L5358) / 1 | irritable | BAD | OK |
| [baba_1_1](https://github.com/sexnine/p5-negotiation-guide/blob/4bfc370e6d803767347a2ac361b33af40788bd26/src/lib/questions/p5-royal.json#L6198) / 1 | upbeat | BAD | OK |
| [baba_1_6](https://github.com/sexnine/p5-negotiation-guide/blob/4bfc370e6d803767347a2ac361b33af40788bd26/src/lib/questions/p5-royal.json#L6373) / 3 | irritable | BAD | GOOD |
| [baba_1_6](https://github.com/sexnine/p5-negotiation-guide/blob/4bfc370e6d803767347a2ac361b33af40788bd26/src/lib/questions/p5-royal.json#L6373) / 3 | timid | GOOD | OK |
| [child_0_0](https://github.com/sexnine/p5-negotiation-guide/blob/4bfc370e6d803767347a2ac361b33af40788bd26/src/lib/questions/p5-royal.json#L6723) / 3 | timid | OK | GOOD |
| [child_0_5](https://github.com/sexnine/p5-negotiation-guide/blob/4bfc370e6d803767347a2ac361b33af40788bd26/src/lib/questions/p5-royal.json#L6898) / 1 | gloomy | GOOD | BAD |
| [child_1_0](https://github.com/sexnine/p5-negotiation-guide/blob/4bfc370e6d803767347a2ac361b33af40788bd26/src/lib/questions/p5-royal.json#L7003) / 1 | timid | OK | GOOD |
| [child_1_5](https://github.com/sexnine/p5-negotiation-guide/blob/4bfc370e6d803767347a2ac361b33af40788bd26/src/lib/questions/p5-royal.json#L7178) / 1 | timid | OK | GOOD |
| [child_1_7](https://github.com/sexnine/p5-negotiation-guide/blob/4bfc370e6d803767347a2ac361b33af40788bd26/src/lib/questions/p5-royal.json#L7248) / 3 | irritable | GOOD | OK |
| [kemono_0_0](https://github.com/sexnine/p5-negotiation-guide/blob/4bfc370e6d803767347a2ac361b33af40788bd26/src/lib/questions/p5-royal.json#L7563) / 2 | upbeat | OK | GOOD |
| [kemono_0_2](https://github.com/sexnine/p5-negotiation-guide/blob/4bfc370e6d803767347a2ac361b33af40788bd26/src/lib/questions/p5-royal.json#L7633) / 3 | timid | BAD | OK |

A particular unresolved case is `child_1_5`, first answer, timid: a first-person Royal report says OK while the extraction says GOOD. It remains flagged. [Conflicting Royal report](https://github.com/joyce-chen/persona5-negotiation/issues/15#issuecomment-611818321).

### Six retained unmatched community prompts

These six rows are included in the copy-integrity comparison but cannot be validated against the extracted Royal list. They could be obsolete vanilla strings or other variants/contexts; absence alone does not prove they are impossible in Royal. Their 16 populated outcome cells are all explicitly unconfirmed. [Source of the retained records](https://github.com/joyce-chen/persona5-negotiation/blob/69111d5e02c769f47403d5dff7e41bb7c1574f80/royal.md).

- ...But be-hee-fore all that, let's enjoy a little chat, ho!
- Confess your sins.
- ...I'm not going to go easy on you for doing something like this, you know...
- Maybe kids got spanked a long time ago, but people don't do that anymore, right?
- What did you want, coming all the way to a place like this?
- Why do they like "making out"?

## Full populated-cell correction ledger

Answer numbers refer to the **corrected extracted Royal option order**, which is important when old sources reordered options. `Prior uncertainty` records whether the previous value was already flagged as a vanilla carryover. The original values below come from the original file and its field-equivalent source table; each linked encounter supplies the replacement Royal reaction. Cells listed in the unresolved-conflict table above retain their visible flag.

| Extracted encounter / answer number | Mood | Before | After | Prior uncertainty |
|---|---|---|---|---|
| [jigaku_0_5](https://github.com/sexnine/p5-negotiation-guide/blob/4bfc370e6d803767347a2ac361b33af40788bd26/src/lib/questions/p5-royal.json#L178) / 3 | gloomy | OK | GOOD | Unconfirmed |
| [jigaku_1_1](https://github.com/sexnine/p5-negotiation-guide/blob/4bfc370e6d803767347a2ac361b33af40788bd26/src/lib/questions/p5-royal.json#L318) / 3 | irritable | OK | GOOD | Unconfirmed |
| [jigaku_1_4](https://github.com/sexnine/p5-negotiation-guide/blob/4bfc370e6d803767347a2ac361b33af40788bd26/src/lib/questions/p5-royal.json#L423) / 1 | upbeat | OK | GOOD | Unconfirmed |
| [jigaku_1_4](https://github.com/sexnine/p5-negotiation-guide/blob/4bfc370e6d803767347a2ac361b33af40788bd26/src/lib/questions/p5-royal.json#L423) / 3 | irritable | OK | GOOD | Unconfirmed |
| [jigaku_1_5](https://github.com/sexnine/p5-negotiation-guide/blob/4bfc370e6d803767347a2ac361b33af40788bd26/src/lib/questions/p5-royal.json#L458) / 1 | irritable | BAD | GOOD | Unconfirmed |
| [jigaku_1_7](https://github.com/sexnine/p5-negotiation-guide/blob/4bfc370e6d803767347a2ac361b33af40788bd26/src/lib/questions/p5-royal.json#L528) / 3 | timid | GOOD | OK | Unconfirmed |
| [jigaku_1_7](https://github.com/sexnine/p5-negotiation-guide/blob/4bfc370e6d803767347a2ac361b33af40788bd26/src/lib/questions/p5-royal.json#L528) / 3 | upbeat | OK | GOOD | Unconfirmed |
| [jigaku_1_10](https://github.com/sexnine/p5-negotiation-guide/blob/4bfc370e6d803767347a2ac361b33af40788bd26/src/lib/questions/p5-royal.json#L633) / 1 | upbeat | GOOD | OK | Unconfirmed |
| [jigaku_1_10](https://github.com/sexnine/p5-negotiation-guide/blob/4bfc370e6d803767347a2ac361b33af40788bd26/src/lib/questions/p5-royal.json#L633) / 2 | upbeat | GOOD | BAD | Unconfirmed |
| [jigaku_1_11](https://github.com/sexnine/p5-negotiation-guide/blob/4bfc370e6d803767347a2ac361b33af40788bd26/src/lib/questions/p5-royal.json#L668) / 1 | timid | OK | GOOD | Unconfirmed |
| [jigaku_1_13](https://github.com/sexnine/p5-negotiation-guide/blob/4bfc370e6d803767347a2ac361b33af40788bd26/src/lib/questions/p5-royal.json#L738) / 1 | upbeat | OK | GOOD | Unconfirmed |
| [jigaku_1_13](https://github.com/sexnine/p5-negotiation-guide/blob/4bfc370e6d803767347a2ac361b33af40788bd26/src/lib/questions/p5-royal.json#L738) / 2 | irritable | BAD | GOOD | Unconfirmed |
| [jigaku_1_14](https://github.com/sexnine/p5-negotiation-guide/blob/4bfc370e6d803767347a2ac361b33af40788bd26/src/lib/questions/p5-royal.json#L773) / 2 | gloomy | BAD | GOOD | Shown as confirmed |
| [youngmen_0_0](https://github.com/sexnine/p5-negotiation-guide/blob/4bfc370e6d803767347a2ac361b33af40788bd26/src/lib/questions/p5-royal.json#L843) / 2 | gloomy | OK | BAD | Unconfirmed |
| [youngmen_0_5](https://github.com/sexnine/p5-negotiation-guide/blob/4bfc370e6d803767347a2ac361b33af40788bd26/src/lib/questions/p5-royal.json#L1018) / 1 | upbeat | BAD | OK | Shown as confirmed |
| [youngmen_0_6](https://github.com/sexnine/p5-negotiation-guide/blob/4bfc370e6d803767347a2ac361b33af40788bd26/src/lib/questions/p5-royal.json#L1053) / 1 | gloomy | GOOD | BAD | Unconfirmed |
| [youngmen_0_6](https://github.com/sexnine/p5-negotiation-guide/blob/4bfc370e6d803767347a2ac361b33af40788bd26/src/lib/questions/p5-royal.json#L1053) / 2 | gloomy | OK | BAD | Unconfirmed |
| [youngmen_0_6](https://github.com/sexnine/p5-negotiation-guide/blob/4bfc370e6d803767347a2ac361b33af40788bd26/src/lib/questions/p5-royal.json#L1053) / 3 | gloomy | BAD | GOOD | Unconfirmed |
| [youngmen_1_1](https://github.com/sexnine/p5-negotiation-guide/blob/4bfc370e6d803767347a2ac361b33af40788bd26/src/lib/questions/p5-royal.json#L1158) / 3 | timid | GOOD | OK | Shown as confirmed |
| [youngmen_1_2](https://github.com/sexnine/p5-negotiation-guide/blob/4bfc370e6d803767347a2ac361b33af40788bd26/src/lib/questions/p5-royal.json#L1193) / 2 | gloomy | BAD | OK | Unconfirmed |
| [youngmen_1_5](https://github.com/sexnine/p5-negotiation-guide/blob/4bfc370e6d803767347a2ac361b33af40788bd26/src/lib/questions/p5-royal.json#L1298) / 3 | gloomy | OK | GOOD | Unconfirmed |
| [youngmen_1_7](https://github.com/sexnine/p5-negotiation-guide/blob/4bfc370e6d803767347a2ac361b33af40788bd26/src/lib/questions/p5-royal.json#L1368) / 1 | gloomy | OK | GOOD | Unconfirmed |
| [youngmen_1_12](https://github.com/sexnine/p5-negotiation-guide/blob/4bfc370e6d803767347a2ac361b33af40788bd26/src/lib/questions/p5-royal.json#L1543) / 2 | gloomy | BAD | GOOD | Unconfirmed |
| [youngmen_1_13](https://github.com/sexnine/p5-negotiation-guide/blob/4bfc370e6d803767347a2ac361b33af40788bd26/src/lib/questions/p5-royal.json#L1578) / 2 | irritable | OK | GOOD | Shown as confirmed |
| [priest_0_0](https://github.com/sexnine/p5-negotiation-guide/blob/4bfc370e6d803767347a2ac361b33af40788bd26/src/lib/questions/p5-royal.json#L1683) / 1 | irritable | GOOD / OK? | OK | Unconfirmed |
| [priest_0_0](https://github.com/sexnine/p5-negotiation-guide/blob/4bfc370e6d803767347a2ac361b33af40788bd26/src/lib/questions/p5-royal.json#L1683) / 2 | irritable | OK | GOOD | Unconfirmed |
| [priest_1_4](https://github.com/sexnine/p5-negotiation-guide/blob/4bfc370e6d803767347a2ac361b33af40788bd26/src/lib/questions/p5-royal.json#L2103) / 2 | irritable | GOOD | OK | Unconfirmed |
| [priest_1_5](https://github.com/sexnine/p5-negotiation-guide/blob/4bfc370e6d803767347a2ac361b33af40788bd26/src/lib/questions/p5-royal.json#L2138) / 3 | timid | OK | BAD | Shown as confirmed |
| [priest_1_5](https://github.com/sexnine/p5-negotiation-guide/blob/4bfc370e6d803767347a2ac361b33af40788bd26/src/lib/questions/p5-royal.json#L2138) / 3 | upbeat | BAD | OK | Shown as confirmed |
| [priest_1_6](https://github.com/sexnine/p5-negotiation-guide/blob/4bfc370e6d803767347a2ac361b33af40788bd26/src/lib/questions/p5-royal.json#L2173) / 2 | irritable | OK | GOOD | Unconfirmed |
| [oyaji_0_0](https://github.com/sexnine/p5-negotiation-guide/blob/4bfc370e6d803767347a2ac361b33af40788bd26/src/lib/questions/p5-royal.json#L2523) / 3 | upbeat | BAD | OK | Unconfirmed |
| [oyaji_0_2](https://github.com/sexnine/p5-negotiation-guide/blob/4bfc370e6d803767347a2ac361b33af40788bd26/src/lib/questions/p5-royal.json#L2593) / 1 | upbeat | BAD | OK | Shown as confirmed |
| [oyaji_0_3](https://github.com/sexnine/p5-negotiation-guide/blob/4bfc370e6d803767347a2ac361b33af40788bd26/src/lib/questions/p5-royal.json#L2628) / 2 | irritable | BAD | OK | Unconfirmed |
| [oyaji_0_3](https://github.com/sexnine/p5-negotiation-guide/blob/4bfc370e6d803767347a2ac361b33af40788bd26/src/lib/questions/p5-royal.json#L2628) / 3 | irritable | BAD | OK | Unconfirmed |
| [oyaji_0_4](https://github.com/sexnine/p5-negotiation-guide/blob/4bfc370e6d803767347a2ac361b33af40788bd26/src/lib/questions/p5-royal.json#L2663) / 3 | irritable | OK | BAD | Unconfirmed |
| [oyaji_0_5](https://github.com/sexnine/p5-negotiation-guide/blob/4bfc370e6d803767347a2ac361b33af40788bd26/src/lib/questions/p5-royal.json#L2698) / 3 | irritable | OK | BAD | Unconfirmed |
| [oyaji_0_6](https://github.com/sexnine/p5-negotiation-guide/blob/4bfc370e6d803767347a2ac361b33af40788bd26/src/lib/questions/p5-royal.json#L2733) / 2 | irritable | OK | BAD | Unconfirmed |
| [oyaji_1_0](https://github.com/sexnine/p5-negotiation-guide/blob/4bfc370e6d803767347a2ac361b33af40788bd26/src/lib/questions/p5-royal.json#L2803) / 2 | irritable | OK | GOOD | Unconfirmed |
| [oyaji_1_5](https://github.com/sexnine/p5-negotiation-guide/blob/4bfc370e6d803767347a2ac361b33af40788bd26/src/lib/questions/p5-royal.json#L2978) / 3 | gloomy | BAD | OK | Unconfirmed |
| [oyaji_1_6](https://github.com/sexnine/p5-negotiation-guide/blob/4bfc370e6d803767347a2ac361b33af40788bd26/src/lib/questions/p5-royal.json#L3013) / 2 | timid | GOOD | OK | Unconfirmed |
| [oyaji_1_6](https://github.com/sexnine/p5-negotiation-guide/blob/4bfc370e6d803767347a2ac361b33af40788bd26/src/lib/questions/p5-royal.json#L3013) / 3 | irritable | OK | BAD | Unconfirmed |
| [oyaji_1_9](https://github.com/sexnine/p5-negotiation-guide/blob/4bfc370e6d803767347a2ac361b33af40788bd26/src/lib/questions/p5-royal.json#L3118) / 1 | irritable | BAD | GOOD | Unconfirmed |
| [oyaji_1_10](https://github.com/sexnine/p5-negotiation-guide/blob/4bfc370e6d803767347a2ac361b33af40788bd26/src/lib/questions/p5-royal.json#L3153) / 2 | irritable | BAD | GOOD | Unconfirmed |
| [oyaji_1_10](https://github.com/sexnine/p5-negotiation-guide/blob/4bfc370e6d803767347a2ac361b33af40788bd26/src/lib/questions/p5-royal.json#L3153) / 2 | timid | GOOD | BAD | Shown as confirmed |
| [oyaji_1_10](https://github.com/sexnine/p5-negotiation-guide/blob/4bfc370e6d803767347a2ac361b33af40788bd26/src/lib/questions/p5-royal.json#L3153) / 2 | upbeat | OK | BAD | Unconfirmed |
| [oyaji_1_13](https://github.com/sexnine/p5-negotiation-guide/blob/4bfc370e6d803767347a2ac361b33af40788bd26/src/lib/questions/p5-royal.json#L3258) / 1 | irritable | OK | GOOD | Unconfirmed |
| [oyaji_1_13](https://github.com/sexnine/p5-negotiation-guide/blob/4bfc370e6d803767347a2ac361b33af40788bd26/src/lib/questions/p5-royal.json#L3258) / 1 | upbeat | OK | BAD | Unconfirmed |
| [oyaji_1_13](https://github.com/sexnine/p5-negotiation-guide/blob/4bfc370e6d803767347a2ac361b33af40788bd26/src/lib/questions/p5-royal.json#L3258) / 2 | upbeat | GOOD | BAD | Unconfirmed |
| [oyaji_1_13](https://github.com/sexnine/p5-negotiation-guide/blob/4bfc370e6d803767347a2ac361b33af40788bd26/src/lib/questions/p5-royal.json#L3258) / 3 | gloomy | BAD | GOOD | Unconfirmed |
| [oyaji_1_13](https://github.com/sexnine/p5-negotiation-guide/blob/4bfc370e6d803767347a2ac361b33af40788bd26/src/lib/questions/p5-royal.json#L3258) / 3 | irritable | GOOD | BAD | Unconfirmed |
| [oyaji_1_14](https://github.com/sexnine/p5-negotiation-guide/blob/4bfc370e6d803767347a2ac361b33af40788bd26/src/lib/questions/p5-royal.json#L3293) / 2 | irritable | BAD | GOOD | Unconfirmed |
| [majo_0_0](https://github.com/sexnine/p5-negotiation-guide/blob/4bfc370e6d803767347a2ac361b33af40788bd26/src/lib/questions/p5-royal.json#L3363) / 1 | timid | OK | BAD | Unconfirmed |
| [majo_0_4](https://github.com/sexnine/p5-negotiation-guide/blob/4bfc370e6d803767347a2ac361b33af40788bd26/src/lib/questions/p5-royal.json#L3503) / 2 | upbeat | GOOD | BAD | Unconfirmed |
| [majo_1_0](https://github.com/sexnine/p5-negotiation-guide/blob/4bfc370e6d803767347a2ac361b33af40788bd26/src/lib/questions/p5-royal.json#L3643) / 2 | upbeat | BAD | OK | Shown as confirmed |
| [majo_1_0](https://github.com/sexnine/p5-negotiation-guide/blob/4bfc370e6d803767347a2ac361b33af40788bd26/src/lib/questions/p5-royal.json#L3643) / 3 | irritable | BAD | OK | Unconfirmed |
| [majo_1_6](https://github.com/sexnine/p5-negotiation-guide/blob/4bfc370e6d803767347a2ac361b33af40788bd26/src/lib/questions/p5-royal.json#L3853) / 1 | upbeat | GOOD | OK | Unconfirmed |
| [majo_1_14](https://github.com/sexnine/p5-negotiation-guide/blob/4bfc370e6d803767347a2ac361b33af40788bd26/src/lib/questions/p5-royal.json#L4133) / 1 | irritable | OK | GOOD | Unconfirmed |
| [lady_0_0](https://github.com/sexnine/p5-negotiation-guide/blob/4bfc370e6d803767347a2ac361b33af40788bd26/src/lib/questions/p5-royal.json#L4203) / 1 | gloomy | OK | GOOD | Shown as confirmed |
| [lady_0_1](https://github.com/sexnine/p5-negotiation-guide/blob/4bfc370e6d803767347a2ac361b33af40788bd26/src/lib/questions/p5-royal.json#L4238) / 2 | gloomy | BAD | GOOD | Shown as confirmed |
| [lady_0_2](https://github.com/sexnine/p5-negotiation-guide/blob/4bfc370e6d803767347a2ac361b33af40788bd26/src/lib/questions/p5-royal.json#L4273) / 1 | timid | OK | GOOD | Shown as confirmed |
| [lady_0_2](https://github.com/sexnine/p5-negotiation-guide/blob/4bfc370e6d803767347a2ac361b33af40788bd26/src/lib/questions/p5-royal.json#L4273) / 2 | irritable | BAD | GOOD | Unconfirmed |
| [lady_0_4](https://github.com/sexnine/p5-negotiation-guide/blob/4bfc370e6d803767347a2ac361b33af40788bd26/src/lib/questions/p5-royal.json#L4343) / 3 | gloomy | BAD | GOOD | Unconfirmed |
| [lady_0_5](https://github.com/sexnine/p5-negotiation-guide/blob/4bfc370e6d803767347a2ac361b33af40788bd26/src/lib/questions/p5-royal.json#L4378) / 2 | upbeat | OK | GOOD | Unconfirmed |
| [lady_0_5](https://github.com/sexnine/p5-negotiation-guide/blob/4bfc370e6d803767347a2ac361b33af40788bd26/src/lib/questions/p5-royal.json#L4378) / 3 | gloomy | BAD | GOOD | Unconfirmed |
| [lady_0_6](https://github.com/sexnine/p5-negotiation-guide/blob/4bfc370e6d803767347a2ac361b33af40788bd26/src/lib/questions/p5-royal.json#L4413) / 1 | gloomy | OK | GOOD | Shown as confirmed |
| [lady_0_7](https://github.com/sexnine/p5-negotiation-guide/blob/4bfc370e6d803767347a2ac361b33af40788bd26/src/lib/questions/p5-royal.json#L4448) / 3 | gloomy | OK | GOOD | Shown as confirmed |
| [lady_1_0](https://github.com/sexnine/p5-negotiation-guide/blob/4bfc370e6d803767347a2ac361b33af40788bd26/src/lib/questions/p5-royal.json#L4483) / 2 | upbeat | GOOD / OK | OK | Unconfirmed |
| [lady_1_2](https://github.com/sexnine/p5-negotiation-guide/blob/4bfc370e6d803767347a2ac361b33af40788bd26/src/lib/questions/p5-royal.json#L4553) / 1 | irritable | OK | GOOD | Unconfirmed |
| [lady_1_4](https://github.com/sexnine/p5-negotiation-guide/blob/4bfc370e6d803767347a2ac361b33af40788bd26/src/lib/questions/p5-royal.json#L4623) / 2 | gloomy | OK | GOOD | Shown as confirmed |
| [lady_1_4](https://github.com/sexnine/p5-negotiation-guide/blob/4bfc370e6d803767347a2ac361b33af40788bd26/src/lib/questions/p5-royal.json#L4623) / 2 | irritable | OK | GOOD | Unconfirmed |
| [lady_1_5](https://github.com/sexnine/p5-negotiation-guide/blob/4bfc370e6d803767347a2ac361b33af40788bd26/src/lib/questions/p5-royal.json#L4658) / 1 | gloomy | OK | BAD | Unconfirmed |
| [lady_1_5](https://github.com/sexnine/p5-negotiation-guide/blob/4bfc370e6d803767347a2ac361b33af40788bd26/src/lib/questions/p5-royal.json#L4658) / 3 | timid | BAD | OK | Shown as confirmed |
| [lady_1_6](https://github.com/sexnine/p5-negotiation-guide/blob/4bfc370e6d803767347a2ac361b33af40788bd26/src/lib/questions/p5-royal.json#L4693) / 1 | gloomy | GOOD / OK | OK | Unconfirmed |
| [lady_1_6](https://github.com/sexnine/p5-negotiation-guide/blob/4bfc370e6d803767347a2ac361b33af40788bd26/src/lib/questions/p5-royal.json#L4693) / 2 | timid | OK | BAD | Shown as confirmed |
| [lady_1_7](https://github.com/sexnine/p5-negotiation-guide/blob/4bfc370e6d803767347a2ac361b33af40788bd26/src/lib/questions/p5-royal.json#L4728) / 1 | gloomy | GOOD | OK | Shown as confirmed |
| [lady_1_7](https://github.com/sexnine/p5-negotiation-guide/blob/4bfc370e6d803767347a2ac361b33af40788bd26/src/lib/questions/p5-royal.json#L4728) / 3 | gloomy | OK | GOOD | Unconfirmed |
| [lady_1_9](https://github.com/sexnine/p5-negotiation-guide/blob/4bfc370e6d803767347a2ac361b33af40788bd26/src/lib/questions/p5-royal.json#L4798) / 2 | upbeat | OK | BAD | Unconfirmed |
| [lady_1_11](https://github.com/sexnine/p5-negotiation-guide/blob/4bfc370e6d803767347a2ac361b33af40788bd26/src/lib/questions/p5-royal.json#L4868) / 1 | irritable | BAD | GOOD | Unconfirmed |
| [lady_1_11](https://github.com/sexnine/p5-negotiation-guide/blob/4bfc370e6d803767347a2ac361b33af40788bd26/src/lib/questions/p5-royal.json#L4868) / 3 | gloomy | BAD | GOOD | Unconfirmed |
| [lady_1_13](https://github.com/sexnine/p5-negotiation-guide/blob/4bfc370e6d803767347a2ac361b33af40788bd26/src/lib/questions/p5-royal.json#L4938) / 1 | irritable | OK | GOOD | Unconfirmed |
| [lady_1_13](https://github.com/sexnine/p5-negotiation-guide/blob/4bfc370e6d803767347a2ac361b33af40788bd26/src/lib/questions/p5-royal.json#L4938) / 1 | upbeat | OK | BAD | Unconfirmed |
| [lady_1_13](https://github.com/sexnine/p5-negotiation-guide/blob/4bfc370e6d803767347a2ac361b33af40788bd26/src/lib/questions/p5-royal.json#L4938) / 3 | irritable | BAD | GOOD | Unconfirmed |
| [lady_1_14](https://github.com/sexnine/p5-negotiation-guide/blob/4bfc370e6d803767347a2ac361b33af40788bd26/src/lib/questions/p5-royal.json#L4973) / 3 | upbeat | OK | GOOD | Unconfirmed |
| [lady_1_15](https://github.com/sexnine/p5-negotiation-guide/blob/4bfc370e6d803767347a2ac361b33af40788bd26/src/lib/questions/p5-royal.json#L5008) / 2 | gloomy | OK | GOOD | Unconfirmed |
| [youngwomen_0_5](https://github.com/sexnine/p5-negotiation-guide/blob/4bfc370e6d803767347a2ac361b33af40788bd26/src/lib/questions/p5-royal.json#L5218) / 1 | irritable | GOOD | BAD | Unconfirmed |
| [youngwomen_0_5](https://github.com/sexnine/p5-negotiation-guide/blob/4bfc370e6d803767347a2ac361b33af40788bd26/src/lib/questions/p5-royal.json#L5218) / 1 | upbeat | GOOD | OK | Unconfirmed |
| [youngwomen_0_7](https://github.com/sexnine/p5-negotiation-guide/blob/4bfc370e6d803767347a2ac361b33af40788bd26/src/lib/questions/p5-royal.json#L5288) / 1 | irritable | OK | GOOD | Unconfirmed |
| [youngwomen_0_7](https://github.com/sexnine/p5-negotiation-guide/blob/4bfc370e6d803767347a2ac361b33af40788bd26/src/lib/questions/p5-royal.json#L5288) / 2 | gloomy | OK | GOOD | Unconfirmed |
| [youngwomen_0_7](https://github.com/sexnine/p5-negotiation-guide/blob/4bfc370e6d803767347a2ac361b33af40788bd26/src/lib/questions/p5-royal.json#L5288) / 3 | irritable | GOOD | OK | Unconfirmed |
| [youngwomen_1_0](https://github.com/sexnine/p5-negotiation-guide/blob/4bfc370e6d803767347a2ac361b33af40788bd26/src/lib/questions/p5-royal.json#L5323) / 2 | timid | OK | GOOD | Shown as confirmed |
| [youngwomen_1_1](https://github.com/sexnine/p5-negotiation-guide/blob/4bfc370e6d803767347a2ac361b33af40788bd26/src/lib/questions/p5-royal.json#L5358) / 1 | irritable | BAD | OK | Shown as confirmed |
| [youngwomen_1_2](https://github.com/sexnine/p5-negotiation-guide/blob/4bfc370e6d803767347a2ac361b33af40788bd26/src/lib/questions/p5-royal.json#L5393) / 3 | upbeat | GOOD | OK | Unconfirmed |
| [youngwomen_1_3](https://github.com/sexnine/p5-negotiation-guide/blob/4bfc370e6d803767347a2ac361b33af40788bd26/src/lib/questions/p5-royal.json#L5428) / 3 | upbeat | OK | GOOD | Unconfirmed |
| [youngwomen_1_5](https://github.com/sexnine/p5-negotiation-guide/blob/4bfc370e6d803767347a2ac361b33af40788bd26/src/lib/questions/p5-royal.json#L5498) / 1 | timid | OK | GOOD | Unconfirmed |
| [youngwomen_1_5](https://github.com/sexnine/p5-negotiation-guide/blob/4bfc370e6d803767347a2ac361b33af40788bd26/src/lib/questions/p5-royal.json#L5498) / 1 | upbeat | GOOD | OK | Unconfirmed |
| [youngwomen_1_7](https://github.com/sexnine/p5-negotiation-guide/blob/4bfc370e6d803767347a2ac361b33af40788bd26/src/lib/questions/p5-royal.json#L5568) / 1 | irritable | OK | GOOD | Unconfirmed |
| [youngwomen_1_7](https://github.com/sexnine/p5-negotiation-guide/blob/4bfc370e6d803767347a2ac361b33af40788bd26/src/lib/questions/p5-royal.json#L5568) / 3 | irritable | GOOD | OK | Unconfirmed |
| [youngwomen_1_10](https://github.com/sexnine/p5-negotiation-guide/blob/4bfc370e6d803767347a2ac361b33af40788bd26/src/lib/questions/p5-royal.json#L5673) / 2 | irritable | OK | GOOD | Unconfirmed |
| [baba_0_2](https://github.com/sexnine/p5-negotiation-guide/blob/4bfc370e6d803767347a2ac361b33af40788bd26/src/lib/questions/p5-royal.json#L5953) / 1 | upbeat | OK | BAD | Unconfirmed |
| [baba_1_1](https://github.com/sexnine/p5-negotiation-guide/blob/4bfc370e6d803767347a2ac361b33af40788bd26/src/lib/questions/p5-royal.json#L6198) / 1 | upbeat | BAD | OK | Shown as confirmed |
| [baba_1_6](https://github.com/sexnine/p5-negotiation-guide/blob/4bfc370e6d803767347a2ac361b33af40788bd26/src/lib/questions/p5-royal.json#L6373) / 3 | irritable | BAD | GOOD | Shown as confirmed |
| [baba_1_6](https://github.com/sexnine/p5-negotiation-guide/blob/4bfc370e6d803767347a2ac361b33af40788bd26/src/lib/questions/p5-royal.json#L6373) / 3 | timid | GOOD | OK | Shown as confirmed |
| [baba_1_7](https://github.com/sexnine/p5-negotiation-guide/blob/4bfc370e6d803767347a2ac361b33af40788bd26/src/lib/questions/p5-royal.json#L6408) / 2 | gloomy | OK | GOOD | Unconfirmed |
| [child_0_0](https://github.com/sexnine/p5-negotiation-guide/blob/4bfc370e6d803767347a2ac361b33af40788bd26/src/lib/questions/p5-royal.json#L6723) / 3 | timid | OK | GOOD | Shown as confirmed |
| [child_0_1](https://github.com/sexnine/p5-negotiation-guide/blob/4bfc370e6d803767347a2ac361b33af40788bd26/src/lib/questions/p5-royal.json#L6758) / 2 | upbeat | OK | GOOD | Shown as confirmed |
| [child_0_2](https://github.com/sexnine/p5-negotiation-guide/blob/4bfc370e6d803767347a2ac361b33af40788bd26/src/lib/questions/p5-royal.json#L6793) / 3 | upbeat | BAD | GOOD | Unconfirmed |
| [child_0_5](https://github.com/sexnine/p5-negotiation-guide/blob/4bfc370e6d803767347a2ac361b33af40788bd26/src/lib/questions/p5-royal.json#L6898) / 1 | gloomy | GOOD | BAD | Shown as confirmed |
| [child_0_6](https://github.com/sexnine/p5-negotiation-guide/blob/4bfc370e6d803767347a2ac361b33af40788bd26/src/lib/questions/p5-royal.json#L6933) / 3 | timid | GOOD | OK | Unconfirmed |
| [child_0_7](https://github.com/sexnine/p5-negotiation-guide/blob/4bfc370e6d803767347a2ac361b33af40788bd26/src/lib/questions/p5-royal.json#L6968) / 3 | gloomy | GOOD | OK | Unconfirmed |
| [child_1_0](https://github.com/sexnine/p5-negotiation-guide/blob/4bfc370e6d803767347a2ac361b33af40788bd26/src/lib/questions/p5-royal.json#L7003) / 1 | timid | OK | GOOD | Shown as confirmed |
| [child_1_2](https://github.com/sexnine/p5-negotiation-guide/blob/4bfc370e6d803767347a2ac361b33af40788bd26/src/lib/questions/p5-royal.json#L7073) / 1 | gloomy | GOOD | OK | Unconfirmed |
| [child_1_5](https://github.com/sexnine/p5-negotiation-guide/blob/4bfc370e6d803767347a2ac361b33af40788bd26/src/lib/questions/p5-royal.json#L7178) / 1 | timid | OK | GOOD | Shown as confirmed |
| [child_1_7](https://github.com/sexnine/p5-negotiation-guide/blob/4bfc370e6d803767347a2ac361b33af40788bd26/src/lib/questions/p5-royal.json#L7248) / 1 | upbeat | OK/BAD? | OK | Unconfirmed |
| [child_1_7](https://github.com/sexnine/p5-negotiation-guide/blob/4bfc370e6d803767347a2ac361b33af40788bd26/src/lib/questions/p5-royal.json#L7248) / 3 | irritable | GOOD | OK | Shown as confirmed |
| [child_1_9](https://github.com/sexnine/p5-negotiation-guide/blob/4bfc370e6d803767347a2ac361b33af40788bd26/src/lib/questions/p5-royal.json#L7318) / 1 | timid | OK | GOOD | Unconfirmed |
| [child_1_11](https://github.com/sexnine/p5-negotiation-guide/blob/4bfc370e6d803767347a2ac361b33af40788bd26/src/lib/questions/p5-royal.json#L7388) / 1 | gloomy | GOOD | BAD | Unconfirmed |
| [child_1_11](https://github.com/sexnine/p5-negotiation-guide/blob/4bfc370e6d803767347a2ac361b33af40788bd26/src/lib/questions/p5-royal.json#L7388) / 3 | timid | OK | BAD | Unconfirmed |
| [kemono_0_0](https://github.com/sexnine/p5-negotiation-guide/blob/4bfc370e6d803767347a2ac361b33af40788bd26/src/lib/questions/p5-royal.json#L7563) / 2 | upbeat | OK | GOOD | Shown as confirmed |
| [kemono_0_1](https://github.com/sexnine/p5-negotiation-guide/blob/4bfc370e6d803767347a2ac361b33af40788bd26/src/lib/questions/p5-royal.json#L7598) / 1 | irritable | BAD | GOOD | Unconfirmed |
| [kemono_0_2](https://github.com/sexnine/p5-negotiation-guide/blob/4bfc370e6d803767347a2ac361b33af40788bd26/src/lib/questions/p5-royal.json#L7633) / 3 | timid | BAD | OK | Shown as confirmed |
| [kemono_0_3](https://github.com/sexnine/p5-negotiation-guide/blob/4bfc370e6d803767347a2ac361b33af40788bd26/src/lib/questions/p5-royal.json#L7668) / 3 | gloomy | BAD | GOOD | Shown as confirmed |
| [kemono_1_3](https://github.com/sexnine/p5-negotiation-guide/blob/4bfc370e6d803767347a2ac361b33af40788bd26/src/lib/questions/p5-royal.json#L7948) / 1 | irritable | OK | GOOD | Unconfirmed |
| [kemono_1_9](https://github.com/sexnine/p5-negotiation-guide/blob/4bfc370e6d803767347a2ac361b33af40788bd26/src/lib/questions/p5-royal.json#L8158) / 1 | irritable | BAD | GOOD | Unconfirmed |
| [kemono_1_10](https://github.com/sexnine/p5-negotiation-guide/blob/4bfc370e6d803767347a2ac361b33af40788bd26/src/lib/questions/p5-royal.json#L8193) / 1 | irritable | OK | BAD | Unconfirmed |
| [kemono_1_13](https://github.com/sexnine/p5-negotiation-guide/blob/4bfc370e6d803767347a2ac361b33af40788bd26/src/lib/questions/p5-royal.json#L8298) / 1 | irritable | OK | GOOD | Unconfirmed |
| [kemono_1_15](https://github.com/sexnine/p5-negotiation-guide/blob/4bfc370e6d803767347a2ac361b33af40788bd26/src/lib/questions/p5-royal.json#L8368) / 2 | gloomy | BAD | GOOD | Unconfirmed |
| [heehaw_0_0](https://github.com/sexnine/p5-negotiation-guide/blob/4bfc370e6d803767347a2ac361b33af40788bd26/src/lib/questions/p5-royal.json#L8403) / 1 | timid | OK | GOOD | Unconfirmed |
| [heehaw_0_0](https://github.com/sexnine/p5-negotiation-guide/blob/4bfc370e6d803767347a2ac361b33af40788bd26/src/lib/questions/p5-royal.json#L8403) / 3 | upbeat | BAD | GOOD | Unconfirmed |
| [heehaw_0_1](https://github.com/sexnine/p5-negotiation-guide/blob/4bfc370e6d803767347a2ac361b33af40788bd26/src/lib/questions/p5-royal.json#L8438) / 3 | gloomy | OK | GOOD | Unconfirmed |
| [heehaw_0_2](https://github.com/sexnine/p5-negotiation-guide/blob/4bfc370e6d803767347a2ac361b33af40788bd26/src/lib/questions/p5-royal.json#L8473) / 3 | gloomy | BAD | GOOD | Unconfirmed |
| [heehaw_0_2](https://github.com/sexnine/p5-negotiation-guide/blob/4bfc370e6d803767347a2ac361b33af40788bd26/src/lib/questions/p5-royal.json#L8473) / 3 | upbeat | BAD | GOOD | Unconfirmed |
| [heehaw_0_4](https://github.com/sexnine/p5-negotiation-guide/blob/4bfc370e6d803767347a2ac361b33af40788bd26/src/lib/questions/p5-royal.json#L8543) / 1 | gloomy | GOOD | OK | Unconfirmed |
| [heehaw_0_5](https://github.com/sexnine/p5-negotiation-guide/blob/4bfc370e6d803767347a2ac361b33af40788bd26/src/lib/questions/p5-royal.json#L8578) / 1 | gloomy | GOOD | OK | Unconfirmed |
| [heehaw_0_5](https://github.com/sexnine/p5-negotiation-guide/blob/4bfc370e6d803767347a2ac361b33af40788bd26/src/lib/questions/p5-royal.json#L8578) / 1 | upbeat | BAD | GOOD | Unconfirmed |
| [heehaw_0_6](https://github.com/sexnine/p5-negotiation-guide/blob/4bfc370e6d803767347a2ac361b33af40788bd26/src/lib/questions/p5-royal.json#L8613) / 1 | gloomy | OK | BAD | Unconfirmed |
| [heehaw_0_7](https://github.com/sexnine/p5-negotiation-guide/blob/4bfc370e6d803767347a2ac361b33af40788bd26/src/lib/questions/p5-royal.json#L8648) / 1 | gloomy | GOOD | OK | Unconfirmed |
| [heehaw_1_1](https://github.com/sexnine/p5-negotiation-guide/blob/4bfc370e6d803767347a2ac361b33af40788bd26/src/lib/questions/p5-royal.json#L8718) / 1 | upbeat | OK | GOOD | Unconfirmed |
| [heehaw_1_2](https://github.com/sexnine/p5-negotiation-guide/blob/4bfc370e6d803767347a2ac361b33af40788bd26/src/lib/questions/p5-royal.json#L8753) / 1 | upbeat | OK | GOOD | Unconfirmed |
| [heehaw_1_3](https://github.com/sexnine/p5-negotiation-guide/blob/4bfc370e6d803767347a2ac361b33af40788bd26/src/lib/questions/p5-royal.json#L8788) / 1 | gloomy | BAD | OK | Unconfirmed |
| [heehaw_1_3](https://github.com/sexnine/p5-negotiation-guide/blob/4bfc370e6d803767347a2ac361b33af40788bd26/src/lib/questions/p5-royal.json#L8788) / 2 | gloomy | GOOD | OK | Unconfirmed |
| [heehaw_1_4](https://github.com/sexnine/p5-negotiation-guide/blob/4bfc370e6d803767347a2ac361b33af40788bd26/src/lib/questions/p5-royal.json#L8823) / 3 | upbeat | BAD | OK | Unconfirmed |
| [heehaw_1_10](https://github.com/sexnine/p5-negotiation-guide/blob/4bfc370e6d803767347a2ac361b33af40788bd26/src/lib/questions/p5-royal.json#L9033) / 3 | gloomy | OK | BAD | Unconfirmed |
| [heehaw_1_11](https://github.com/sexnine/p5-negotiation-guide/blob/4bfc370e6d803767347a2ac361b33af40788bd26/src/lib/questions/p5-royal.json#L9068) / 2 | gloomy | GOOD | BAD | Unconfirmed |
| [heehaw_1_15](https://github.com/sexnine/p5-negotiation-guide/blob/4bfc370e6d803767347a2ac361b33af40788bd26/src/lib/questions/p5-royal.json#L9208) / 1 | upbeat | OK | BAD | Unconfirmed |
| [heehaw_1_15](https://github.com/sexnine/p5-negotiation-guide/blob/4bfc370e6d803767347a2ac361b33af40788bd26/src/lib/questions/p5-royal.json#L9208) / 2 | gloomy | OK | GOOD | Unconfirmed |
