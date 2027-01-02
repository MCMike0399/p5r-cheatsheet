# P5R Cheatsheet for iOS

Native SwiftUI app, the main product of this repo. Facts are edited in `data/` and exported into GuideKit. The v1 screen design is [DESIGN.md](DESIGN.md). Delivery is [docs/ARCHITECTURE-IOS-FIRST.md](../docs/ARCHITECTURE-IOS-FIRST.md).

Settled for this app (these override the placeholders in DESIGN.md):

| Setting | Value |
| --- | --- |
| Bundle id | `dev.burbujalab.p5rcheatsheet` in `Config/App.xcconfig` |
| Display name | P5R Cheatsheet |
| Team | `4328KQMX2B`, automatic signing, in `Config/App.xcconfig` |
| Version | marketing `1.0.0` in `Config/Version.xcconfig`, build `2026123101` in `project.yml` (`YYYYMMDDNN`) |
| Encryption | `ITSAppUsesNonExemptEncryption` is false |
| Devices | iPhone and iPad, iOS 18.0+ |

`Config/Local.xcconfig` is gitignored and can override the bundle id or team on one machine.

## Data

```bash
bun run ios:data          # write ios/GuideKit JSON
bun run ios:data --check  # exit 1 if that JSON is stale
```

The export fails if a record is not in the shape the app decodes. A negotiation id is `neg-` plus 10 hex digits of the question's SHA-256, so changing the question text changes the id.

## Build on a Mac

Install Xcode 26 or later and an iOS simulator, then `brew install xcodegen`.

```bash
cd ios
xcodegen generate
xcodebuild test -project P5RGuide.xcodeproj -scheme P5RGuide \
   -destination 'platform=iOS Simulator,name=iPhone 17'
```

That scheme builds the app and runs the GuideKit unit tests. The five-tab launch test is the `P5RGuideUI` scheme.

`P5RGuide.xcodeproj` and `App/Info.plist` are generated. Do not commit them.

GuideKit has no UI. From the repo root, `swift test --package-path ios/GuideKit` runs its tests. On Linux the same command works inside the Swift 6 toolchain.

GitHub Actions (`.github/workflows/ci.yml`) calls `data`, `ios`, and `web` when those areas change. The iOS job generates the project, builds the app, and runs the GuideKit unit tests on a hosted `macos-26` runner. The UI scheme `P5RGuideUI` is not in that job. A new push cancels the run it replaces.

## Seams for the feature slices

Screen and shared-view signatures are fixed in DESIGN.md section 7. Two details are not repeated there:

- The matching-arcana toggle is `@AppStorage("p5r.arcanaMatch")`, default `true`. `ArcanaToggle` reads and writes it. Pass the value into `ChoiceList(prompt:arcanaMatch:query:)`.
- ⌘K selects Home and increments the environment value `searchRequestID`. Home focuses its search field when that value changes.

## Release

A release is approved by Miguel, tagged, and uploaded from DiveMac's GUI session. The private `ios-release` repo holds the runner so pull-request code never sits next to the signing keys. The marketing version is `Config/Version.xcconfig`. The build number stays `CURRENT_PROJECT_VERSION` in `project.yml` until the TestFlight slice reserves it with an `ios-build/YYYYMMDDNN` tag instead of committing it.

Nothing in this repo uploads a build. The manual fallback, from the repo root after `bun run ios:data --check`, then from `ios/`:

```bash
xcodegen generate
xcodebuild archive -project P5RGuide.xcodeproj -scheme P5RGuide \
   -destination 'generic/platform=iOS' -archivePath build/P5RGuide.xcarchive \
   -allowProvisioningUpdates
PATH=/usr/bin:/bin:/usr/sbin:/sbin xcodebuild -exportArchive \
   -archivePath build/P5RGuide.xcarchive \
   -exportOptionsPlist Config/ExportOptions.plist -exportPath build/export \
   -allowProvisioningUpdates
```

Homebrew's `rsync` breaks the export, so the export command keeps that `PATH`. Signing stays automatic: do not set the identity to `Apple Distribution`. Do not set `manageAppVersionAndBuildNumber` or `testFlightInternalTestingOnly` in the export options. The export fails over SSH with `errSecInternalComponent`; it needs the GUI login session. "Upload succeeded" only means Apple received the file.

`2026123101` is the build already on TestFlight. Until build numbers move to tags, bump the last two digits in `project.yml` before another upload on the same day. App Store Connect rejects a reused build number.
