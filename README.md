# P5R Cheatsheet

A native iOS guide for Persona 5 Royal: confidant answers, outings, shadow negotiation, persona fusion, and the minigames. It works offline. The PWA is a second client of the same facts.

![Home, light](ios/Screenshots/home-light.png)

## Build the iOS app

Install Xcode 26 or later and an iOS simulator, then `brew install xcodegen`.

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
bun run ios:data          # write the GuideKit JSON
bun run ios:data --check  # exit 1 when that JSON is stale
bun run validate          # cross-file rules
```

The exporter fails on a record it does not understand. Recipe order is `guide/src/fusion/sortRecipes.ts` (fewest ingredients, then lowest combined level).

**Confidant points depend on the equipped Persona.** Every dialogue choice has points with a matching-arcana Persona and points without. The best answer changes in about 4% of prompts. The confidant screen has a toggle for this. Prompts where the two disagree are badged **Varies**.

**Some negotiation outcomes are unverified.** About 9% of the outcome cells were carried over from vanilla Persona 5 and have never been confirmed for Royal. Those render dimmed and dashed with a `?`.

**Outings carry two more flags.** *Best answers only* means the sources record just the scoring lines, so anything not listed is worth 0. *Unverified* means the entry has no corroborating source. Answers that also pay another Confidant show a chip.

Outings are keyed by confidant display name. Renaming a confidant means updating `confidant`, `with[]`, and every `also{}` key, or those records detach.

Reply to an invitation immediately and that event's points are multiplied by 1.2. Entering the Metaverse on the invite day usually cancels the text, and the women stop inviting you once a platonic bond reaches Rank 9.

Provenance: [`docs/audits/2026-08-data-refresh.md`](docs/audits/2026-08-data-refresh.md) and [`docs/audits/2026-08-outings.md`](docs/audits/2026-08-outings.md).

## Releases

The root `package.json` version is the PWA version (`1.1.2`). The iOS marketing version is `1.0.0` in `ios/Config/Version.xcconfig` until the shared release. `bun run bump` writes both.

These commands still build and ship the PWA. They do not upload an iOS build.

```bash
bun run build            # PWA production build to web/dist/
bun run publish          # bump, build, and deploy to GitHub Pages
bun run publish:same     # redeploy without bumping
bun run deploy:aws       # build and deploy to S3/CloudFront
```

`bunx tsc --noEmit` type-checks the guide, the PWA, and the scripts.

## PWA

Install steps, updates, icons, and the AWS host are in [`web/README.md`](web/README.md).

```bash
bun dev                  # hot-reload dev server
```
