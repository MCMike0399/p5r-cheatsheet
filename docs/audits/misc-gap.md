# Misc Datasets Audit — Crosswords / Darts / Twin Outings

This audit compares the three "misc" static datasets in `src/data/` against canonical P5R reference sources. It identifies gaps, naming inconsistencies, and date/requirement discrepancies. It does **not** modify source code.

---

## 1. Crosswords (`src/data/crosswords.ts`)

### Summary
- Current file contains **34** clue/answer pairs.
- Canonical P5R contains **38** crossword puzzles (Megami Tensei Wiki, Polygon, RPGSite, etc.).
- The file is therefore missing **4 entries** and has **1 incorrect answer spelling**.

### Gap Table

| # | Current clue (source) | Current answer (source) | Canonical answer | Gap type |
|---|-----------------------|-------------------------|------------------|----------|
| 1 | "How school years are divided" | `Semester` | `Semesters` | Error (singular vs. plural) |
| 35 | *(missing)* | *(missing)* | `Resolution` | Missing entry |
| 36 | *(missing)* | *(missing)* | `Dionysus` | Missing entry |
| 37 | *(missing)* | *(missing)* | `Lachesis` | Missing entry |
| 38 | *(missing)* | *(missing)* | `Orochi` | Missing entry |

### Canonical clues for missing entries
- 35 — "A type of wish: New Year's" → **Resolution**
- 36 — "Ancient god of theater" → **Dionysus**
- 37 — "Ancient goddess of fate" → **Lachesis**
- 38 — "Ancient legendary dragon" → **Orochi**

---

## 2. Darts Round-4 Encouragement (`src/data/darts.ts`)

### Summary
- Current file contains **8** character/encouragement pairs.
- All 8 listed answers match canonical Round-4 encouragement dialogue.
- The dataset uses the alias **"Kasumi"**; canonical P5R character name is **Sumire Yoshizawa** (Violet).
- **Goro Akechi** is omitted. He is a playable darts partner but has **no Round-4 encouragement phrase** because he always selects the 701 difficulty and cannot finish on his final turn.

### Gap Table

| Character (source) | Encouragement (source) | Canonical character name | Canonical answer | Gap type |
|--------------------|------------------------|--------------------------|------------------|----------|
| Ryuji | "You gotta psych yourself up!" | Ryuji Sakamoto | "You gotta psych yourself up!" | OK |
| Ann | "Just play like normal." | Ann Takamaki | "Just play like normal." | OK |
| Yusuke | "Pretend like you're painting." | Yusuke Kitagawa | "Pretend like you're painting." | OK |
| Makoto | "Take a deep breath." | Makoto Niijima | "Take a deep breath." | OK |
| Futaba | "This is real." | Futaba Sakura | "This is real." | OK |
| Haru | "Have fun with it." | Haru Okumura | "Have fun with it." | OK |
| Morgana | "I'm counting on you." | Morgana | "I'm counting on you." | OK |
| Kasumi | "Trust your instincts." | Sumire Yoshizawa | "Trust your instincts." | Naming inconsistency |
| *(missing)* | *(no phrase)* | Goro Akechi | N/A (no encouragement line) | Missing partner note |

### Recommendation
Add an entry for **Goro Akechi** with a null/empty `encouragement` and a note explaining he has no Round-4 phrase, **or** update the dataset description to clarify it only covers partners who can receive a Round-4 encouragement. Consider renaming `Kasumi` to `Sumire` for consistency with canonical sources.

---

## 3. Twin Outings (`src/data/twinOutings.ts`)

### Summary
- Current file contains **13** outings, matching the canonical P5R count.
- Rewards are correct across all entries.
- One confirmed date error and several date-window / requirement details that should be tightened.
- Two dates are **INDETERMINATE** because authoritative sources disagree.

### Gap Table

