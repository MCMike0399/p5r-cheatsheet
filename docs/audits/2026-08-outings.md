# Outings & Invitations — August 2026

The dataset had confidant *rank* dialogue but almost nothing about the rest of the
calendar: the SNS invitations, the hangout-spot outings, the study/movie nights, the
Leblanc visits, and — the actual gap that prompted this pass — the scenes where two or
three Confidants show up at once and one answer advances several bonds.

What existed was `src/data/hangouts.ts`: ~70 one-line entries, best-answer-only, no
dates, no requirements, no gifts, no prompt text, no provenance, folded into the rank
list as fake ranks named `Hangout: X`. It is now replaced by
[`src/data/outings.json`](../../src/data/outings.json).

## What is in there now

**106 events**, across 16 Confidants.

| Kind | Count | What it is |
|---|---|---|
| `outing` | 53 | You invite them to a hangout spot |
| `invitation` | 20 | They text you; fixed date, often a group |
| `leblanc` | 10 | They turn up at Leblanc |
| `study` | 9 | Study session (+social stat) |
| `trip` | 8 | Hawaii, the school-festival party |
| `movie` | 6 | Movie night (+social stat) |

- **55** are pinned to a calendar date, with the date the invitation text arrives.
- **41** carry the full in-game answer list with both point columns (`w` / `wo`);
  the other 65 carry only the answers that score.
- **22** are group scenes, and **14 answers** award points to a second or third
  Confidant — recorded per answer in `also`, and rendered as a chip on the choice.
- **23** hand over a decoration or accessory.

The Kichijoji **Jazz Club** is modelled separately in `src/data/jazzClub.ts`: there is
no dialogue there, only the day-of-week drink effects and the Sunday skill calendar,
which depends on the date rather than on who you bring.

## Sources and how they were combined

Full provenance in [`src/data/outings.sources.md`](../../src/data/outings.sources.md).
Four sources, cross-checked against each other:

1. **Megami Tensei Wiki, `Confidant/<name>` → "Other"** — the only source that
   publishes complete answer lists with both point columns. 48 blocks, parsed from
   raw wikitext via the MediaWiki API (the same route the rank data used).
2. **Megami Tensei Wiki, "Confidant Invitations"** — the whole Royal invitation
   calendar: date, time, who shows up, where, the date the text arrives, and the
   conditions that suppress it.
3. **megaten-database `social-events.md`** — Royal-specific event roster with the
   scoring answer, gifts, availability windows and cross-arcana gains.
4. **megaten-database ACE walkthrough** — an all-Confidant-events route; used to
   confirm answers and unlock requirements against a second reading of the same data.

### Conflicts found

**The two megaten-database documents disagree on wording with each other.** For
Hifumi's 9/22 Akihabara scene, `social-events.md` gives *"How about stripping?"*,
*"That's fine."*, *"I can understand both."*; the walkthrough and the wiki both give
*"Why not just strip?"*, *"That's good, right?"*, *"She knows everything."* Since two
independent sources agree, `social-events.md` is treated as an older translation and
is used for structure, not text. The same split shows up in four study sessions
(Ryuji 7/12 and 10/16, Makoto 7/12, Ann 7/11), where the two sources name a different
option number; those records carry a `note` naming the alternative.

**Yusuke at Ueno**: `social-events.md` picks Choice 2 *"Glad you're enjoying this."*
(+2), the walkthrough picks Choice 1 *"This noise is relaxing?"* (+3), and the old
dataset agreed with the walkthrough. Both are real options, so both are listed with
their own point values and the +3 one is starred.

**Ohya at Odaiba and Ginza**: `social-events.md` gives *"That's right."* and *"Get
pumped!"*; the wiki's tables give *"Yeah, totally!"* and *"Let's keep our spirits
up."* at the same option numbers. Wiki text kept.

### Still unverified — 21 entries

These came from the old `hangouts.ts` and no researched source mentions them. They
are kept, flagged `unverified: true`, and rendered with a dashed **Unverified** chip:

| Confidant | Locations |
|---|---|
| Haru Okumura | Ogikubo, Harajuku, Ginza, Akihabara, Meiji Shrine |
| Makoto Niijima | Ogikubo, Harajuku, Tsukishima |
| Ryuji Sakamoto | Tsukishima, Suidobashi, Akihabara |
| Ann Takamaki | Ueno, Hawaii |
| Futaba Sakura | Harajuku, Sky Tree |
| Kasumi Yoshizawa | Meiji Shrine, Seaside Park |
| Yusuke Kitagawa | Ogikubo, Jinbocho |
| Tae Takemi | Tsukishima |
| Hifumi Togo | Hawaii |

They are not obviously wrong — the wiki's location pages do list several of these
Confidants as bringable to those spots, and the wording matches the same English
release as the verified records. Nothing independent confirms them, so they should
not be read as facts.

### Dropped

The old dataset had two Akechi entries under *Penguin Sniper (Billiards)* whose
answers — *"This place is nice. +3"*, *"Why me? +2"* — are the Shinagawa Aquarium
lines (*"It's a nice place." +3*, *"Why me?" +2*) under the wrong heading. They were
replaced by the sourced Shinagawa invitation. Akechi's darts behaviour is unchanged
and still lives in the Misc tab.

## Mechanics worth knowing, now stated in the UI

- Answering an invitation **immediately** multiplies that event's points by 1.2.
- Going into the Metaverse on the invitation day usually cancels the text.
- The women stop sending invitations once a *platonic* bond reaches Rank 9.
- Morgana declines hangout-spot outings, but joins study sessions, movies and
  Leblanc visits.

## Open gaps

- The wiki documents full answer lists for only about 40% of these events. The rest
  carry the scoring answer alone; a complete (Confidant × location) table with every
  option and both point columns does not appear to exist anywhere public.
- Ann's and Hifumi's Hawaii scenes have no wiki table (Ryuji, Makoto, Kawakami,
  Mishima and Yusuke do).
- Christmas Eve, Valentine's Day and White Day romance scenes are not covered by any
  of the four sources and are not in the dataset.
- Sojiro, Yoshida, Maruki and Morgana have no outings of their own in Royal, so they
  have no records here.
