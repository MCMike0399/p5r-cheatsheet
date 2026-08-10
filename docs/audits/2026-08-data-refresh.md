# Data Refresh — August 2026

Triggered by in-game reports that some answers didn't match. Every data domain was
re-verified against primary community sources. The headline finding is that the
biggest source of mismatch was **not** bad data — it was missing *context* the
dataset had silently discarded.

## 1. Confidant dialogue — root cause found

The Megami Tensei Wiki publishes **two point columns** for every dialogue choice:

| Column | Meaning |
|---|---|
| `Points (W)` | points **with** a matching-arcana Persona equipped |
| `Points (W/O)` | points **without** one |

Our dataset stored a single number. Measured across 2,381 matched choices:

- agreement with the **W** column: **99.1%**
- agreement with the **W/O** column: 64.3%

So the sheet has always shown the *with-matching-Persona* values, with nothing
saying so. Consequences:

- **The optimal answer differs between the two columns in 39 of 905 prompts (4.3%).**
  Roughly 1 prompt in 23, following the sheet without a matching Persona equipped
  picks a sub-optimal answer. This is the most likely explanation for the reported
  mismatches.

**Fix:** every choice now carries both columns. `values[]` keeps the W points; a new
index-aligned `wo[]` array carries the W/O points (`null` where the wiki has no
entry). The UI has a persisted toggle and stars the best answer *for the selected
mode*, plus a "Varies" badge on prompts where the two disagree.

### Point corrections applied (26)

Values that matched neither column were corrected to the wiki's W value.

| Confidant | Rank | Choice | Was | Now |
|---|---|---|---|---|
| Ann Takamaki | 3 | Can we stop yet? | +3 | +0 |
| Ann Takamaki | MAX (Romance) | Of course. | +0 | +3 |
| Chihaya Mifune | 1 | Such a hassle. | +1 | +0 |
| Chihaya Mifune | 1 | You're pretty extreme... | +1 | +2 |
| Goro Akechi | 7 | Yeah, it's convoluted. | +2 | +0 |
| Goro Akechi | 7 | It's thanks to you. | +2 | +0 |
| Goro Akechi | 8 | I don't know. | +0 | +2 |
| Goro Akechi | 8 | Same here. | +0 | +1 |
| Haru Okumura | 3 | Smart response. | +2 | +3 |
| Haru Okumura | 4 | That's pricey. | +3 | +2 |
| Haru Okumura | 4 | Let me cover the bill. | +3 | +2 |
| Haru Okumura | 4 | Let's ask him. | +3 | +2 |
| Haru Okumura | 4 | I'm not really sure. | +3 | +2 |
| Haru Okumura | 4 | Let's get coffee again sometime. | +3 | +2 |
| Haru Okumura | MAX (Romance) | That's good to hear. | +3 | +2 |
| Kasumi Yoshizawa | 6 | So what if it is? | +3 | +0 |
| Kasumi Yoshizawa | MAX (Romance) | And that is...? | +3 | +0 |
| Makoto Niijima | 9 | That was the right move. | +3 | +2 |
| Makoto Niijima | MAX (Romance) | Are you stressing over exams? | +2 | +3 |
| Shinya Oda | MAX | You made things right. | +3 | +2 |
| Sojiro Sakura | 9 | You two were already family. | +2 | +3 |
| Sojiro Sakura | MAX | Good for you. | +3 | +2 |
| Tae Takemi | 9 | It was for my exams. | +0 | +2 |
| Takuto Maruki | 6 | Calm down. | +2 | +0 |
| Toranosuke Yoshida | 2 | Somewhat. | +0 | +2 |
| Yusuke Kitagawa | 1 | Thanks. | +2 | +0 |

Verified mechanically: choice text is byte-identical before and after; only the
numeric point value changed in those 26 places.

### Name corrections

- `Chihaya Mifuine` → **Chihaya Mifune**
- `Makoto Nijima` → **Makoto Niijima**

Data files renamed to match; `hangouts.ts` is keyed by display name, so those keys
were updated in lockstep (missing this would have silently dropped every hangout).

### Known remaining gap

111 stored choices (4%) have no wiki counterpart and therefore no W/O value — mostly
romance/platonic branch lines the wiki formats differently. They still render, just
without the alternate column.

The wiki also lists hangout events for **Maruki, Mishima and Yoshida** that
`hangouts.ts` does not carry. Out of scope for this pass.

## 2. Shadow negotiations — data was already exact

A full programmatic diff of all 277 tables against the canonical community source
found **zero** discrepancies: no wrong markers, no wording drift, no missing or
extra questions.

The real problem: the source flags cells it has never verified for Royal (carried
over from vanilla Persona 5), and our copy dropped that flag.

- **304 of 3,324 outcome cells (9.1%) are unconfirmed**
- **160 of 277 questions contain at least one unconfirmed marker**

**Fix:** the flag is now preserved per answer (`unconfirmed: ["timid", ...]`) and
rendered as a dashed, dimmed chip with a `?` and an explanatory legend. Treat those
as best guesses rather than facts.

Also imported: **shadow attribution** — which shadows ask each question (119 distinct
shadows, all 277 tables covered). Surfaced as "Asked by" chips, a shadow dropdown
filter, and searchable text.

## 3. Misc

**Crosswords** — were incomplete. P5R has **38** puzzles; we had 34.

- added #35 `A type of wish: New Year's (?)` → Resolution
- added #36 `Ancient god of theater` → Dionysus
- added #37 `Ancient god of fate` → Lachesis
- added #38 `Ancient legendary dragon` → Orochi
- `Semester` → **Semesters** (#1)
- clue #24 `Establishing order of worth` → `order or worth`

Puzzle numbers are now shown, since answers always come in this fixed order
regardless of the date solved.

**Darts** — all 8 entries verified correct and complete. Akechi genuinely has no
encouragement line (he only plays 701); noted in the UI.

**Justine & Caroline outings** — 3 wrong dates corrected against the wiki:

| Outing | Was | Now |
|---|---|---|
| Sky Tower (Asakusa) | July 26 | **July 28** |
| Akihabara Maid Cafe | September 19 | **September 3** |
| Leblanc | November 15 | **November 25** |

Date ranges added where the event has a window (Miura Beach, Ueno Museum, Underground
Mall), and the 1/13 entry labelled as the Lavenza bonus. The TheGamer guide claiming
the Gym rewards "Sharp Student" is wrong — the wiki confirms Apt Pupil + Counter, as
we already had.

## Sources

- [joyce-chen / persona5-negotiation `royal.md`](https://github.com/joyce-chen/persona5-negotiation/blob/master/royal.md) — canonical negotiation tables (last updated 2023-03; our copy is in sync)
- [Megami Tensei Wiki — `Confidant/<name>` pages](https://megamitensei.fandom.com/wiki/Confidant) — dialogue with W and W/O point columns, fetched via the MediaWiki API
- [Megami Tensei Wiki — Confidant/Caroline & Justine](https://megamitensei.fandom.com/wiki/Confidant/Caroline_%26_Justine) — outing dates and rewards
- [RPG Site](https://www.rpgsite.net/feature/9655-persona-5-royal-crossword-solutions) and [gamepressure](https://www.gamepressure.com/newsroom/persona-5-royal-pc-all-crossword-answers/z94ba2) — crossword answers (independently cross-checked)
- [Inverse — darts guide](https://www.inverse.com/gaming/persona-5-royal-darts-guide-answers-to-rank-up-baton-pass) — darts encouragement lines
