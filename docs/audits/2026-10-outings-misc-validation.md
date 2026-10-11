# Outings and miscellaneous data validation — October 2026

Reviewed on October 11, 2026. Scope: `outings.json`, `jazzClub.ts`, `crosswords.ts`, `darts.ts`, and `twinOutings.ts`.

## Coverage and confidence

This pass examined **all 106 outing records**, originally **155 prompts / 292 choices**, across **16 Confidants**, plus **38 crossword answers**, **8 darts answers**, **13 twin/Lavenza outings**, **7 Jazz Club weekday descriptions**, **22 Sunday skills**, and **4 Futaba support upgrades**. After replacing the vanilla Chihaya scene, outings contain 154 prompts / 290 choices. All existing 65 `partial` and 21 `unverified` flags remain.

Every outing was compared against the freshly fetched source roster and answer tables where available; each stored menu string was also searched against the game's extracted messages. Fresh Royal invitation tables were used, avoiding the adjacent original Persona 5 calendar. **Coverage is not a claim that every cell is conclusively verified**: the legacy records, unknown point columns, and disagreements below remain unresolved.

Primary evidence for English menu text is [Mysh's extracted Royal messages](https://mysh.dev/tools/persona/5r), including all 178 files in its [e800 outing directory](https://mysh.dev/tools/persona/5r/files/dataR.cpk/event/event_data/message/e800) and the e740 group invitations in [e700](https://mysh.dev/tools/persona/5r/files/dataR.cpk/event/event_data/message/e700). Where a `patch1R.cpk` replacement exists, it was checked alongside `dataR.cpk`. These are game-text extractions hosted by a third party, not an Atlus publication.

Fresh supporting sources are the source-owner [social events](https://github.com/aqiu384/megaten-database/blob/master/docs/p5r/social-events.md), [ACE walkthrough](https://github.com/aqiu384/megaten-database/blob/master/docs/p5r/ace-walkthrough.md), [overworld](https://github.com/aqiu384/megaten-database/blob/master/docs/p5r/overworld.md), and the relevant Wiki Confidant tables plus [Royal invitation calendar](https://megamitensei.fandom.com/wiki/Confidant_Invitations). The two aqiu384 documents share an author and are **not independent corroboration**. Guide/Wiki agreement is also weaker than direct game text for distinguishing vanilla from Royal.

`game-dialogue`, used by corrected records' `sources`, refers to the Mysh game-message evidence linked in the inventory below. These links establish menu wording and recipients; blank or conflicting numeric columns were not silently filled.

## Corrections applied

| Records | Problem and corrected behavior | Evidence |
| --- | --- | --- |
| `fortune-akihabara-0922` | A vanilla Mishima/Chihaya conversation had been attached to Royal's Hifumi/Yusuke/Chihaya invitation. Replaced with the actual Royal group question and recipients. | [Vanilla scene](https://mysh.dev/tools/persona/5/view?file=%5Cdata%5Cevent%5Ce700%5Ce740%5Ce740_061.PAK%5C..%2F..%2F..%2Fevent_data%2Fmessage%2Fe700%2Fe740_061.bmd), Royal `e740_061` below, [Hifumi table](https://megamitensei.fandom.com/wiki/Confidant/Hifumi_Togo) |
| `priestess-ikebukuro-0730` | Two responses award Mishima, not Makoto; another awards Yusuke, not Makoto. Restored guest attribution and explicit guest W/W/O columns (2/1 and 3/2 respectively). | Royal `e740_021`, [Makoto table](https://megamitensei.fandom.com/wiki/Confidant/Makoto_Niijima) |
| `priestess-jinbocho-0815`, `star-jinbocho-0815` | Imported musical-note cells were left null or stored as base gains. Restored Makoto's opening W2/W/O1 and the documented W3 payout to both Makoto and Hifumi. The latter W/O remains unknown. | Royal `e740_051`, [Makoto table](https://megamitensei.fandom.com/wiki/Confidant/Makoto_Niijima) |
| `devil-asakusa-1106`, `empress-asakusa-1106` | Ohya's copy incorrectly treated Haru's opening answers as Ohya gains. Redirected those to Haru and restored the final two answers' documented dual payout. Kept host and guest views consistent. | Royal `e740_081`, [Haru table](https://megamitensei.fandom.com/wiki/Confidant/Haru_Okumura), [Ohya table](https://megamitensei.fandom.com/wiki/Confidant/Ichiko_Ohya) |
| `justice-shinagawa-0729`, `devil-shinagawa-0729` | Ohya's documented +3/+3 and +2/+2 aquarium choices were absent or imported as base +2. Restored both guest payouts and the corresponding Ohya-view columns. | Royal `e740_131` including patch version, [Akechi table](https://megamitensei.fandom.com/wiki/Confidant/Goro_Akechi) |
| `tower-suidobashi-1103`, `moon-suidobashi-1103` | Shinya's copy credited him for a Mishima-only response and all three final alternatives. Redirected Moon gains to Mishima; retained Shinya's documented joint gain on the first final response. Filled the guest alternate from the corresponding host view. | Royal `e740_071`, [Mishima table](https://megamitensei.fandom.com/wiki/Confidant/Yuuki_Mishima), [Shinya table](https://megamitensei.fandom.com/wiki/Confidant/Shinya_Oda) |
| `star-akihabara-0922` | Corrected a menu phrase; restored omitted Yusuke guest gains; normalized documented guest with-Persona values to agree with the corresponding host record. Unknown alternate values remain absent. | Royal `e740_061`, [Hifumi table](https://megamitensei.fandom.com/wiki/Confidant/Hifumi_Togo) |
| `emperor-leblanc-0727`, `emperor-leblanc-0808`, `emperor-leblanc-0811` | Base gains or missing alternate columns had been imported despite explicit W3/W/O2 cells. Restored those columns. | [Yusuke table](https://megamitensei.fandom.com/wiki/Confidant/Yusuke_Kitagawa), [ACE route](https://github.com/aqiu384/megaten-database/blob/master/docs/p5r/ace-walkthrough.md) |
| `death-inokashira`, `star-jinbocho`, `chariot-suidobashi` | Corrected exact English choice text. The legacy Ryuji outing keeps its uncertainty flag. | Royal `e815_133`, `e803_173`, `e807_071` below |
| Twin movie theater, aquarium, beach, Destinyland | Required watching a movie rather than merely visiting; corrected aquarium book title and July 29 invitation detail; added beach daytime/weather and Destinyland weather/story restrictions. | [Twins table and footnotes](https://megamitensei.fandom.com/wiki/Caroline_%26_Justine), [Royal overworld](https://github.com/aqiu384/megaten-database/blob/master/docs/p5r/overworld.md), [VGKami outing guide](https://vgkami.com/persona-5-royal-justine-and-caroline-hangout-guide/) |
| Jazz Saturday description | A simple weekly cycle beginning with Monday can mislead players on story-blocked dates. Clarified that the drink varies by calendar date and story events interrupt the rotation. | [Jazz Jin's detailed Saturday calendar](https://megamitensei.fandom.com/wiki/Jazz_Jin) |

`alsoWo` records only known alternate guest gains. Host points and guest points are separate: talking to one person does not guarantee that person receives the affinity gain. Unknown guest alternates remain absent and are handled by the application's uncertainty display.

## Unchanged miscellaneous datasets

- **Crosswords:** all 38 stored answers match the fresh [Wiki answer table](https://megamitensei.fandom.com/wiki/Crossword_Puzzles) and [RPG Site list](https://www.rpgsite.net/feature/9655-persona-5-royal-crossword-solutions). Minor clue punctuation/capitalization varies by guide and does not change solutions. The old missing four answers and singular first answer are already fixed. The English game/guide clue for Lachesis can say “god”; do not change it merely because the deity is female.
- **Darts:** all 8 encouragement answers match the fresh [Darts table](https://megamitensei.fandom.com/wiki/Darts) and source-owner [overworld notes](https://github.com/aqiu384/megaten-database/blob/master/docs/p5r/overworld.md). Kasumi is kept for the app's existing naming/spoiler convention. Akechi has no encouragement answer, so his absence from this answer-only array is correct.
- **Jazz Sunday skills:** every one of the 22 date/skill pairs and all 4 Futaba effects match the [fresh Jazz Jin calendar](https://megamitensei.fandom.com/wiki/Jazz_Jin) and source-owner overworld notes. Missing Sundays are story-blocked dates, not accidentally omitted skills. Weekday effects agree with those sources. The singer's doubling mechanic and exact Saturday calendar are additional content currently outside the schema.
- **Twins:** all 13 rewards and stored date ranges match the fresh [Twins table](https://megamitensei.fandom.com/wiki/Caroline_%26_Justine). Retained July 28 for Sky Tower, September 3 for Maid Café, November 25 for Leblanc and December 1–19 for the mall. Several older guides disagree on these dates; those older discrepancies do not justify reverting the present data. January 13's prior-Leblanc requirement is already present.

## Remaining evidence gaps and source conflicts

1. **All 21 `unverified` flags remain.** Exact menu text for the 19 legacy hangout records is corroborated in the extracted game files (inventory below). That establishes the scene and wording, but does not by itself prove every stored point value, rank restriction, or availability condition. Ann's and Hifumi's legacy Hawaii records still have no documented choices.
2. **65 partial records remain partial.** A scoring-only guide does not establish the omitted menu alternatives or their values. This pass did not fabricate menus to clear flags.
3. **Base affinity, displayed notes, Persona bonuses, immediate-invite bonuses and exam bonuses are different quantities.** Raw `[f 5 13 …]` commands are corroboration of recipients/base gain, not automatically the displayed W/W/O number. Several older best-answer-only rows appear to mix base gains with with-Persona values. Candidate rows include Ryuji's Akihabara, Makoto's Harajuku, Yusuke's Ogikubo, and Haru's Ginza/Meiji outings. Their legacy flags remain; no guessed numeric conversion was applied.
4. **The two Haru/Ohya pages disagree on the first festival question's second W/O value.** The Ohya guest view now follows Haru's own stored table so the same scene does not have two inconsistent host values. Final dual payouts use the explicit mixed-arcana columns. More controlled in-game verification would be useful for immediate-invite/exam effects.
5. **Hifumi's Akihabara Wiki puts some tagged guest values only in the W/O column, while the source-owner guide records base gains.** Correct recipients and matching-Persona values can be corroborated by the raw game commands and paired host records; alternate guest gains remain unknown rather than treating the source's formatting as a complete two-column table.
6. **Mysh's generated branch annotations can be wrong.** The “Response to selection” labels sometimes shift a branch. Only literal menu order, actual response text and raw commands were used; these inferred labels were not treated as game data.
7. Christmas, Valentine's Day and White Day romance scenes remain outside the existing outings roster. This pass validates stored data; it does not claim the present roster is every possible optional scene in Royal.

## Complete outing inventory

Every stored ID is listed. “Source table/route” means the fresh Wiki/aqiu384 roster was checked; “Game menu” adds literal Royal message evidence. “Legacy uncertainty retained” means the stored flags remain despite text corroboration. Links are to exact game files, not search results.

| Stored record | Evidence checked | Outcome |
| --- | --- | --- |
| `lovers-study-0509` | Source table/route | Scoring-only coverage retained |
| `lovers-study-0711` | Source table/route | Scoring-only coverage retained |
| `lovers-study-1015` | Source table/route | Scoring-only coverage retained |
| `lovers-movie-0717` | Source table/route | Scoring-only coverage retained |
| `lovers-meiji-0806` | [Game menu `e740_011`](https://mysh.dev/tools/persona/5r/view?file=%5CdataR.cpk%5Cevent%5Ce700%5Ce740%5Ce740_011.PAK%5C..%2F..%2F..%2Fevent_data%2Fmessage%2Fe700%2Fe740_011.bmd) | Scoring-only coverage retained |
| `lovers-inokashira` | [Game menu `e815_061`](https://mysh.dev/tools/persona/5r/view?file=%5CdataR.cpk%5Cevent%5Ce800%5Ce810%5Ce815_061.PAK%5C..%2F..%2F..%2Fevent_data%2Fmessage%2Fe800%2Fe815_061.bmd) | Scoring-only coverage retained |
| `lovers-shibuya-buffet` | [Game menu `e827_061`](https://mysh.dev/tools/persona/5r/view?file=%5CdataR.cpk%5Cevent%5Ce800%5Ce820%5Ce827_061.PAK%5C..%2F..%2F..%2Fevent_data%2Fmessage%2Fe800%2Fe827_061.bmd) | Compared; source unknown cells retained |
| `lovers-harajuku` | [Game menu `e805_061`](https://mysh.dev/tools/persona/5r/view?file=%5CdataR.cpk%5Cevent%5Ce800%5Ce800%5Ce805_061.PAK%5C..%2F..%2F..%2Fevent_data%2Fmessage%2Fe800%2Fe805_061.bmd) | Scoring-only coverage retained |
| `lovers-ikebukuro` | [Game menu `e818_061`](https://mysh.dev/tools/persona/5r/view?file=%5CdataR.cpk%5Cevent%5Ce800%5Ce810%5Ce818_061.PAK%5C..%2F..%2F..%2Fevent_data%2Fmessage%2Fe800%2Fe818_061.bmd) | Compared; source unknown cells retained |
| `lovers-ueno` | [Game menu `e821_061`](https://mysh.dev/tools/persona/5r/view?file=%5CdataR.cpk%5Cevent%5Ce800%5Ce820%5Ce821_061.PAK%5C..%2F..%2F..%2Fevent_data%2Fmessage%2Fe800%2Fe821_061.bmd) | Legacy uncertainty retained |
| `lovers-hawaii` | Source table/route | Unresolved legacy record; no choices documented |
| `chariot-study-0510` | Source table/route | Scoring-only coverage retained |
| `chariot-harajuku-0529` | [Game menu `e740_001`](https://mysh.dev/tools/persona/5r/view?file=%5CdataR.cpk%5Cevent%5Ce700%5Ce740%5Ce740_001.PAK%5C..%2F..%2F..%2Fevent_data%2Fmessage%2Fe700%2Fe740_001.bmd) | Scoring-only coverage retained |
| `chariot-movie-0529` | Source table/route | Scoring-only coverage retained |
| `chariot-ichigaya-0703` | [Game menu `e740_031`](https://mysh.dev/tools/persona/5r/view?file=%5CdataR.cpk%5Cevent%5Ce700%5Ce740%5Ce740_031.PAK%5C..%2F..%2F..%2Fevent_data%2Fmessage%2Fe700%2Fe740_031.bmd) | Corrected; unknown columns retained |
| `chariot-study-0712` | Source table/route | Scoring-only coverage retained |
| `chariot-leblanc-0728` | Source table/route | Compared; source unknown cells retained |
| `chariot-leblanc-0803` | Source table/route | Compared; source unknown cells retained |
| `chariot-leblanc-0813` | Source table/route | Scoring-only coverage retained |
| `chariot-study-1016` | Source table/route | Scoring-only coverage retained |
| `chariot-ogikubo` | [Game menu `e800_071`](https://mysh.dev/tools/persona/5r/view?file=%5CdataR.cpk%5Cevent%5Ce800%5Ce800%5Ce800_071.PAK%5C..%2F..%2F..%2Fevent_data%2Fmessage%2Fe800%2Fe800_071.bmd) | Compared; source unknown cells retained |
| `chariot-nakano` | [Game menu `e830_071`](https://mysh.dev/tools/persona/5r/view?file=%5CdataR.cpk%5Cevent%5Ce800%5Ce830%5Ce830_071.PAK%5C..%2F..%2F..%2Fevent_data%2Fmessage%2Fe800%2Fe830_071.bmd) | Scoring-only coverage retained |
| `chariot-hawaii` | Source table/route | Compared; source unknown cells retained |
| `chariot-tsukishima` | [Game menu `e812_071`](https://mysh.dev/tools/persona/5r/view?file=%5CdataR.cpk%5Cevent%5Ce800%5Ce810%5Ce812_071.PAK%5C..%2F..%2F..%2Fevent_data%2Fmessage%2Fe800%2Fe812_071.bmd) | Legacy uncertainty retained |
| `chariot-suidobashi` | [Game menu `e807_071`](https://mysh.dev/tools/persona/5r/view?file=%5CdataR.cpk%5Cevent%5Ce800%5Ce800%5Ce807_071.PAK%5C..%2F..%2F..%2Fevent_data%2Fmessage%2Fe800%2Fe807_071.bmd) | Legacy uncertainty retained |
| `chariot-akihabara` | [Game menu `e814_071`](https://mysh.dev/tools/persona/5r/view?file=%5CdataR.cpk%5Cevent%5Ce800%5Ce810%5Ce814_071.PAK%5C..%2F..%2F..%2Fevent_data%2Fmessage%2Fe800%2Fe814_071.bmd) | Legacy uncertainty retained |
| `priestess-study-0712` | Source table/route | Scoring-only coverage retained |
| `priestess-movie-0728` | Source table/route | Scoring-only coverage retained |
| `priestess-ikebukuro-0730` | [Game menu `e740_021`](https://mysh.dev/tools/persona/5r/view?file=%5CdataR.cpk%5Cevent%5Ce700%5Ce740%5Ce740_021.PAK%5C..%2F..%2F..%2Fevent_data%2Fmessage%2Fe700%2Fe740_021.bmd) | Corrected; unknown columns retained |
| `priestess-jinbocho-0815` | [Game menu `e740_051`](https://mysh.dev/tools/persona/5r/view?file=%5CdataR.cpk%5Cevent%5Ce700%5Ce740%5Ce740_051.PAK%5C..%2F..%2F..%2Fevent_data%2Fmessage%2Fe700%2Fe740_051.bmd) | Corrected; unknown columns retained |
| `priestess-study-1014` | Source table/route | Scoring-only coverage retained |
| `priestess-suidobashi` | [Game menu `e807_021`](https://mysh.dev/tools/persona/5r/view?file=%5CdataR.cpk%5Cevent%5Ce800%5Ce800%5Ce807_021.PAK%5C..%2F..%2F..%2Fevent_data%2Fmessage%2Fe800%2Fe807_021.bmd) | Scoring-only coverage retained |
| `priestess-chinatown` | [Game menu `e824_021`](https://mysh.dev/tools/persona/5r/view?file=%5CdataR.cpk%5Cevent%5Ce800%5Ce820%5Ce824_021.PAK%5C..%2F..%2F..%2Fevent_data%2Fmessage%2Fe800%2Fe824_021.bmd) | Scoring-only coverage retained |
| `priestess-hawaii` | Source table/route | Compared; source unknown cells retained |
| `priestess-ogikubo` | [Game menu `e800_021`](https://mysh.dev/tools/persona/5r/view?file=%5CdataR.cpk%5Cevent%5Ce800%5Ce800%5Ce800_021.PAK%5C..%2F..%2F..%2Fevent_data%2Fmessage%2Fe800%2Fe800_021.bmd) | Legacy uncertainty retained |
| `priestess-harajuku` | [Game menu `e805_021`](https://mysh.dev/tools/persona/5r/view?file=%5CdataR.cpk%5Cevent%5Ce800%5Ce800%5Ce805_021.PAK%5C..%2F..%2F..%2Fevent_data%2Fmessage%2Fe800%2Fe805_021.bmd) | Legacy uncertainty retained |
| `priestess-tsukishima` | [Game menu `e812_021`](https://mysh.dev/tools/persona/5r/view?file=%5CdataR.cpk%5Cevent%5Ce800%5Ce810%5Ce812_021.PAK%5C..%2F..%2F..%2Fevent_data%2Fmessage%2Fe800%2Fe812_021.bmd) | Legacy uncertainty retained |
| `emperor-leblanc-0727` | Source table/route | Corrected; unknown columns retained |
| `emperor-leblanc-0801` | Source table/route | Scoring-only coverage retained |
| `emperor-leblanc-0804` | Source table/route | Scoring-only coverage retained |
| `emperor-leblanc-0808` | Source table/route | Corrected; unknown columns retained |
| `emperor-leblanc-0811` | Source table/route | Corrected; unknown columns retained |
| `emperor-movie-0805` | [Game menu `e815_221`](https://mysh.dev/tools/persona/5r/view?file=%5CdataR.cpk%5Cevent%5Ce800%5Ce810%5Ce815_221.PAK%5C..%2F..%2F..%2Fevent_data%2Fmessage%2Fe800%2Fe815_221.bmd) | Scoring-only coverage retained |
| `emperor-study-1015` | Source table/route | Scoring-only coverage retained |
| `emperor-ueno` | [Game menu `e821_041`](https://mysh.dev/tools/persona/5r/view?file=%5CdataR.cpk%5Cevent%5Ce800%5Ce820%5Ce821_041.PAK%5C..%2F..%2F..%2Fevent_data%2Fmessage%2Fe800%2Fe821_041.bmd) | Scoring-only coverage retained |
| `emperor-meiji` | [Game menu `e806_041`](https://mysh.dev/tools/persona/5r/view?file=%5CdataR.cpk%5Cevent%5Ce800%5Ce800%5Ce806_041.PAK%5C..%2F..%2F..%2Fevent_data%2Fmessage%2Fe800%2Fe806_041.bmd) | Scoring-only coverage retained |
| `emperor-ikebukuro` | [Game menu `e818_041`](https://mysh.dev/tools/persona/5r/view?file=%5CdataR.cpk%5Cevent%5Ce800%5Ce810%5Ce818_041.PAK%5C..%2F..%2F..%2Fevent_data%2Fmessage%2Fe800%2Fe818_041.bmd) | Scoring-only coverage retained |
| `emperor-shinagawa` | [Game menu `e829_041`](https://mysh.dev/tools/persona/5r/view?file=%5CdataR.cpk%5Cevent%5Ce800%5Ce820%5Ce829_041.PAK%5C..%2F..%2F..%2Fevent_data%2Fmessage%2Fe800%2Fe829_041.bmd) | Compared; source unknown cells retained |
| `emperor-hawaii` | Source table/route | Compared; source unknown cells retained |
| `emperor-ogikubo` | [Game menu `e800_041`](https://mysh.dev/tools/persona/5r/view?file=%5CdataR.cpk%5Cevent%5Ce800%5Ce800%5Ce800_041.PAK%5C..%2F..%2F..%2Fevent_data%2Fmessage%2Fe800%2Fe800_041.bmd) | Legacy uncertainty retained |
| `emperor-jinbocho` | [Game menu `e803_041`](https://mysh.dev/tools/persona/5r/view?file=%5CdataR.cpk%5Cevent%5Ce800%5Ce800%5Ce803_041.PAK%5C..%2F..%2F..%2Fevent_data%2Fmessage%2Fe800%2Fe803_041.bmd) | Legacy uncertainty retained |
| `hermit-leblanc-0925` | Source table/route | Scoring-only coverage retained |
| `hermit-movie-1002` | Source table/route | Scoring-only coverage retained |
| `hermit-nakano-1009` | [Game menu `e740_141`](https://mysh.dev/tools/persona/5r/view?file=%5CdataR.cpk%5Cevent%5Ce700%5Ce740%5Ce740_141.PAK%5C..%2F..%2F..%2Fevent_data%2Fmessage%2Fe700%2Fe740_141.bmd) | Scoring-only coverage retained |
| `hermit-leblanc-1010` | [Game menu `e825_103`](https://mysh.dev/tools/persona/5r/view?file=%5CdataR.cpk%5Cevent%5Ce800%5Ce820%5Ce825_103.PAK%5C..%2F..%2F..%2Fevent_data%2Fmessage%2Fe800%2Fe825_103.bmd) | Scoring-only coverage retained |
| `hermit-akihabara` | [Game menu `e814_091`](https://mysh.dev/tools/persona/5r/view?file=%5CdataR.cpk%5Cevent%5Ce800%5Ce810%5Ce814_091.PAK%5C..%2F..%2F..%2Fevent_data%2Fmessage%2Fe800%2Fe814_091.bmd) | Scoring-only coverage retained |
| `hermit-asakusa` | [Game menu `e817_091`](https://mysh.dev/tools/persona/5r/view?file=%5CdataR.cpk%5Cevent%5Ce800%5Ce810%5Ce817_091.PAK%5C..%2F..%2F..%2Fevent_data%2Fmessage%2Fe800%2Fe817_091.bmd) | Scoring-only coverage retained |
| `hermit-harajuku` | [Game menu `e805_091`](https://mysh.dev/tools/persona/5r/view?file=%5CdataR.cpk%5Cevent%5Ce800%5Ce800%5Ce805_091.PAK%5C..%2F..%2F..%2Fevent_data%2Fmessage%2Fe800%2Fe805_091.bmd) | Legacy uncertainty retained |
| `hermit-skytree` | [Game menu `e811_091`](https://mysh.dev/tools/persona/5r/view?file=%5CdataR.cpk%5Cevent%5Ce800%5Ce810%5Ce811_091.PAK%5C..%2F..%2F..%2Fevent_data%2Fmessage%2Fe800%2Fe811_091.bmd) | Legacy uncertainty retained |
| `empress-asakusa-1106` | [Game menu `e740_081`](https://mysh.dev/tools/persona/5r/view?file=%5CdataR.cpk%5Cevent%5Ce700%5Ce740%5Ce740_081.PAK%5C..%2F..%2F..%2Fevent_data%2Fmessage%2Fe700%2Fe740_081.bmd) | Corrected; unknown columns retained |
| `empress-movie-1113` | Source table/route | Compared; source unknown cells retained |
| `empress-tsukishima` | [Game menu `e812_031`](https://mysh.dev/tools/persona/5r/view?file=%5CdataR.cpk%5Cevent%5Ce800%5Ce810%5Ce812_031.PAK%5C..%2F..%2F..%2Fevent_data%2Fmessage%2Fe800%2Fe812_031.bmd) | Scoring-only coverage retained |
| `empress-ogikubo` | [Game menu `e800_031`](https://mysh.dev/tools/persona/5r/view?file=%5CdataR.cpk%5Cevent%5Ce800%5Ce800%5Ce800_031.PAK%5C..%2F..%2F..%2Fevent_data%2Fmessage%2Fe800%2Fe800_031.bmd) | Legacy uncertainty retained |
| `empress-harajuku` | [Game menu `e805_031`](https://mysh.dev/tools/persona/5r/view?file=%5CdataR.cpk%5Cevent%5Ce800%5Ce800%5Ce805_031.PAK%5C..%2F..%2F..%2Fevent_data%2Fmessage%2Fe800%2Fe805_031.bmd) | Legacy uncertainty retained |
| `empress-ginza` | [Game menu `e810_031`](https://mysh.dev/tools/persona/5r/view?file=%5CdataR.cpk%5Cevent%5Ce800%5Ce810%5Ce810_031.PAK%5C..%2F..%2F..%2Fevent_data%2Fmessage%2Fe800%2Fe810_031.bmd) | Legacy uncertainty retained |
| `empress-akihabara` | [Game menu `e814_031`](https://mysh.dev/tools/persona/5r/view?file=%5CdataR.cpk%5Cevent%5Ce800%5Ce810%5Ce814_031.PAK%5C..%2F..%2F..%2Fevent_data%2Fmessage%2Fe800%2Fe814_031.bmd) | Legacy uncertainty retained |
| `empress-meiji` | [Game menu `e806_031`](https://mysh.dev/tools/persona/5r/view?file=%5CdataR.cpk%5Cevent%5Ce800%5Ce800%5Ce806_031.PAK%5C..%2F..%2F..%2Fevent_data%2Fmessage%2Fe800%2Fe806_031.bmd) | Legacy uncertainty retained |
| `justice-shinagawa-0729` | [Game menu `e740_131`](https://mysh.dev/tools/persona/5r/view?file=%5CdataR.cpk%5Cevent%5Ce700%5Ce740%5Ce740_131.PAK%5C..%2F..%2F..%2Fevent_data%2Fmessage%2Fe700%2Fe740_131.bmd) | Corrected; unknown columns retained |
| `faith-inokashira-early` | [Game menu `e815_221`](https://mysh.dev/tools/persona/5r/view?file=%5CdataR.cpk%5Cevent%5Ce800%5Ce810%5Ce815_221.PAK%5C..%2F..%2F..%2Fevent_data%2Fmessage%2Fe800%2Fe815_221.bmd) | Compared; source unknown cells retained |
| `faith-shinagawa` | [Game menu `e829_221`](https://mysh.dev/tools/persona/5r/view?file=%5CdataR.cpk%5Cevent%5Ce800%5Ce820%5Ce829_221.PAK%5C..%2F..%2F..%2Fevent_data%2Fmessage%2Fe800%2Fe829_221.bmd) | Scoring-only coverage retained |
| `faith-inokashira-0129` | [Game menu `e824_221`](https://mysh.dev/tools/persona/5r/view?file=%5CdataR.cpk%5Cevent%5Ce800%5Ce820%5Ce824_221.PAK%5C..%2F..%2F..%2Fevent_data%2Fmessage%2Fe800%2Fe824_221.bmd) | Compared; source unknown cells retained |
| `faith-skytree-0130` | [Game menu `e811_221`](https://mysh.dev/tools/persona/5r/view?file=%5CdataR.cpk%5Cevent%5Ce800%5Ce810%5Ce811_221.PAK%5C..%2F..%2F..%2Fevent_data%2Fmessage%2Fe800%2Fe811_221.bmd) | Compared; source unknown cells retained |
| `faith-meiji` | [Game menu `e806_221`](https://mysh.dev/tools/persona/5r/view?file=%5CdataR.cpk%5Cevent%5Ce800%5Ce800%5Ce806_221.PAK%5C..%2F..%2F..%2Fevent_data%2Fmessage%2Fe800%2Fe806_221.bmd) | Legacy uncertainty retained |
| `faith-seaside-park` | [Game menu `e826_221`](https://mysh.dev/tools/persona/5r/view?file=%5CdataR.cpk%5Cevent%5Ce800%5Ce820%5Ce826_221.PAK%5C..%2F..%2F..%2Fevent_data%2Fmessage%2Fe800%2Fe826_221.bmd) | Legacy uncertainty retained |
| `temperance-ichigaya-0703` | [Game menu `e740_031`](https://mysh.dev/tools/persona/5r/view?file=%5CdataR.cpk%5Cevent%5Ce700%5Ce740%5Ce740_031.PAK%5C..%2F..%2F..%2Fevent_data%2Fmessage%2Fe700%2Fe740_031.bmd) | Compared; source unknown cells retained |
| `temperance-hawaii` | Source table/route | Compared; source unknown cells retained |
| `temperance-festival-1026` | [Game menu `e807_021`](https://mysh.dev/tools/persona/5r/view?file=%5CdataR.cpk%5Cevent%5Ce800%5Ce800%5Ce807_021.PAK%5C..%2F..%2F..%2Fevent_data%2Fmessage%2Fe800%2Fe807_021.bmd) | Compared; source unknown cells retained |
| `temperance-ueno` | [Game menu `e821_143`](https://mysh.dev/tools/persona/5r/view?file=%5CdataR.cpk%5Cevent%5Ce800%5Ce820%5Ce821_143.PAK%5C..%2F..%2F..%2Fevent_data%2Fmessage%2Fe800%2Fe821_143.bmd) | Compared; source unknown cells retained |
| `temperance-odaiba` | [Game menu `e826_143`](https://mysh.dev/tools/persona/5r/view?file=%5CdataR.cpk%5Cevent%5Ce800%5Ce820%5Ce826_143.PAK%5C..%2F..%2F..%2Fevent_data%2Fmessage%2Fe800%2Fe826_143.bmd) | Scoring-only coverage retained |
| `devil-shinagawa-0729` | [Game menu `e740_131`](https://mysh.dev/tools/persona/5r/view?file=%5CdataR.cpk%5Cevent%5Ce700%5Ce740%5Ce740_131.PAK%5C..%2F..%2F..%2Fevent_data%2Fmessage%2Fe700%2Fe740_131.bmd) | Corrected; unknown columns retained |
| `devil-asakusa-1106` | [Game menu `e740_081`](https://mysh.dev/tools/persona/5r/view?file=%5CdataR.cpk%5Cevent%5Ce700%5Ce740%5Ce740_081.PAK%5C..%2F..%2F..%2Fevent_data%2Fmessage%2Fe700%2Fe740_081.bmd) | Corrected; unknown columns retained |
| `devil-seaside-park` | [Game menu `e825_153`](https://mysh.dev/tools/persona/5r/view?file=%5CdataR.cpk%5Cevent%5Ce800%5Ce820%5Ce825_153.PAK%5C..%2F..%2F..%2Fevent_data%2Fmessage%2Fe800%2Fe825_153.bmd) | Compared; source unknown cells retained |
| `devil-ginza` | [Game menu `e810_153`](https://mysh.dev/tools/persona/5r/view?file=%5CdataR.cpk%5Cevent%5Ce800%5Ce810%5Ce810_153.PAK%5C..%2F..%2F..%2Fevent_data%2Fmessage%2Fe800%2Fe810_153.bmd) | Compared; source unknown cells retained |
| `death-inokashira` | [Game menu `e815_133`](https://mysh.dev/tools/persona/5r/view?file=%5CdataR.cpk%5Cevent%5Ce800%5Ce810%5Ce815_133.PAK%5C..%2F..%2F..%2Fevent_data%2Fmessage%2Fe800%2Fe815_133.bmd) | Corrected; unknown columns retained |
| `death-meiji-0806` | [Game menu `e740_011`](https://mysh.dev/tools/persona/5r/view?file=%5CdataR.cpk%5Cevent%5Ce700%5Ce740%5Ce740_011.PAK%5C..%2F..%2F..%2Fevent_data%2Fmessage%2Fe700%2Fe740_011.bmd) | Scoring-only coverage retained |
| `death-tsukishima` | [Game menu `e812_133`](https://mysh.dev/tools/persona/5r/view?file=%5CdataR.cpk%5Cevent%5Ce800%5Ce810%5Ce812_133.PAK%5C..%2F..%2F..%2Fevent_data%2Fmessage%2Fe800%2Fe812_133.bmd) | Legacy uncertainty retained |
| `hanged-inokashira` | [Game menu `e815_123`](https://mysh.dev/tools/persona/5r/view?file=%5CdataR.cpk%5Cevent%5Ce800%5Ce810%5Ce815_123.PAK%5C..%2F..%2F..%2Fevent_data%2Fmessage%2Fe800%2Fe815_123.bmd) | Compared; source unknown cells retained |
| `hanged-ikebukuro` | [Game menu `e818_123`](https://mysh.dev/tools/persona/5r/view?file=%5CdataR.cpk%5Cevent%5Ce800%5Ce810%5Ce818_123.PAK%5C..%2F..%2F..%2Fevent_data%2Fmessage%2Fe800%2Fe818_123.bmd) | Compared; source unknown cells retained |
| `hanged-nakano-1009` | [Game menu `e740_141`](https://mysh.dev/tools/persona/5r/view?file=%5CdataR.cpk%5Cevent%5Ce700%5Ce740%5Ce740_141.PAK%5C..%2F..%2F..%2Fevent_data%2Fmessage%2Fe700%2Fe740_141.bmd) | Scoring-only coverage retained |
| `fortune-akihabara-0922` | [Game menu `e740_061`](https://mysh.dev/tools/persona/5r/view?file=%5CdataR.cpk%5Cevent%5Ce700%5Ce740%5Ce740_061.PAK%5C..%2F..%2F..%2Fevent_data%2Fmessage%2Fe700%2Fe740_061.bmd) | Corrected; unknown columns retained |
| `fortune-jinbocho` | [Game menu `e803_103`](https://mysh.dev/tools/persona/5r/view?file=%5CdataR.cpk%5Cevent%5Ce800%5Ce800%5Ce803_103.PAK%5C..%2F..%2F..%2Fevent_data%2Fmessage%2Fe800%2Fe803_103.bmd) | Compared; source unknown cells retained |
| `fortune-skytree` | [Game menu `e811_103`](https://mysh.dev/tools/persona/5r/view?file=%5CdataR.cpk%5Cevent%5Ce800%5Ce810%5Ce811_103.PAK%5C..%2F..%2F..%2Fevent_data%2Fmessage%2Fe800%2Fe811_103.bmd) | Compared; source unknown cells retained |
| `moon-harajuku-0529` | [Game menu `e740_001`](https://mysh.dev/tools/persona/5r/view?file=%5CdataR.cpk%5Cevent%5Ce700%5Ce740%5Ce740_001.PAK%5C..%2F..%2F..%2Fevent_data%2Fmessage%2Fe700%2Fe740_001.bmd) | Compared; source unknown cells retained |
| `moon-ikebukuro-0730` | [Game menu `e740_021`](https://mysh.dev/tools/persona/5r/view?file=%5CdataR.cpk%5Cevent%5Ce700%5Ce740%5Ce740_021.PAK%5C..%2F..%2F..%2Fevent_data%2Fmessage%2Fe700%2Fe740_021.bmd) | Compared; source unknown cells retained |
| `moon-hawaii` | Source table/route | Compared; source unknown cells retained |
| `moon-suidobashi-1103` | [Game menu `e740_071`](https://mysh.dev/tools/persona/5r/view?file=%5CdataR.cpk%5Cevent%5Ce700%5Ce740%5Ce740_071.PAK%5C..%2F..%2F..%2Fevent_data%2Fmessage%2Fe700%2Fe740_071.bmd) | Corrected; unknown columns retained |
| `star-jinbocho-0815` | [Game menu `e740_051`](https://mysh.dev/tools/persona/5r/view?file=%5CdataR.cpk%5Cevent%5Ce700%5Ce740%5Ce740_051.PAK%5C..%2F..%2F..%2Fevent_data%2Fmessage%2Fe700%2Fe740_051.bmd) | Corrected; unknown columns retained |
| `star-akihabara-0922` | [Game menu `e740_061`](https://mysh.dev/tools/persona/5r/view?file=%5CdataR.cpk%5Cevent%5Ce700%5Ce740%5Ce740_061.PAK%5C..%2F..%2F..%2Fevent_data%2Fmessage%2Fe700%2Fe740_061.bmd) | Corrected; unknown columns retained |
| `star-inokashira` | [Game menu `e815_173`](https://mysh.dev/tools/persona/5r/view?file=%5CdataR.cpk%5Cevent%5Ce800%5Ce810%5Ce815_173.PAK%5C..%2F..%2F..%2Fevent_data%2Fmessage%2Fe800%2Fe815_173.bmd) | Compared; source unknown cells retained |
| `star-jinbocho` | [Game menu `e803_173`](https://mysh.dev/tools/persona/5r/view?file=%5CdataR.cpk%5Cevent%5Ce800%5Ce800%5Ce803_173.PAK%5C..%2F..%2F..%2Fevent_data%2Fmessage%2Fe800%2Fe803_173.bmd) | Corrected; unknown columns retained |
| `star-wilton` | [Game menu `e827_173`](https://mysh.dev/tools/persona/5r/view?file=%5CdataR.cpk%5Cevent%5Ce800%5Ce820%5Ce827_173.PAK%5C..%2F..%2F..%2Fevent_data%2Fmessage%2Fe800%2Fe827_173.bmd) | Compared; source unknown cells retained |
| `star-odaiba` | [Game menu `e826_173`](https://mysh.dev/tools/persona/5r/view?file=%5CdataR.cpk%5Cevent%5Ce800%5Ce820%5Ce826_173.PAK%5C..%2F..%2F..%2Fevent_data%2Fmessage%2Fe800%2Fe826_173.bmd) | Compared; source unknown cells retained |
| `star-hawaii` | Source table/route | Unresolved legacy record; no choices documented |
| `tower-suidobashi-1103` | [Game menu `e740_071`](https://mysh.dev/tools/persona/5r/view?file=%5CdataR.cpk%5Cevent%5Ce700%5Ce740%5Ce740_071.PAK%5C..%2F..%2F..%2Fevent_data%2Fmessage%2Fe700%2Fe740_071.bmd) | Corrected; unknown columns retained |
| `tower-asakusa` | [Game menu `e817_163`](https://mysh.dev/tools/persona/5r/view?file=%5CdataR.cpk%5Cevent%5Ce800%5Ce810%5Ce817_163.PAK%5C..%2F..%2F..%2Fevent_data%2Fmessage%2Fe800%2Fe817_163.bmd) | Scoring-only coverage retained |
| `tower-maihama` | [Game menu `e822_163`](https://mysh.dev/tools/persona/5r/view?file=%5CdataR.cpk%5Cevent%5Ce800%5Ce820%5Ce822_163.PAK%5C..%2F..%2F..%2Fevent_data%2Fmessage%2Fe800%2Fe822_163.bmd) | Scoring-only coverage retained |

## Verification

Data changes retain all 106 unique outing IDs, all 65 partial flags, all 21 unverified flags, valid Confidant names, nonnegative point columns, and every existing gift/date. Same-scene host and guest entries were checked for the corrected group scenes. Root-level type/build and browser checks cover the new guest alternate field and rendering.
