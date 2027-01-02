# Jazz Club

The drink, Sunday skill, and Futaba lines in `jazzClub.json` were moved unchanged out of `guide/src/facts/jazzClub.ts`. That module's notes, which JSON cannot store:

- The club unlocks at Justice (Akechi) Rank 4 and is night only. The bonus is permanent and carries into New Game+.
- On Sundays the drink teaches a skill instead of raising stats. Which skill depends only on the date, so `skills` is the whole calendar. Missing Sundays are story-blocked dates.
- Futaba does not learn those skills. She gets the Support boosts in `futaba`.
- Saturday varies by date through the weekday drinks, and story events can interrupt the rotation. The singer's doubling mechanic is not in this file.

Checked against the 2026-10 misc validation (`docs/audits/2026-10-outings-misc-validation.md`).
