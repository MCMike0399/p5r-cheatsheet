# iOS-first architecture and delivery

> **PWA sections superseded on 2027-01-01.** Miguel decided this repository is iOS only. Text below that describes the PWA, `web/`, GitHub Pages, S3, CloudFront, previews, a shared web version, or a web deploy is historical. The iOS app, `data/`, TestFlight, and the release rules remain. Live Pages, S3, and CloudFront were not changed by that decision.

Status: proposed, 2027-01-02, then narrowed. Based on `main` at `806e9fa`. The original proposal follows.

The iOS app becomes the main product of this repo. The original proposal kept the PWA as a second client of the same game data, with both shipping from one release. That PWA half is superseded. Miguel still approves every TestFlight upload.

| Topic | Choice |
| --- | --- |
| Layout | `ios/` stays where it is. The PWA moves out of the root into `web/`. Facts move to `data/`. |
| Game data | JSON in `data/` is canonical, with JSON Schemas. The iOS bundle stays a generated, committed export. |
| Pull request checks | GitHub-hosted runners only. Linux carries every check that doesn't need Xcode. |
| TestFlight upload | A self-hosted runner in DiveMac's GUI session, using Xcode's signed-in account and the login keychain. **No App Store Connect API key.** |
| Where that runner is registered | A small **private** repo, because this repo is public ([section 4](#4-testflight-delivery)) |
| TestFlight administration | Miguel's AppleDeveloperAccount bot, on the App Store Connect website |
| PWA deploys | Superseded. GitHub Pages and S3 + CloudFront were the original hosts. They are not part of this repo's release. |
| Version | Superseded as a shared number. `1.2.0` is the iOS marketing version in `ios/Config/Version.xcconfig` only. |

**Contents:** [1 Layout](#1-repo-layout) · [2 Data](#2-data-pipeline) · [3 iOS CI](#3-ios-ci) ·
[4 TestFlight](#4-testflight-delivery) · [5 External testing](#5-before-external-testing) · [6 PWA](#6-pwa-ci-and-deploys) ·
[7 Repo operations](#7-releases-and-repo-operations) · [8 Migration](#8-migration-plan) ·
[9 Decisions](#9-decisions-for-miguel) · [10 Evidence](#10-evidence)

## 1. Repo layout

**The `web/` tree in this section is superseded.** `guide/` and `data/` stayed. The PWA did not.

```
ios/                 the app (main product)
   App/  GuideKit/  UITests/  Config/  Design/  Screenshots/  project.yml
   Config/Version.xcconfig      MARKETING_VERSION, written by the version script
   scripts/testflight.sh        archive, verify, upload
data/                the facts, no code
   confidants.json              roster: name, short name, arcana, file, in display order
   confidants/*.json  outings.json  negotiation.json
   crosswords.json  darts.json  jazzClub.json  twinOutings.json
   fusion/*.json
   schema/*.schema.json         one schema per file shape
guide/               TypeScript that reads data/: types, loading, scoring, outing order, fusion engine
web/                 the PWA: src/, public/, build.ts, its own package.json and tsconfig
scripts/             repo tools: export, validation, version, deploy
docs/                this file, audits
package.json         workspace root, and the single version for both apps
```

**Why `ios/` doesn't move to the root.** That would rename about 90 files and mix Xcode, SwiftPM and Bun files at the top
level, with nothing gained at build time. What makes the PWA look like the main product today is that it owns the root.
Moving the PWA out fixes that and leaves every path in the iOS project working.

**Why `guide/` is separate from `data/` and `web/`.** The PWA and the iOS exporter share the same loader, scoring rules and
fusion engine. If that code sat in `web/`, the iOS data would depend on the PWA's source tree.

### File moves

| Now | New | Notes |
| --- | --- | --- |
| `ios/**` | unchanged | Adds `Config/Version.xcconfig` and `scripts/` |
| `src/data/confidants/*.json`, `outings.json`, `negotiation.json` | `data/` | Same content |
| `src/data/fusion/*` | `data/fusion/` | JSON, `SCHEMA.md` and `*.sources.md` |
| `src/data/outings.sources.md` | `data/outings.sources.md` | |
| `src/data/{crosswords,darts,jazzClub,twinOutings}.ts` | `data/*.json` | Converted in slice 2. Slice 1 moves them to `guide/src/facts/` as they are. |
| roster table in `src/data/loader.ts` | `data/confidants.json` | Slice 2 |
| `src/data/loader.ts` | `guide/src/loader.ts` | |
| `src/fusion/*`, `src/types/*` | `guide/src/fusion/`, `guide/src/types/` | `DataContextType` moves to `web/`; it describes React state |
| `src/utils/choice.ts`, `src/utils/outing.ts` | `guide/src/` | `pointColor` and `KIND_META` stay in `web/`. They hold Tailwind class names, and Tailwind must see them. |
| rest of `src/**` | `web/src/**` | |
| `public/**`, `build.ts`, `bunfig.toml`, `bun-env.d.ts`, `tsconfig.json` | `web/` | `build.ts` reads the version from the root `package.json` |
| `scripts/export-ios-data.ts`, `validate-data.ts`, `validate-negotiations.py`, `bump-version.ts`, `deploy-aws.sh` | `scripts/` | Paths inside them change |
| `src/APITester.tsx`, `src/logo.svg`, `src/react.svg`, `/api/hello` routes | deleted | Bun template leftovers. Nothing imports them. |
| `docs/audits/**` | unchanged | Dated records keep the old paths they mention. Fix only links that would break. |

`web` and `guide` are Bun workspaces. `web` imports `@p5r/guide`. The root keeps one `bun.lock`.

A scratch build with the PWA under `web/` and the facts under `data/` type-checked and built. The JS bundle was the same size.
The CSS was 1.3 KB smaller, because Tailwind currently scans the whole repo and generates utilities from ordinary words in
Swift files and JSON. None of the six dropped utilities is used as a class. Run `build.ts` from `web/` so this stays fixed.

### README and CLAUDE.md

| File | Change |
| --- | --- |
| `README.md` | Opens with the iOS app: what it is, a screenshot, how to build it. Then data, then releases. The PWA gets a short section linking to `web/README.md`. |
| `web/README.md` (new) | Today's PWA material: install on iPhone, updates, PWA assets, AWS hosting |
| `ios/README.md` | Replaces the archive section with the release flow and the manual fallback |
| `ios/DESIGN.md` | Gets a note that it records the v1 design and that this file replaces its paths and CI sections |
| `CLAUDE.md` | Overview says "native iOS app, with a PWA as the second client". Commands list iOS and data first. The rules below are kept. |

CLAUDE.md rules that must survive the rewrite, with new paths:

- `package.json` `version` is the single source of truth, now for both apps.
- `sw.js` never caches `version.json`. `sw.js` and the manifest are not content-hashed.
- PWA paths stay relative, because Pages serves it from a subpath.
- Read the version through `web/src/version.ts`, never `__APP_VERSION__` directly.
- A production deploy always ships a new version.
- The three data conventions (`values`/`wo`, `unconfirmed`, `partial`/`unverified`/`also`).
- Never edit `ios/GuideKit/.../Resources/*.json` or `expected.json` by hand.

## 2. Data pipeline

### Canonical format

| Option | For | Against |
| --- | --- | --- |
| Keep JSON plus four TS files | No work | Facts sit inside code. No schema can cover them, and only Bun can read them. |
| YAML | Comments, easier multi-line text | Needs a parser in every tool, rewrites about 30 files that already have audited diffs, and YAML's implicit typing can change values such as `6/26` or `+0` without an error |
| **JSON with schemas (chosen)** | Most facts are already JSON. Swift, Bun, Python and editors read it natively. Schemas give completion and errors in the editor. | No comments. Provenance stays in the `*.sources.md` files, as now. |

### Why iOS still gets an export

The two apps don't read identical files. The export does work that the app shouldn't repeat: it parses `+3(ROMANCE)` style
values, resolves names to ids, and computes every fusion recipe in order. A second copy of those rules in Swift could
disagree with the first.

```
data/*.json ──► guide/ ──► web/                      imported at build time
                   └─────► scripts/export-ios-data.ts ──► ios/GuideKit/.../guide.json, fusion.json, expected.json
```

The export stays committed. Xcode, `swift test` and DiveMac then need no Bun, and a data change shows its effect on the
app in the PR diff.

### Checks

All of these run on Linux in one job.

| Check | Catches |
| --- | --- |
| JSON Schema on `data/**` | Misspelled keys, wrong types, bad dates, unknown personalities. Schemas set `additionalProperties: false`. |
| `validate-data.ts` | Rules across files: detached outings, unknown guests, misaligned `wo`, duplicate ids |
| `validate-negotiations.py` | Differences from the pinned game extraction. Its checksum-verified source is cached, so an outage at the source doesn't block a PR. |
| `export-ios-data.ts --check` | A committed iOS export that doesn't match `data/` |
| `guide` unit tests (`bun test`) | Scoring, outing order, and recipes |
| GuideKit tests, which read `expected.json` | The Swift code disagreeing with the TypeScript rules |

`schemaVersion` in the export goes up only when the shape changes. Swift and the export ship in the same commit, so no older
reader needs supporting.

**Slice 2 proof:** after converting the TS files, the three exported iOS files must be byte-identical to the ones before.

## 3. iOS CI

### What the run history says

Last 24 iOS workflow runs, 2026-12-31 to 2027-01-01:

| Measure | `mac` (build, unit tests) | `launch` (UI tests, audits) |
| --- | --- | --- |
| Never got a runner (15-minute failure) | 2 of 24 | 0 of 22 |
| Waited 5 minutes or more | 5 of 24 | 8 of 22 |
| Median run time | 2.5 min | 15.5 min |
| Failures | 1 of 22 | 16 of 21 |

The workflow comment blames hosted simulators for `launch` failures, which is why that job can't fail the build. The logs
don't support that. Of the 16 failures, 14 were failed assertions or accessibility findings and 2 were compile errors in the
tests. The last four completed runs all passed. **This job finds real defects and should become required.**

### Runner comparison

| | GitHub-hosted | Self-hosted on DiveMac | Xcode Cloud |
| --- | --- | --- | --- |
| Cost | Free for a public repo on standard runners | Free; uses Miguel's Mac | 25 compute hours a month with the developer membership, then from $49.99 a month |
| Waiting | Sometimes 5 to 10 minutes, sometimes never starts | None, if the Mac is awake and idle | Apple's queue, not measured here |
| Safe for PR code | Yes. Each job gets a fresh machine. | **No.** PR code would run next to the signing keys and Miguel's files. | Yes |
| Signing | Needs a key or certificate stored in GitHub | Uses the keychain that already works | Apple manages it |
| Fit | XcodeGen and Linux jobs work | Same Xcode as today's uploads | The uncommitted `.xcodeproj` needs a post-clone script. Linux and PWA checks still need GitHub, so there would be two CI systems. |

**Recommendation: split by trust.** Hosted runners check pull requests. DiveMac builds and uploads approved releases, and
nothing else. Xcode Cloud isn't worth a second system at this size.

DiveMac would also solve the waiting for PR checks, but not safely. A workflow run for a fork PR uses the workflow file from
that PR, so a stranger can write `runs-on: self-hosted`. GitHub's own advice is that self-hosted runners "should almost never
be used for public repositories".

### Beating the queue without DiveMac

1. **Move work off macOS.** GuideKit's 41 tests pass on Linux in 24 seconds in the `swift:6.2` container. Formatting, data
   and export checks also run there. Most mistakes are reported without waiting for a Mac.
2. **Run Mac jobs only when needed.** A change to `web/` alone starts none.
3. **Retry a job that never started.** A small Linux workflow runs after CI. If the failure message is "not acquired by
   Runner", it reruns the failed jobs, at most twice. It never retries a test failure.
4. **Don't retry inside the UI job.** The current retry repeats real failures and doubles their time.
5. **Let Miguel merge past a stuck runner.** The branch rule allows his bypass on a pull request, and GitHub records it.

### Pull request checks

| Job | Runner | Required | What it does |
| --- | --- | --- | --- |
| `data` | Linux | Yes | Section 2 checks |
| `guidekit` | Linux, Swift container | Yes | `swift test --package-path ios/GuideKit` |
| `swift-format` | Linux, same container | Yes | `swift format lint --strict` |
| `ios-build` | macOS | Yes | XcodeGen, simulator build, GuideKit tests on iOS, build for testing |
| `ios-ui` | macOS, 2 shards | After 10 passing runs in a row on `main` | UI tests and accessibility audits, split by test class |

- **Xcode version.** Use the hosted `xcode-27` image. Uploads use Xcode 27.1 on DiveMac, while CI tests with 26.6 today. Third-party
  reports say App Store Connect will require the iOS 27 SDK from April 2027. Print the version in both places. If the
  Xcode 27 image waits much longer than `macos-26`, keep `ios-build` on `macos-26` and run Xcode 27 nightly.
- **Lint.** `swift format` ships with the Swift toolchain, so there is nothing to install. SwiftLint has more rules but is another
  tool to pin. With 3-space indentation and 130 columns, today's code has about 140 findings in 31 of 50 files. Fix them in one
  formatting-only commit and list it in `.git-blame-ignore-revs`.
- **Caching.** The app has no third-party Swift packages, so there is little to cache. Download a pinned XcodeGen release and check its
  checksum instead of running `brew install`. Cache GuideKit's `.build` on Linux. Don't cache DerivedData: the
  whole Mac job takes 2.5 minutes, and stale build state is hard to diagnose.
- **Artifacts.** Upload the `.xcresult` when a test fails.
- **iPad.** Add a nightly iPad run of `ios-ui` on `main`. Today only an iPhone is tested, and the app supports both.

## 4. TestFlight delivery

### The setup that already works

Build 1.0.0 (2026123101) was archived and uploaded from a T3 thread on DiveMac in about six minutes. It used automatic signing,
Xcode's signed-in account, and the login keychain. Miguel's other iOS apps use the same route. The pipeline below automates
it without changing how it signs.

Keep these details, all learned from real uploads:

- Run `xcodebuild -exportArchive` with `PATH=/usr/bin:/bin:/usr/sbin:/sbin`. Homebrew's `rsync` breaks the export.
- Use automatic signing and don't set the identity to `Apple Distribution`. Xcode 27.1 rejects that combination. The export
  re-signs for distribution.
- Don't set `manageAppVersionAndBuildNumber` in `ExportOptions.plist`. It would replace the build number.
- Don't set `testFlightInternalTestingOnly`. Such builds can never go to external testers.
- "Upload succeeded" only means that Apple received the file. Processing can still fail afterwards.
- It fails over SSH with `errSecInternalComponent`. It needs the GUI login session.

### Why the runner belongs in a private repo

A runner inside Miguel's login session can use his signing identities and read his files. On a user-owned repo, GitHub can't
limit a runner to one workflow; that needs an organization.

| Option | Result |
| --- | --- |
| Register on this public repo, require approval for outside PRs | One mistaken click on "Approve workflows" runs a stranger's code on DiveMac. Not acceptable as the only barrier. |
| Make this repo private | Loses free standard runners, and on a free plan Pages and required reviewers |
| **Register on a private repo, `ios-release` (chosen)** | Strangers can't reach the runner. The private repo holds one workflow and no secrets. It could later serve Miguel's other iOS apps. |

### Flow

```mermaid
flowchart LR
  A[Release PR merged] --> B[CI passes on that commit]
  B --> C[Tag and GitHub Release]
  C --> D{{Miguel approves testflight}}
  D --> E[Reserve build number]
  E --> F[Start workflow in ios-release]
  F --> G[DiveMac: archive, verify, upload]
  G --> H[Handoff file]
  H --> I[AppleDeveloperAccount bot: processing, groups, What to Test]
```

1. **Approval.** A Linux job here waits on the `testflight` environment. Miguel is its required reviewer.
2. **Build number.** The job reserves a number by pushing a tag ([below](#build-numbers-and-versions)).
3. **Start.** It starts the workflow in `ios-release` with the release tag and build number, then waits and reports the result.
   It uses a GitHub token stored in the `testflight` environment. The token can only read and start workflows in `ios-release`.
4. **Check the source.** On DiveMac, the workflow accepts only a tag shaped `vX.Y.Z` whose commit is on this repo's `main`. It makes a fresh
   checkout without credentials. It never builds a branch or a pull request.
5. **Archive and verify.** `ios/scripts/testflight.sh` runs XcodeGen and archives. It stops unless the bundle id, team, version, build number and
   export-compliance flag in the archive are the expected ones.
6. **Upload.** It exports with the clean `PATH` and requires `Upload succeeded` in the output.
7. **Record.** It keeps the `.xcarchive` on DiveMac for symbolication and saves the log and handoff file.

The same script is the fallback. If GitHub or the runner is down, a T3 thread on DiveMac runs it with the same tag and reserved
build number.

Uploading every merge to `main` was considered. It would put several builds a day in front of testers, each needing an approval
and notes. One upload per release is enough. The workflow can also be started by hand to repeat a release.

### Runner setup on DiveMac

One-time, by Miguel, in Terminal on the Mac's own screen, not over SSH:

1. Create the private repo `ios-release` with Actions enabled.
2. In that repo: Settings → Actions → Runners → New self-hosted runner → macOS, arm64. Follow the shown commands. Add the label
   `divemac-release`.
3. Run `./svc.sh install` and `./svc.sh start` without `sudo`. This installs a LaunchAgent under `~/Library/LaunchAgents`, which
   runs as Miguel in the GUI session.
4. Keep Miguel logged in. After a reboot the runner is offline until he logs in.
5. Prevent sleep while on power. Turn off automatic locking for the login keychain.
6. Keep Xcode signed in to the team, and install XcodeGen 2.45.1 or later.

**This must be proven first.** GitHub's LaunchAgent template sets `SessionCreate`, which starts the runner in a separate security
session. That might cut it off from the unlocked login keychain. Before anything else is built, run a job that only archives.
If it fails with a keychain error, install the service from a copy of the template without that key, using the
`GITHUB_ACTIONS_RUNNER_SERVICE_TEMPLATE` variable that `svc.sh` supports. If that fails too, uploads stay in a T3 thread and the
rest of this design still works.

### Build numbers and versions

- **Marketing version:** the root `package.json` version. `ios/Config/Version.xcconfig` holds a copy, and CI fails if they differ.
- **Build number:** keeps the `YYYYMMDDNN` format and is no longer committed. It is the larger of today's UTC date followed by `01`, and
  the highest reserved number plus one.
- **Reservation:** pushing the tag `ios-build/2027011501` claims the number before the upload. Tags live in one place, so two releases can't
  claim the same one. Seed it with `ios-build/2026123101`, the build already on TestFlight.
- **Retry:** rerunning a release uses its reserved number. If Apple answers that the number is already used, the first attempt reached
  Apple. The script stops and asks for a check on the website. It doesn't pick a new number and upload a duplicate.

### After the upload: the bot

The pipeline ends with a handoff file, attached to the run in `ios-release`:

```json
{
   "app": "6854756786",
   "version": "1.2.0",
   "build": "2027011501",
   "commit": "<sha>",
   "whatToTest": "<the 1.2.0 section of CHANGELOG.md>",
   "internalGroup": "interno",
   "submitExternal": false
}
```

The AppleDeveloperAccount bot works on the App Store Connect website:

1. Wait until the build finishes processing. Report a processing failure back on the run, including Apple's message.
2. Set What to Test. Confirm that `interno` has the build.
3. Only when Miguel asks for it: add the build to the external group and submit it for Beta App Review.
4. Once approved, notify testers. Reply with the final state and a screenshot.

What to Test comes from `CHANGELOG.md`, so its release section must be written for players, not developers. The limit is 4,000
characters, and the release PR check enforces it.

This design doesn't assume the pipeline can start the bot by itself. Until that is known, Miguel passes it the run link.

### Signing options

| | **Default: DiveMac keychain** | Upgrade A: API key for TestFlight only | Upgrade B: API key for signing too |
| --- | --- | --- | --- |
| Signs with | Xcode account and login keychain | The same | Cloud signing with the key |
| Adds | — | Automatic processing check and What to Test | Releases from hosted Macs, without DiveMac |
| Key role | None | App Manager (confirm on first use) | Admin, according to developer reports |
| Risk if leaked | Nothing stored in GitHub to leak | The key can change every app in the account | The key can administer the whole account |
| Weakness | Needs DiveMac on, logged in, and Xcode signed in. The website steps depend on the bot. | One secret to store and rotate | The most powerful secret, near a public repo |

Stay on the default. Consider A if the website steps become the slow part, and B only if DiveMac goes away.

For either upgrade Miguel would create a **team** key in App Store Connect → Users and Access → Integrations, download the `.p8` once, and
store the file, key id and issuer id as secrets in `ios-release`. The role can't be changed afterwards. Fastlane isn't
needed in any option: `xcodebuild` already uploads, and A is a short script.

## 5. Before external testing

External testers are an email-invited group, like the one Miguel already uses for another app. There is no public link. The first
build needs Beta App Review. Apple says later builds *of the same version* may skip a full review. Every release here
has a new version, so expect a review for each release sent outside. Send only chosen releases to that group.

| Needed | Content | Who |
| --- | --- | --- |
| Beta app description | Required. Draft below. | Bot enters it |
| Feedback email | An address testers can see | Miguel chooses it, bot enters it |
| Review contact | Name, phone, email. Entered on the website only, never committed. | Miguel |
| Privacy policy | A public URL, and a link in the app's About screen | Slice 3 writes the page, slice 4 adds the link |
| Sign-in details | None. Mark sign-in as not required. | Bot |
| Review notes | Works offline, no account, unofficial guide | Bot |
| What to Test | From `CHANGELOG.md` | Bot |
| Export compliance | Already answered by `ITSAppUsesNonExemptEncryption = false` | Done |
| External group | Created after the internal group, with email invitations | Bot, after Miguel approves the list |

Tester emails and contact details stay out of this public repo, its issues, and its logs.

**Draft description:** "An unofficial, offline reference for players: conversation answers, event dates, negotiation outcomes and fusion
recipes. No account and no data collection. Not made by or connected with Atlus or Sega."

**Privacy policy:** the app makes no network requests and collects nothing. It stores its settings on the device. The page must say that,
name who is responsible, give a contact address, and mention that TestFlight itself sends Apple and the developer crash and
feedback data. Publish it as `web/public/privacy.html`, **after** the service worker fix in [section 6](#service-worker-fix).

### The P5R name

This is a risk assessment, not legal advice. "P5R" and "Persona 5 Royal" belong to Atlus and Sega. Two rules apply, and TestFlight
builds are expected to follow them too:

- Guideline 4.1(c): an app can't use another developer's brand or product name in its icon or name without approval.
- Guideline 5.2.1: no protected third-party material without permission.

"P5R Cheatsheet" puts the brand in the name. A disclaimer, which the app already has, doesn't change that.

**Recommendation:** choose a neutral name before the first external submission. Mention the game only in the description, as what the guide
is for. Avoid words that belong to the series. The app record name, display name, icon wording and beta text all change.
The bundle id can't change after an upload, but users never see it.

Renaming lowers the risk but doesn't remove it. The guide also quotes game dialogue, and the v1 design left the licences of two data sources
unresolved (`ios/DESIGN.md`, section 8). Settle those before external testing as well.

### App Store release, later

It reuses the same upload. A reviewed TestFlight build is selected for sale, so nothing is rebuilt. It also needs screenshots
for iPhone and iPad, a support URL, the privacy label ("Data Not Collected"), an age rating, a category, and a phased release.
Submission stays manual through the bot, with Miguel's explicit approval. Review here is stricter than for beta, so a name or
content objection is more likely.

## 6. PWA CI and deploys

**Superseded.** The web app, its workflows, and its deploy scripts were removed. This section is the original proposal.

### Pull request checks

| Check | Notes |
| --- | --- |
| `tsc --noEmit` | Passes today |
| `bun test` | No tests exist yet. Start with `guide/` and the built output. |
| Build | Passes today |
| Output check | Runs on `dist/`: all URLs are relative, `version.json` matches `package.json`, `sw.js` has the real build id, and the icons and manifest exist |
| Service worker test | `version.json` is always fetched from the network and never stored |
| Browser smoke test | Served from a subpath like Pages: opens, searches, reloads offline, and offers an update when `version.json` changes |
| Prettier | 63 files fail today. Format code in one commit and exclude `data/`, so audited facts don't get noisy diffs. |

### Service worker fix

`web/public/sw.js` saves the response of **every** page navigation as the offline copy of the app. Opening any other page on the
same site, such as `privacy.html`, a preview in a subfolder, or an error page, would replace the offline app with that page.
Save only successful responses for the app's own URL. This must ship before the privacy page or any preview exists.

### Previews

Every PR uploads `dist/` as an artifact. That needs no secrets and works for forks.

Hosted previews must not live under the production sites. Besides the bug above, production's service worker controls every subfolder.
Use a separate bucket and CloudFront distribution with a path per PR, for branches of this repo only. The role can write only to that
bucket, and the files expire after 14 days. Previews use a `web-preview` environment with approval, like the other deploys. Miguel can
drop that approval later ([section 9](#9-decisions-for-miguel)).

### Production

One build, two destinations:

1. The release builds `dist/` once from the tagged commit and keeps it as an artifact.
2. `github-pages` and `web-aws` each wait for Miguel, then deploy that same artifact.
3. Before deploying, each job reads the live `version.json` and stops if it is newer. This protects against approving an old release late.
4. Afterwards, each job waits until the live `version.json` shows the new version and build id.

| Target | Change from today |
| --- | --- |
| GitHub Pages | The official Pages deployment replaces the `gh-pages` branch. Miguel switches Settings → Pages → Source to "GitHub Actions". The URL stays the same. Keep the branch until two releases have worked. |
| S3 + CloudFront | The job signs in with GitHub OIDC, so no AWS keys are stored. The role trusts only this repo's `web-aws` environment and can only write that bucket and invalidate that distribution. |

`deploy-aws.sh` needs three changes. It must accept environment credentials as well as a profile, and still check the account id. It must
upload hashed files first, then the entry points with `version.json` last, then delete old files. And it must stop marking `icons/`
as immutable for a year, because those names aren't hashed and a changed icon would never reach returning visitors.

**Version rule.** A production deploy always has a new version, because it only comes from a release. CLAUDE.md says reusing a version tells
nobody to refresh. In fact `useVersionCheck` also compares the build id, so a same-version redeploy does show the
update prompt. Keep the rule anyway, since a visible version is useful for support, and correct the explanation in CLAUDE.md.

**Rollback.** Release a new patch version from the reverted code. Redeploying an old version is blocked by step 3.

`bun run publish` and `bun run deploy:aws` keep working until the automated release has succeeded once for each target. Then remove
`publish`, `publish:same`, the `gh-pages` dependency, and local production deploys.

## 7. Releases and repo operations

### Release flow

**The web deploys in the original text below are superseded.** The current flow is iOS only: `bun run release:prepare` bumps `ios/Config/Version.xcconfig`, and `release.yml` tags `vX.Y.Z` and calls TestFlight. There is no Pages or S3 job.

```bash
bun run release:prepare minor     # on a branch: bumps both versions, opens a CHANGELOG section to fill in
```

That becomes a normal pull request. When it merges and CI passes, `release.yml` sees a version without a tag, creates `vX.Y.Z` and the GitHub
Release, and starts the three approval-gated deploys. Merges that don't change the version release nothing.

- Both apps always get the same version. `1.2.0` is the first shared one, above iOS `1.0.0` and PWA `1.1.2`. **Superseded:** `1.2.0` is the iOS version only.
- Miguel approves each target separately and can skip one. Skipping TestFlight for a web-only fix leaves a gap in the iOS versions, which is fine. **Superseded:** the only release target is TestFlight.
- If one target fails, rerun only that job. The others aren't affected.

| Tool | Decision |
| --- | --- |
| Changesets | No. It is built for publishing many packages with separate versions. |
| release-please | No. Its PRs, opened with the default token, don't trigger the required checks, so it would need another bot credential. |
| **Conventional PR titles + small script** | Yes. Squash merge with titles like `feat(ios): …`, `fix(data): …`, `chore(web): …`. The script drafts the changelog from them, and a person rewrites it for players. |

### Branch protection

There is none today. Add one ruleset for `main`:

- Pull request required, squash only, no force pushes or deletion.
- Zero required approvals. Miguel is the only maintainer and can't approve his own PRs.
- One required check, `required`, from `ci.yml`. That job runs always and passes only if every needed job passed or was skipped on purpose.
  Requiring path-filtered workflows directly would leave unrelated PRs waiting forever.
- Miguel may bypass on pull requests only.
- A second ruleset protects `v*` and `ios-build/*` tags from being moved or deleted.

### Workflows

| File | Runs on | Does |
| --- | --- | --- |
| `ci.yml` | PRs, `main` | Detects changed areas, calls the three below, reports `required` |
| `data.yml`, `ios.yml`, `web.yml` | called by `ci.yml` | Checks for one area each |
| `release.yml` | after CI passes on `main` | Tag, GitHub Release, and calls the two below |
| `deploy-web.yml`, `deploy-testflight.yml` | called by `release.yml`, or by hand | Approval-gated deploys |
| `retry-unstarted.yml` | after a failed CI run | Reruns jobs that never got a runner |

Workflow tokens stay read-only, and single jobs ask for more when needed. Never use `pull_request_target` to run PR code. Pin actions to commit SHAs.
The current actions also show a Node 20 deprecation warning and need updating.

### What an approval does and doesn't protect

Environment approvals stop a bad merge or a leaked workflow token from deploying. They don't stop anyone signed in to GitHub **as Miguel**,
and that includes agents that use his credentials. To make the approval truly his, agents need their own GitHub account or app with write
access and no reviewer rights. Turn off administrator bypass on all production environments. Leave "prevent self-review" off,
because Miguel starts and approves his own releases.

### Secrets and settings

The repo has no Actions secrets today. After this plan:

| Item | Where | Secret |
| --- | --- | --- |
| `IOS_RELEASE_TOKEN`: fine-grained token, `ios-release` only, Actions read and write | `testflight` environment | **Yes.** Expires within a year. |
| Runner registration | DiveMac, used once | Yes, expires by itself |
| Signing identities, Xcode account | DiveMac login keychain | Yes, never leave the Mac |
| AWS role ARNs for production and preview | Environment variables | No. Access comes from OIDC. |
| AWS account id, bucket, distribution id, Apple team and app ids | Repo, already public | No |
| App Store Connect API key | Nowhere | Only with an upgrade from section 4 |

Turn on secret scanning with push protection and Dependabot security updates. Both are off today.

### Dependencies

Use **Dependabot**, monthly and grouped, for GitHub Actions and Bun. Renovate is more flexible, but it is another app with write access and
this repo has few dependencies. Pin the Bun version and replace `@types/bun: latest`. Update XcodeGen by hand.
Nothing merges automatically.

### Crashes and analytics

Use Xcode Organizer and TestFlight feedback. They cover crashes, hangs and tester screenshots, and cost nothing. Don't add a third-party SDK:
the app makes no network requests, and that promise is worth more than usage charts. Consider MetricKit only if Organizer
misses a real problem. The PWA also gets no analytics.

## 8. Migration plan

Five slices. Slice 1 goes first, alone. Slices 2, 3 and 4 run in parallel. Slice 5 comes last.

```mermaid
flowchart LR
  S1[1 Layout] --> S2[2 Data]
  S1 --> S3[3 PWA]
  S1 --> S4[4 iOS]
  S2 --> S5[5 Release]
  S3 --> S5
  S4 --> S5
```

| Slice | Needs a Mac | Needs Miguel |
| --- | --- | --- |
| 1 Layout and CI frame | Hosted only | No |
| 2 Data | No | No |
| 3 PWA | No | AWS roles; the Pages switch at cutover |
| 4 iOS CI and TestFlight | **DiveMac**, GUI session | Private repo, runner, token, `testflight` environment |
| 5 Release and protection | No | Ruleset, environments, first approvals |

### Slice 1: layout and CI frame

- **Owns:** every move in section 1, root `package.json`, `bun.lock`, and all import paths. Creates `Version.xcconfig`, splits CI into `ci.yml`,
  `data.yml`, `ios.yml` and `web.yml`, and updates README and CLAUDE.md.
- **Doesn't** change facts, features, or versions. Moves and edits go in separate commits so history follows the files. No formatting here.
- **Done when:** type-check, validators and the iOS export check pass, and the exported files are unchanged. `dist/` has the same files, and the browser smoke
  test passes from a subpath. `swift test` and the iOS build pass. The old publish commands still build the right output.
- **If it fails:** revert the one PR. Nothing is deployed.

### Slice 2: canonical data

- **Owns:** `data/**`, `guide/**`, `scripts/export-ios-data.ts`, `scripts/validate-*`, `data.yml`.
- **Does:** converts the four TS files and the roster to JSON, adds schemas and `guide` tests.
- **Done when:** the three exported iOS files are byte-identical, and a deliberately broken record fails each check.

### Slice 3: PWA checks and deploys

**Superseded.** The PWA was removed after this slice. Do not treat its jobs as required checks.

- **Owns:** `web/**`, `scripts/deploy-aws.sh`, `web.yml`, `deploy-web.yml`.
- **Does:** the service worker fix first, then checks, tests, formatting, the privacy page, previews, and production jobs.
- **Done when:** the offline copy survives visiting another page on the same site, and each PR has a downloadable build. If Miguel chose hosted previews,
  one deploys and updates an installed copy. The production job has run everything up to the approval.

### Slice 4: iOS checks and TestFlight

- **Owns:** `ios/**` except the exported JSON, `ios.yml`, `deploy-testflight.yml`, `retry-unstarted.yml`, and the private `ios-release` repo.
- **Starts with the signing proof:** an archive-only job on the DiveMac runner. Linux and hosted work continues while Miguel sets up the runner.
- **Done when:** PR checks run as in section 3, and the runner has archived a signed build without anyone touching the Mac. The workflow refuses a branch, a tag that
  isn't on `main`, and a mismatched version. Nothing is uploaded in this slice.

### Slice 5: release and protection

- **Owns:** `release.yml`, `ci.yml`, root `package.json`, `scripts/bump-version.ts` and the release scripts, `CHANGELOG.md`, `dependabot.yml`, README, CLAUDE.md.
- **Does:** the release flow, rulesets and repo settings, then ships `1.2.0` as the real test.
- **Done when:** both sites serve `1.2.0`, an installed PWA offers the update, and the new build is ready in TestFlight for `interno`. Then it removes the
  old publish commands. **Superseded:** the web half of this done-when is not a goal. `1.2.0` is the iOS version, and the PWA scripts are already gone. TestFlight for `interno` still waits for Miguel to approve a run. The ruleset script is `scripts/branch-protection.sh` and is not applied by the pull request.

**Shared files.** Slices 2, 3 and 4 don't edit root `package.json`, `ci.yml`, README or CLAUDE.md. They list needed changes in their PR, and slice 5 applies them.
If a slice needs a new dependency, it goes in its own workspace's `package.json`. `bun.lock` is then the one file slices 2 and 3 may both
touch. The later PR regenerates it after rebasing.

**While this runs,** hold data edits during slice 1, which is a short window. After that they go in `data/`. Production keeps the manual commands until slice 5.

## 9. Decisions for Miguel

| # | Decision | Needed by | Recommendation |
| --- | --- | --- | --- |
| 1 | Register the DiveMac runner on a private `ios-release` repo, not here | Slice 4 | Yes. This repo is public. |
| 2 | Keep DiveMac logged in, awake on power, with the login keychain unlocked | Slice 4 | Yes, with the screen locked |
| 3 | A neutral app name, and the data source licences | Before external testing | Rename before the first Beta App Review |
| 4 | Feedback email, review contact, and the person named in the privacy policy | Before external testing | A dedicated address |
| 5 | Keep both PWA hosts | Slice 3 | Yes for now. Each installed PWA updates only from its own host. |
| 6 | Hosted PR previews on a separate AWS distribution, and whether they need approval | Slice 3 | Start with artifacts. Add hosted previews if they are missed. |
| 7 | A separate GitHub identity for agents | Slice 5 | Yes. Otherwise an agent can approve a deploy. |
| 8 | Shared version `1.2.0` | Slice 5 | Yes |
| 9 | How the bot receives the handoff | After the first release | Miguel passes the run link until an automatic route is proven |

## 10. Evidence

Checked on 2027-01-02 against `806e9fa`, unless noted.

| Claim | How it was checked |
| --- | --- |
| Type-check, `validate-data.ts`, `validate-negotiations.py`, export check and build pass | Ran them in a scratch copy on Linux with Bun 1.5.0 |
| GuideKit: 41 tests on Linux in 24 s; about 140 format findings in 31 files | Ran `swift test` and `swift format lint` in the `swift:6.2` container |
| PWA builds from `web/` with facts in `data/` | Scratch copy, discarded. It didn't include the `guide/` package split or workspaces. |
| Runner waits, run times, failure causes | GitHub's job records and the logs of all 16 failed `launch` jobs |
| Repo is public, with no ruleset, secrets or runners; Pages uses the `gh-pages` branch | GitHub API |
| Icons cached as immutable; both hosts serve 1.1.2 with different build ids | Live responses from both sites |
| TestFlight upload method and its traps | Records of the uploads on DiveMac, 2026-12-06 to 2027-01-01 |
| LaunchAgent location, `SessionCreate`, custom template | `actions/runner` source |
| Runner safety, free hosted runners, environment rules, OIDC | GitHub docs: [secure use](https://docs.github.com/en/actions/reference/security/secure-use), [billing](https://docs.github.com/en/billing/concepts/product-billing/github-actions), [environments](https://docs.github.com/en/actions/reference/workflows-and-actions/deployments-and-environments), [OIDC](https://docs.github.com/en/actions/reference/security/oidc) |
| Hosted `xcode-27` image | [GitHub changelog, 2026-10-15](https://blog.github.com/changelog/2026-10-15-xcode-27-runner-image-generally-available/) |
| External testing and review rules | Apple: [external testers](https://developer.apple.com/help/app-store-connect/test-a-beta-version/invite-external-testers/), [test information](https://developer.apple.com/help/app-store-connect/test-a-beta-version/provide-test-information/), [review guidelines](https://developer.apple.com/app-store/review/guidelines/) |
| Xcode Cloud hours and price | [Apple](https://developer.apple.com/xcode-cloud/) |

**Not verified:**

- Signing from the runner's LaunchAgent. Slice 4 starts with it.
- How long the hosted `xcode-27` image makes jobs wait.
- The iOS 27 SDK deadline of April 2027. Only third-party sites were found. Check Apple's upcoming requirements page.
- Which API key roles are enough. This matters only for the upgrades, and comes from developer reports.
- How the AppleDeveloperAccount bot is started and what it can read.
- Whether both privacy policy and feedback email block a beta submission on the website. Apple's help marks only the description as
  required. Provide all three.
