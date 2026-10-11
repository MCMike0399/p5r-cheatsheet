# Outings & invitations — sources

`outings.json` covers everything you can do with a Confidant that is *not* a rank-up
conversation: hangout-spot outings you start, the SNS invitations they send you,
study sessions, movie nights, Leblanc visits and the fixed trips. It is assembled
from the sources below, and every record lists which ones back it in its
`sources` array.

| Key | Source |
|-----|--------|
| `wiki` | Megami Tensei Wiki — `Confidant/<name>`, the "Other" section under *Persona 5 Royal* (fetched via the MediaWiki API) |
| `wiki-invites` | Megami Tensei Wiki — [Confidant Invitations](https://megamitensei.fandom.com/wiki/Confidant_Invitations), Royal tab |
| `aqiu-events` | megaten-database — [`docs/p5r/social-events.md`](https://github.com/aqiu384/megaten-database/blob/main/docs/p5r/social-events.md), the "Other Events" block per arcana |
| `aqiu-ace` | megaten-database — [`docs/p5r/ace-walkthrough.md`](https://aqiu384.github.io/megaten-database/p5r/ace-walkthrough.html), the all-Confidant-events route |
| `game-dialogue` | [Mysh's extracted Royal dialogue](https://mysh.dev/tools/persona/5r), used for exact menu wording and Royal versus vanilla scene identity; inferred response labels do not independently establish point values |
| `legacy` | the previous `src/data/hangouts.ts`, with no corroborating source found |

## Precedence

**Choice wording** comes from extracted Royal menus where checked, then `wiki`,
`aqiu-ace`, and `aqiu-events`.
`aqiu-events` uses an older English translation — Hifumi's 9/22 Akihabara answers are
rendered completely differently there than in the wiki and the walkthrough, which
agree with each other — so it is used for *structure* (dates, requirements, gifts,
cross-arcana point gains) rather than for text.

**Point values** come from `wiki` where a table exists, since it is the only source
that publishes both the "with matching Persona" (`w`) and "without" (`wo`) columns.
Where only the megaten-database sources cover an event, `w` carries their value and
`wo` is `null`.

## What the flags mean

- `partial: true` — the sources record only the answers that score. Everything else
  in that prompt is worth 0, but its text is not documented.
- `unverified: true` — carried over from the old dataset and not found in any of the
  three researched sources. Shown with a dashed **Unverified** chip. These are
  plausible (their wording matches the same English release as the verified entries)
  but nothing independent confirms them.

## Cross-Confidant points

`choices[].also` records the points an answer awards to the *other* people in the
scene with their matching-arcana Persona equipped. The optional `alsoWo` map
records their points without one, only where verified. Each participant's arcana
bonus is independent. With the toggle off, unknown guest values show `?` rather
than the boosted number. Nine Royal invitations put two or three Confidants in one afternoon, and
picking the right line there advances both bonds at once — that is the single
highest-value thing in this dataset and the reason it is modelled explicitly.

See [the October validation](../../docs/audits/2026-10-outings-misc-validation.md)
for corrections, source disagreements, and remaining unknown values.

## Jazz Club

`jazzClub.ts` is from megaten-database
[`docs/p5r/overworld.md`](https://github.com/aqiu384/megaten-database/blob/main/docs/p5r/overworld.md)
(Kichijoji → Jazz Club). The source lists Tuesday twice in the day-of-week table;
the second entry is Thursday, corrected here.
