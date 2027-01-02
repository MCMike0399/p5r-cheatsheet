# P5R Cheatsheet

A native iOS guide for Persona 5 Royal: confidant answers, outings, shadow negotiation, persona fusion, and the minigames. It works offline.

![Home, light](ios/Screenshots/home-light.png)

## Build the iOS app

Install Xcode 27 or later and an iOS simulator, then `brew install xcodegen` (2.45.1 or later; CI pins 2.49.1).

```bash
cd ios
xcodegen generate
xcodebuild test -project P5RGuide.xcodeproj -scheme P5RGuide \
   -destination 'platform=iOS Simulator,name=iPhone 17'
```

That scheme builds the app and runs the GuideKit unit tests. The bundle id, signing, and the manual TestFlight fallback are in [`ios/README.md`](ios/README.md). The v1 screen notes are in [`ios/DESIGN.md`](ios/DESIGN.md).

## Data

Facts live in [`data/`](data/). Edit them there. Do not edit `ios/GuideKit/**/Resources/*.json` or `expected.json` by hand.

```bash
bun install
bun run check             # types, schemas, cross-file rules, export, and guide tests
bun run ios:data          # write the GuideKit JSON
bun run ios:data --check  # exit 1 when that JSON is stale
```

`bun run check` is the data half of CI. It needs Bun 1.5.0. The exporter fails on a record it does not understand. Recipe order is `guide/src/fusion/sortRecipes.ts` (fewest ingredients, then lowest combined level).

**Confidant points depend on the equipped Persona.** Every dialogue choice has points with a matching-arcana Persona and points without. The best answer changes in about 4% of prompts. The confidant screen has a toggle for this. Prompts where the two disagree are badged **Varies**.

**Some negotiation outcomes are unverified.** About 9% of the outcome cells were carried over from vanilla Persona 5 and have never been confirmed for Royal. Those render dimmed and dashed with a `?`.

**Outings carry two more flags.** *Best answers only* means the sources record just the scoring lines, so anything not listed is worth 0. *Unverified* means the entry has no corroborating source. Answers that also pay another Confidant show a chip.

Outings are keyed by confidant display name. Renaming a confidant means updating `confidant`, `with[]`, and every `also{}` key, or those records detach.

Reply to an invitation immediately and that event's points are multiplied by 1.2. Entering the Metaverse on the invite day usually cancels the text, and the women stop inviting you once a platonic bond reaches Rank 9.

Provenance: [`docs/audits/2026-08-data-refresh.md`](docs/audits/2026-08-data-refresh.md) and [`docs/audits/2026-08-outings.md`](docs/audits/2026-08-outings.md).

## Releases

The iOS marketing version is `MARKETING_VERSION` in [`ios/Config/Version.xcconfig`](ios/Config/Version.xcconfig). `1.2.0` is the first version TestFlight will accept from this workflow. `package.json` is only the Bun workspace for the data checks.

```bash
bun run release:prepare minor   # bump the xcconfig and open a CHANGELOG section
```

Replace the placeholder line in `CHANGELOG.md` before merging. The section is What to Test, and it has to be non-empty and under 4,000 characters.

On `main`, after CI passes, [`.github/workflows/release.yml`](.github/workflows/release.yml) tags `vX.Y.Z` and opens the GitHub Release when that tag does not exist. It then calls the TestFlight upload. Miguel approves the `testflight` environment. The internal group is `interno`. A merge that does not change the version tags nothing. If the tag was created and the upload did not start, dispatch [`.github/workflows/deploy-testflight.yml`](.github/workflows/deploy-testflight.yml) with destination `upload` and that tag. Do not dispatch it from a tag ref until the `testflight` environment allows the tag pattern `v*`. The automatic release runs on `main`, which that environment already allows.

[`scripts/branch-protection.sh`](scripts/branch-protection.sh) prints the rulesets. It changes the repository only when Miguel runs it with `--apply`.
