# Full stored-data validation — 2026-10-11

Completed a fresh web-source pass over every stored gameplay dataset. Corrected
corroborated errors and recorded unresolved evidence gaps. This is comprehensive
coverage of the stored records, not a claim that every game outcome was replayed
or every optional conversation in Royal is represented.

## Coverage and changes

| Dataset | Final stored coverage | Findings and changes |
| --- | --- | --- |
| Confidants | All 20; 996 prompt groups / 2,615 choices | 17 files corrected; 25 additional groups / 62 choices; six with-Persona scoring corrections, one existing without-Persona correction, missing calls and exact wording |
| Negotiations | 264 extraction-backed Royal encounters + 6 unresolved legacy prompts; 3,240 total outcome cells | 145 populated cells corrected; 1,379 missing matching-answer cells filled; 5 encounters added; 12 duplicate variants merged; attribution spellings/placeholders fixed |
| Outings | All 106 records; 154 prompts / 290 choices | 18 records corrected; vanilla Chihaya scene replaced; recipient attribution and point columns repaired; 20 verified alternate guest payouts stored |
| Miscellaneous | 38 crosswords, 8 darts answers, 13 twin/Lavenza outings, 7 jazz weekday effects, 22 Sunday skills, 4 Futaba upgrades | Answers/schedules corroborated; four twin requirements corrected; Saturday jazz wording clarified |
| Fusion | 232 personas, 24 special recipes / 94 ingredient references, 522 defined chart cells / 54 absent cells, 216 treasure shifts, 10 warden requests | Stored tables agree with both source-owner calculators; incorrect supporting documentation corrected |

Detailed sources, correction ledgers and uncertainties:

- [Confidant validation](2026-10-confidants-validation.md): current Royal tables,
  extracted scene menus and Royal patch overrides. Matching identical answer text
  across unrelated prompts caused earlier Yusuke and Maruki phone scoring errors.
- [Negotiation validation](2026-10-negotiation-validation.md): pinned game-extracted
  Royal source, reaction column mapping, all changed cells and conflicting reports.
  The older community table matched our old copy but was incomplete itself.
- [Outings and miscellaneous validation](2026-10-outings-misc-validation.md): all
  106 outing IDs with evidence, equivalent host/guest-view checks, exact menu text,
  dates, requirements and remaining unknown values.
- [Fusion validation](2026-10-fusion-validation.md): both calculator revisions,
  exhaustive table comparisons, documentation fixes and engine/context limits.

## Chihaya report

The remembered missing option around Rank 7 was not reproduced: the extracted
Rank 7 menu and phone call and the Rank 7.5 request menus match the stored choices,
and those choices expand in the app. The request scene is now labelled clearly.
Confirmed omissions elsewhere were repaired: five Rank 1 prompt groups, the
Rank 9 friendship phone call, repeat-question outcomes and romance prerequisites.
The 9/22 outing also contained original P5's Mishima dialogue instead of Royal's
Hifumi/Yusuke/Chihaya scene; it now contains the Royal choices. Exact source links
are in the confidant and outings reports.

## Rendering corrections

Other-confidant payouts previously ignored the matching-Persona toggle. The new
optional `alsoWo` values select the verified alternate payout for each recipient.
Unknown guest alternates display `?` with an explanatory tooltip instead of the
boosted number. Guest badges stay intact when wrapping on phones. Negotiation
uncertainty copy now covers conflicting Royal reports as well as unverified ones.

## Remaining limits

- Negotiations retain six unmatched community prompts, 56 blank legacy cells and
  43 visibly uncertain outcomes: 27 extraction/report conflicts plus 16 populated
  legacy cells. Unknown shadow attribution for newly added encounters is left blank.
- Confidants retain 107 unknown without-Persona slots (61 in automatic Morgana ranks)
  and the source disagreements itemized in their report. A text extraction alone
  cannot prove all affinity modifiers or branch reachability.
- Outings retain all 65 partial and 21 unverified flags. Twelve guest alternate
  payout entries remain unknown; existing primary point-column nulls remain where
  sources do not establish them. The roster is not every optional Royal event.
- Fusion data agreement does not resolve current engine limits for DLC results,
  detailed unlock conditions, or current-level treasure fusion. Those mechanics
  were documented, not changed in this stored-data pass.

## Reproducible checks

These passed against the final edits:

```bash
bun scripts/validate-data.ts
python3 scripts/validate-negotiations.py
bunx tsc --noEmit
bun run build
git diff --check
```

The structural check validates loaded choices, alternate-column alignment, point
ranges, unique outing IDs and Confidant recipient references. It does not substitute
for source research. The negotiation check downloads a pinned source and verifies
its SHA-256 before comparing all 264 Royal menus and 3,168 Royal outcome cells;
it also prevents unresolved conflict flags from disappearing.

## Browser QA

App served from this DiveMac checkout at `http://127.0.0.1:8791`, through the T3
collaborative Chromium preview hosted on Macintosh. A temporary local SSH tunnel
connected the browser to the app; automation stayed hidden. No deployment performed.

| Criterion | Viewport | Result | Evidence |
| --- | --- | --- | --- |
| Restored Chihaya Rank 9 friendship phone renders separately from romance with correct alternate points | 390 × 844, dark | Passed | [Phone screenshot](/Users/burbujamc/.t3/userdata/artifacts/chrome-qa/p5r-cheatsheet/20261011-data-validation/01-chihaya-friendship-mobile.png) |
| Group payouts change from Mishima +2 / Yusuke +3 to +1 / +2 with toggle off; unknown guest alternates show `?`; badges wrap intact | 390 × 844 and 1440 × 900 | Passed | [Final mobile screenshot](/Users/burbujamc/.t3/userdata/artifacts/chrome-qa/p5r-cheatsheet/20261011-data-validation/03-group-payouts-mobile.png); desktop DOM inspection |
| Correct Royal negotiation options and outcomes are searchable; disputed outcomes retain dashed `?` chips and updated tooltips | 390 × 844 and 1440 × 900 | Passed | [Desktop screenshot](/Users/burbujamc/.t3/userdata/artifacts/chrome-qa/p5r-cheatsheet/20261011-data-validation/04-royal-negotiation-desktop.png); uncertainty-chip DOM inspection |

Saved images were opened and visually inspected. No horizontal overflow on checked
screens. No captured runtime errors, console warnings or failed resource responses
during the instrumented flows. Capture and some native click calls were intermittent;
DOM inspection/interactions and saved-image retries through the same T3 browser
completed the checks. These app checks do not establish gameplay outcomes in a
running copy of Persona 5 Royal. The dev server and temporary tunnel were stopped
at completion.
