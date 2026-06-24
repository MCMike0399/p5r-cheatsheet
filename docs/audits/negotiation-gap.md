# Negotiation Data Completeness Audit

## Summary

- **Questions in current `src/data/negotiation.json`:** 277 entries (275 unique)
- **Questions in canonical P5R guide (joyce-chen):** 277 tables (275 unique)
- **Matched questions:** 275
- **Missing questions (in canonical, not in current):** 0
- **Unmatched current questions (possible wording drift / extra):** 0
- **Duplicate question entries in current:** 2 (2 extra rows)
- **Wrong outcome markers:** 0
- **Invalid marker strings:** 0
- **Missing answer options:** 0
- **Extra answer options:** 0
- **Indeterminate / unconfirmed mismatches:** 0

## Gap Table

| Question (short) | Issue type | Current | Correct (per gloomy/irritable/timid/upbeat) | Source | Severity |
|---|---|---|---|---|---|
| Isn't that kinda... outdated thinking? | duplicate question entry | 2 entries for this question | expected 1 entry (canonical also has duplicate tables that should be merged) | src/data/negotiation.json | medium |
| So... I'm sorry, but can I go and fix my bangs first? | duplicate question entry | 2 entries for this question | expected 1 entry (canonical also has duplicate tables that should be merged) | src/data/negotiation.json | medium |

## Sources

- [joyce-chen / persona5-negotiation `royal.md`](https://github.com/joyce-chen/persona5-negotiation/blob/master/royal.md) — community-maintained Persona 5 Royal shadow negotiation Q&A table.
- [Megami Tensei Wiki — Negotiation](https://megamitensei.fandom.com/wiki/Negotiation) — overview of the four personality types and like/dislike logic.
