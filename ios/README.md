# P5R Cheatsheet for iOS

Native SwiftUI app, the main product of this repo. Facts are edited in `data/` and exported into GuideKit. The v1 screen design is [DESIGN.md](DESIGN.md). Delivery is [docs/ARCHITECTURE-IOS-FIRST.md](../docs/ARCHITECTURE-IOS-FIRST.md).

Settled for this app (these override the placeholders in DESIGN.md):

| Setting | Value |
| --- | --- |
| Bundle id | `dev.burbujalab.p5rcheatsheet` in `Config/App.xcconfig` |
| Display name | P5R Cheatsheet |
| Team | `4328KQMX2B`, automatic signing, in `Config/App.xcconfig` |
| Version | marketing `1.2.0` in `Config/Version.xcconfig`. Uploads take their build number from an `ios-build/YYYYMMDDNN` tag, not from `project.yml` |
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

Install Xcode 27 or later and an iOS simulator, then `brew install xcodegen` (2.45.1 or later; CI pins 2.49.1).

```bash
cd ios
xcodegen generate
xcodebuild test -project P5RGuide.xcodeproj -scheme P5RGuide \
   -destination 'platform=iOS Simulator,name=iPhone 17'
```

That scheme builds the app and runs the GuideKit unit tests. The five-tab launch test is the `P5RGuideUI` scheme.

`P5RGuide.xcodeproj` and `App/Info.plist` are generated. Do not commit them.

GuideKit has no UI. From the repo root, `swift test --package-path ios/GuideKit` runs its tests. On Linux the same command works inside the Swift 6 toolchain.

GitHub Actions (`.github/workflows/ci.yml`) calls `ios.yml` when `ios/` changes. That workflow runs:

| Job | Where | Required to merge |
| --- | --- | --- |
| `versions` | Linux | Yes. The ruleset context is the check named `required` |
| `guidekit` | Linux, `swift:6.2` | Yes |
| `swift-format` | Linux, same image, `ios/.swift-format` | Yes |
| `ios-build` | Hosted `xcode-27` | Yes |
| `ios-ui` | Hosted `xcode-27`, two shards | No, until it has passed ten times in a row on `main` |
| `ios-ui-ipad` | Hosted `xcode-27`, schedule `0 9 * * *` UTC | No |

`retry-unstarted.yml` reruns a CI job at most twice when the failure says the runner was not acquired. It does not rerun a test failure. GuideKit and the formatter do not use a Mac. XcodeGen in CI is 2.49.1, checked by SHA-256.

## Seams for the feature slices

Screen and shared-view signatures are fixed in DESIGN.md section 7. Two details are not repeated there:

- The matching-arcana toggle is `@AppStorage("p5r.arcanaMatch")`, default `true`. `ArcanaToggle` reads and writes it. Pass the value into `ChoiceList(prompt:arcanaMatch:query:)`.
- ⌘K selects Home and increments the environment value `searchRequestID`. Home focuses its search field when that value changes.

## Release

Miguel approves the `testflight` environment, then `.github/workflows/deploy-testflight.yml` archives on the DiveMac runner and uploads. The runner is the user LaunchAgent labeled `divemac-release` on this repo, not a private repo. Its jobs run only for `workflow_dispatch`, a push to `main`, or a `v*` tag, and each job checks `github.repository` and the event. They do not run for `pull_request` or `pull_request_target`. Fork pull requests need approval before any workflow runs.

`workflow_dispatch` with destination `export` archives and writes an IPA. It does not upload. Destination `upload` refuses a branch, a tag that is not on `main`, and a marketing version that is not the tag name. The marketing version in `Config/Version.xcconfig` has to be at least `1.2.0`. `package.json` is not a version source.

The build number is `YYYYMMDDNN`. `ios/scripts/reserve-build.sh` takes the larger of today's UTC date plus `01`, and one more than the highest `ios-build/` tag. The tag `ios-for/vX.Y.Z` stores that number so a rerun reuses it. `ios-build/2026123101` is the build already on TestFlight. If Apple says the number was used, the script stops. It does not pick another number.

The upload job checks out the tag with no git credentials. Signing uses the Xcode account and the login keychain. There is no App Store Connect API key. Homebrew's `rsync` breaks the export, so `ios/scripts/testflight.sh` runs that command with `PATH=/usr/bin:/bin:/usr/sbin:/sbin`. Do not set the identity to `Apple Distribution`, and do not set `manageAppVersionAndBuildNumber` or `testFlightInternalTestingOnly`. "Upload succeeded" only means Apple received the file. The handoff file names app `6854756786`, group `interno`, and the `CHANGELOG.md` section for What to Test (4,000 characters or fewer).

About links to `https://mcmike0399.github.io/p5r-cheatsheet/privacy.html`. That page is not built from this repo. The host stays until it is torn down on purpose.

If the runner cannot sign, a T3 thread on DiveMac runs the same script. From the repo root, after `bun run ios:data --check`:

```bash
BUILD_NUMBER=YYYYMMDDNN ios/scripts/testflight.sh export
BUILD_NUMBER=YYYYMMDDNN ios/scripts/testflight.sh upload
```

`release.yml` grants `contents: write` when it calls this workflow, so the build-number tag can be pushed. The call runs from a `main` workflow, and the `testflight` environment allows deployments from `main`. A dispatch started on a tag ref needs the tag pattern `v*` on that environment before the reserve job can run.

`project.yml` still has `CURRENT_PROJECT_VERSION` `2026123101` for a local build. An upload overrides it. Do not upload that committed number again.