| # | Location (source) | Date (source) | Requirements (source) | Issues vs. canonical |
|---|-------------------|---------------|-----------------------|----------------------|
| 1 | Big Bang Burger | June 6 | None | OK |
| 2 | Shibuya Movie Theater | June 7 | "Must visit theater first" | OK (canonical: must have seen a movie there) |
| 3 | Shibuya Gym | June 15 | "Chariot Rank 5" | OK (canonical: Chariot/Ryuji Rank 5) |
| 4 | Kanda Chapel | June 25 | None | OK |
| 5 | Shinagawa Aquarium | July 26 | "Read 'Everyday Aquarium' or Justice session" | OK; canonical adds the Justice session is on 7/29 |
| 6 | Skytree (Asakusa) | July 26 | "Star Rank 6, Lovers Rank 7, or read Shita-machi Reborn" | **INDETERMINATE date**: Fandom lists 7/28; other guides list 7/26. Requirement text is OK. |
| 7 | Miura Beach | September 2 | None | Date window is **Sep 2 – Sep 29**; event is **daytime/after-school only** and unavailable on rainy days. Source omits these restrictions. |
| 8 | Akihabara Maid Cafe | September 19 | "Visit cafe beforehand" | **INDETERMINATE date**: Fandom / VGKami list 9/3; RPGSite / Samurai Gamers list 9/19. Requirement text is OK. |
| 9 | Destinyland | October 1 | "Story progression or Theme Park Escort book" | OK; canonical adds that Destinyland **cannot be visited on rainy days**. |
| 10 | Ueno Art Museum | October 1 | "Emperor Rank 3" | OK (canonical date window: Oct 1 – Nov 3) |
| 11 | Leblanc | **November 15** | None | **Error**: canonical date is **November 25**. |
| 12 | Shibuya Underground Mall | December 1 | None | Canonical date window is **Dec 1 – Dec 19** (some guides say Dec 1 – Dec 9). Source omits the deadline. |
| 13 | Leblanc Attic Room | January 13 | None | OK; canonical requires the earlier Leblanc outing to be cleared first. |

### INDETERMINATE items (source conflict)
- **Skytree (Asakusa) availableDate**: 7/26 vs. 7/28 across guides.
- **Akihabara Maid Cafe availableDate**: 9/3 vs. 9/19 across guides.

These should be verified against in-game data before a fix is committed.

---

## 4. Suggested New Cheatsheet Content

The following P5R categories are **not represented** in the current data layer and are good candidates for future data packets. These are suggestions, not gaps in the existing files audited above.

- **Classroom quiz / exam answers** — the largest missing "cheatsheet" category; covers every class question and all midterm/final exams.
- **TV Quiz Show answers** — nightly TV questions with fixed answers on specific dates.
- **Batting Cages** — timing/stance tips and reward thresholds.
- **Confidant gift preferences** — optimal gifts per confidant.
- **Mementos Requests** — all request missions, targets, and unlock conditions.
- **Will Seeds** — locations and rewards per palace.
- **Billiards** — technique answers and trick-shot rewards.

---

## 5. Sources

1. Megami Tensei Wiki — Crossword Puzzles: https://megamitensei.fandom.com/wiki/Crossword_Puzzles
2. Megami Tensei Wiki — Darts: https://megamitensei.fandom.com/wiki/Darts
3. Megami Tensei Wiki — Confidant/Caroline & Justine: https://megamitensei.fandom.com/wiki/Confidant/Caroline_%26_Justine
4. Polygon — Persona 5 Royal crossword puzzle answers: https://www.polygon.com/persona-5-royal-guide-walkthrough/2020/3/31/21198971/crossword-puzzle-trivia-answers-leblanc/
5. Polygon — Persona 5 Royal darts answers: https://www.polygon.com/persona-5-royal-guide-walkthrough/23414536/darts-answers-replies-akechi-tips-baton-pass-rank/
6. RPGSite — P5R crossword answers and TV quiz show answers: https://rpgoverload.com/persona-5-royal-all-crossword-answers-and-all-tv-quiz-show-answers/
7. TheGamer — Justine and Caroline's special outings: https://www.thegamer.com/persona-5-royal-justine-caroline-hangout-tour-skill-cards-guide/
8. VGKami — Justine and Caroline hangout guide: https://vgkami.com/persona-5-royal-justine-and-caroline-hangout-guide/
9. Samurai Gamers — Strength Confidant / twin outings: https://samurai-gamers.com/persona-5/strength-confidant-justine-caroline/
10. RPGSite — Strength Confidant fusion solutions / special prison events: https://www.rpgsite.net/feature/5486-persona-5-royal-strength-confidant-fusion-solutions-guide
