# P5R Cheatsheet for iOS

Native SwiftUI app. Facts are still edited under `src/data`. The design, including what each slice owns, is [DESIGN.md](DESIGN.md).

Settled for this app (these override the placeholders in DESIGN.md):

| Setting | Value |
| --- | --- |
| Bundle id | `dev.burbujalab.p5rcheatsheet` in `Config/App.xcconfig` |
| Display name | P5R Cheatsheet |
| Team | `4328KQMX2B`, automatic signing, in `Config/App.xcconfig` |
| Version | marketing `1.0.0`, build `2026123101` (`YYYYMMDDNN`) |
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

GitHub Actions (`.github/workflows/ios.yml`) runs two required jobs on pull requests and on pushes to `main`: `mac` (`xcodegen`, a simulator build, and the GuideKit tests) and `data` (Linux, `bun run ios:data --check`). The workflow also runs when `src/data`, `src/utils`, `src/fusion`, or `package.json` changes. A separate `launch` job boots a simulator, runs `P5RGuideUI` once and retries once, and is allowed to fail. A new push cancels the run it replaces.

## Seams for the feature slices

Screen and shared-view signatures are fixed in DESIGN.md section 7. Two details are not repeated there:

- The matching-arcana toggle is `@AppStorage("p5r.arcanaMatch")`, default `true`. `ArcanaToggle` reads and writes it. Pass the value into `ChoiceList(prompt:arcanaMatch:query:)`.
- ⌘K selects Home and increments the environment value `searchRequestID`. Home focuses its search field when that value changes.

## Archive

From `ios/`, after `bun run ios:data --check` at the repo root:

```bash
xcodegen generate
xcodebuild archive -project P5RGuide.xcodeproj -scheme P5RGuide \
   -destination 'generic/platform=iOS' -archivePath build/P5RGuide.xcarchive \
   -allowProvisioningUpdates
xcodebuild -exportArchive -archivePath build/P5RGuide.xcarchive \
   -exportOptionsPlist Config/ExportOptions.plist -exportPath build/export -allowProvisioningUpdates
```

The build number is `YYYYMMDDNN` (`2026123101` is the first). Bump the last two digits before another upload on the same day, and commit that number. App Store Connect rejects a reused build number.
