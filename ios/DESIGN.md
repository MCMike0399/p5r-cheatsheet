# P5R Guide for iOS: design

This file records the v1 screen design. The app is implemented under `ios/`. The web app this design was compared with was removed from the repository on 2027-01-01. Delivery is the iOS release flow in the root README. `docs/ARCHITECTURE-IOS-FIRST.md` is historical where it still describes the PWA.

Status: the screens below shipped. The "nothing implemented" line is out of date.
Based on the web app at commit `36e8b69` (v1.1.2).

A fully native SwiftUI version of the Persona 5 Royal cheatsheet, shipped through TestFlight. It works with no
network, shows the same game facts as the PWA, and gets them from the same files in this repo.

**The design in brief**

| Topic | Choice |
| --- | --- |
| Scope | Everything a PWA user can look up ships in v1. Web plumbing (service worker, update banner) does not. |
| Data | `src/data` stays the only place facts are edited. A Bun script exports it to JSON committed under `ios/`. |
| Fusion | The export contains every recipe, already computed. There is no Swift copy of the fusion engine. |
| User state | One `UserDefaults` value, the matching-arcana toggle. No SwiftData in v1. |
| App | SwiftUI, Swift 6, iOS 18.0+, iPhone and iPad, no third-party runtime dependencies |
| Project | XcodeGen `project.yml` plus one local Swift package, `GuideKit` |
| Work | Slice 0 (scaffold), then four slices that can run at the same time |

**Contents:** [1 Parity](#1-feature-parity) · [2 Data](#2-data) · [3 Architecture](#3-architecture) ·
[4 Project](#4-project-layout) · [5 Visual design](#5-visual-design) · [6 Build and verify](#6-build-and-verification) ·
[7 Work plan](#7-work-plan) · [8 Decisions for Miguel](#8-decisions-for-miguel) · [9 Evidence](#9-evidence)

## 1. Feature parity

### Screens and features

| PWA feature | PWA source | iOS v1 |
| --- | --- | --- |
| **Home**: title, search prompt, quick links with counts, tips | `home/HomeScreen` | Yes. Home holds global search, the Extras links and About. The tab bar replaces the other quick links. |
| **Global search**: 2+ characters, 150 ms debounce, highlighted matches, counts per category | `AppContent`, `useSearch`, `DataContext` | Yes, with the changes [listed below](#where-ios-differs-on-purpose) |
| **Confidants**: grid of 20 with initials and arcana | `confidants/ConfidantGrid`, `ConfidantCard` | Yes |
| **Confidant detail**: 217 ranks, 996 prompts, 2,615 choices, starred best answer, both point values, branch tags, "Varies" badge, legend, expand/collapse | `ConfidantView`, `ConfidantRank`, `ConfidantResponse` | Yes |
| **That confidant's outings**, below the ranks, with a jump link | `ConfidantView` | Yes. Four confidants have none (Morgana, Sojiro, Maruki, Yoshida), so the section is hidden for them. |
| **Matching-arcana toggle**, remembered and shared across screens | `ui/ArcanaToggle`, `usePersistedState` | Yes |
| **Outings**: 106 records, calendar and by-confidant views, six kind filters, reply-immediately tip | `outings/OutingsScreen` | Yes |
| **Outing card**: dates, invite date, place, time, guests, gift, rewards, requirements, notes, payouts to other confidants, "Best answers only", "Unverified" | `outings/OutingCard` | Yes, every field |
| **Jazz Club**: 7 drink effects, 22 Sunday skills, 4 Futaba boosts | `outings/JazzClub` | Yes |
| **Negotiations**: 270 questions, 4 personalities, 117 shadows, personality and shadow filters, uncertain outcomes marked `?` | `negotiations/*` | Yes |
| **Fusion**: 232 personas, name and arcana search, arcana filter, recipes, drill into ingredients and back out | `fusion/*` | Yes. Navigation push and pop replaces the breadcrumb. |
| **Crosswords**: 38 answers in fixed order, with a filter | `misc/CrosswordList` | Yes, in Extras |
| **Darts**: 8 lines | `misc/DartsList` | Yes, in Extras |
| **Justine & Caroline outings**: 13 records | `misc/TwinOutingsList` | Yes, in Extras |
| **Desktop sidebar and shortcuts** | `layout/SideNav`, `AppContent` | iPad sidebar from the system; ⌘K for search and ⌘1–⌘5 for tabs |
| **Version label** | `HomeScreen`, `SideNav` | Yes, in About |
| **Offline use** | `public/sw.js` | Built in; all data is in the app |
| **Update banner, version polling, install steps, web splash** | `useVersionCheck`, `UpdateBanner`, `public/` | No. TestFlight and the App Store deliver updates. |

`src/APITester.tsx` and `/api/hello` are unused template code. The Strength fusion requests (`wardenRequests.json`)
are loaded, but the PWA never shows them. Neither is part of parity.

### Where iOS differs on purpose

Each difference fixes something found while reading or running the PWA. Nothing else should differ.

| PWA today | iOS |
| --- | --- |
| Prompts start collapsed, and 851 of 996 are titled only "Response 3" and so on, so finding an answer means opening each one. | Ranks collapse. Opening a rank shows every answer in it. |
| Search compares apostrophes literally. `don't` finds 152 strings, and `don’t`, which the iOS keyboard types by default, finds 31. | Both find all 183. Accents are ignored too, so `arsene` finds Arsène (0 results today). |
| Search also matches outcome codes and labels. `good` returns all 270 negotiations. | Search covers game text only: no outcome codes, `+3` values or "Response 3" labels. |
| Home says search finds personas, but global search skips them. It also skips arcana, darts, twin outings and the Jazz Club. | Global search covers all of them. |
| Choosing a personality hides questions with no GOOD answer for it (5 to 8 of 270). Those are where a player most needs the OK answer. | Choosing a personality shows only that column. It never hides a question. |
| With the toggle off, a choice whose base value is unknown shows the *boosted* value unmarked (7 rank choices, 65 outing choices). | Shows the known value labelled "with match only". Ranking of best answers is unchanged. |
| With the toggle on, 16 outing choices with only a base value show no points. | Shows the known value labelled "without match only". |
| Only the 24 easiest recipes of up to 637 are listed. | Lists all of them, easiest first. |
| DLC personas say "cannot be fused". Royal does allow it once the DLC is installed; our engine leaves DLC results out. | Says "DLC persona. Fusion recipes aren't covered in this guide." |

### After v1

Add these when someone asks: current-rank tracking per confidant, favourites, Strength fusion requests, a forward
"A + B = ?" calculator, widgets, iCloud sync.

## 2. Data

### One source, exported

```text
src/data/**  ──►  scripts/export-ios-data.ts  ──►  ios/GuideKit/Sources/GuideKit/Resources/guide.json   (0.7 MB)
src/utils/*       (reuses loadData, parseChoice,     .../Resources/fusion.json                          (0.2 MB)
src/fusion/*       fusionEngine, bestIndices)        ios/GuideKit/Tests/GuideKitTests/Fixtures/expected.json
```

The output is **committed**, so a Mac can build the app without Bun and a data edit shows up in review.

```bash
bun run ios:data          # regenerate
bun run ios:data --check  # rewrite nothing; exit 1 if a committed file is stale
```

The script calls the PWA's own loader, parser and fusion engine. It must be deterministic: no timestamps, a fixed
key order, and one record per line or finer in `guide.json` so diffs stay readable.

| Alternative | Why not |
| --- | --- |
| Copy the raw JSON and parse it in Swift | Repeats `"Choice text +3(ROMANCE)"` parsing, a known source of bugs here, in a second language |
| Generate Swift source | Thousands of literals slow down compilation, and the diff is no easier to review |
| Download data at launch | Adds a server, a cache and failure states to an app whose selling point is working offline |

### What the exporter changes

It normalises formats and never changes facts. On anything unexpected it **fails** and names the record.

| Raw | Exported |
| --- | --- |
| `"I think so. +2(ROMANCE)"` plus `wo[i]` | `{text, withMatch, withoutMatch, tag}` through `parseChoice` |
| Outing `w` / `wo` / `also` / `alsoWo` | The same choice shape, plus `guests: [{confidant, withMatch, withoutMatch}]` |
| `"GOOD🎶"`, `"OK💦"`, `"BAD💢"`, `"-"` | `good`, `ok`, `bad`, `unknown` |
| Confidants linked by display name | Linked by a stable slug, such as `ann-takamaki`. An unknown name is an error. |
| Confidant and negotiation ids based on array position | A slug, and `neg-` plus 10 hex digits of the question's SHA-256. A duplicate is an error. |
| Fusion chart, special recipes, treasure shifts | One finished recipe list per persona |
| `null`, or a missing optional | Key left out |

Fields nothing reads on iOS stay out: `sources`, an outing's `arcana` (the confidant has it) and the persona `max` flag.

### Fusion is a lookup table

There are 24,654 recipes in total. As pairs of persona indices they take 223 KB, or 67 KB compressed. Porting the
400-line engine would mean two implementations of the treasure, DLC and rank rules to keep in step. The table also
supports a later forward calculator: it gives the engine's exact answer for all 26,796 persona pairs.

The PWA's "easiest first" order lives inside `FusionGraph.tsx`. Slice 0 moves it to `src/fusion/sortRecipes.ts`, and
both the PWA and the exporter use it.

### Swift types

These compile under Swift 6 and decode the full export ([evidence](#9-evidence)). They live in
`GuideKit/Sources/GuideKit/Models.swift`.

```swift
import Foundation

public struct Guide: Decodable, Sendable {
   public let schemaVersion: Int
   public let confidants: [Confidant]
   public let outings: [Outing]
   public let negotiations: [Negotiation]
   public let crosswords: [Crossword]
   public let darts: [DartsAnswer]
   public let twinOutings: [TwinOuting]
   public let jazzClub: JazzClub
   public let personas: [Persona]
}

public struct Confidant: Decodable, Identifiable, Hashable, Sendable {
   public struct ID: RawRepresentable, Codable, Hashable, Sendable {
      public let rawValue: String
      public init(rawValue: String) { self.rawValue = rawValue }
   }
   public let id: ID
   public let name: String
   public let shortName: String
   public let arcana: Arcana
   public let ranks: [Rank]
}

public struct Rank: Decodable, Identifiable, Hashable, Sendable {
   /// Unique within one confidant; the exporter checks this.
   public var id: String { title }
   public let title: String
   public let prompts: [Prompt]
}

/// One question and its answers. Rank conversations and outings share this type.
public struct Prompt: Decodable, Hashable, Sendable {
   public let speaker: String?
   public let title: String?
   public let choices: [Choice]
}

public struct Choice: Decodable, Hashable, Sendable {
   /// Position in the in-game menu, where documented.
   public let number: Int?
   public let text: String
   /// Points with a matching-arcana Persona equipped. `nil` means unknown, not zero.
   public let withMatch: Int?
   /// Points without one. `nil` means unknown, not zero.
   public let withoutMatch: Int?
   /// Branch marker such as "ROMANCE" or "REPEATS QUESTION".
   public let tag: String?
   public let guests: [GuestPayout]?
}

/// What this answer also gives another confidant in the scene.
public struct GuestPayout: Decodable, Hashable, Sendable {
   public let confidant: Confidant.ID
   public let withMatch: Int
   public let withoutMatch: Int?
}

public struct Outing: Decodable, Identifiable, Hashable, Sendable {
   public enum Kind: String, Decodable, CaseIterable, Sendable {
      case invitation, outing, study, movie, leblanc, trip
   }
   public let id: String
   public let confidant: Confidant.ID
   public let kind: Kind
   public let title: String
   public let location: String?
   public let date: GameDate?
   public let invitedOn: GameDate?
   public let time: String?
   public let guests: [Confidant.ID]?
   public let requires: [String]?
   public let rewards: [String]?
   public let gift: String?
   public let note: String?
   /// Only the scoring answers are documented. Must be visible in the UI.
   public let partial: Bool?
   /// No source corroborates this record. Must be visible in the UI.
   public let unverified: Bool?
   public let prompts: [Prompt]
}

/// A month and day in the game's April-to-March school year, so January sorts after December.
public struct GameDate: Decodable, Hashable, Comparable, Sendable {
   public let month: Int
   public let day: Int

   public init(from decoder: any Decoder) throws {
      let container = try decoder.singleValueContainer()
      let parts = try container.decode(String.self).split(separator: "/").compactMap { Int($0) }
      guard parts.count == 2, (1...12).contains(parts[0]), (1...31).contains(parts[1]) else {
         throw DecodingError.dataCorruptedError(in: container, debugDescription: "Expected M/D")
      }
      (month, day) = (parts[0], parts[1])
   }

   private var order: Int { (month >= 4 ? month - 4 : month + 8) * 100 + day }
   public static func < (a: Self, b: Self) -> Bool { a.order < b.order }
}

public enum Personality: String, Decodable, CaseIterable, Sendable { case gloomy, irritable, timid, upbeat }
public enum Outcome: String, Decodable, Sendable { case good, ok, bad, unknown }

public struct Negotiation: Decodable, Identifiable, Hashable, Sendable {
   public struct Answer: Decodable, Hashable, Sendable {
      public let text: String
      private let gloomy, irritable, timid, upbeat: Outcome
      private let unconfirmed: Set<Personality>?

      /// The only way to read an outcome, so a caller always receives its certainty with it.
      public subscript(personality: Personality) -> (outcome: Outcome, isUnconfirmed: Bool) {
         let outcome = switch personality {
         case .gloomy: gloomy
         case .irritable: irritable
         case .timid: timid
         case .upbeat: upbeat
         }
         return (outcome, unconfirmed?.contains(personality) ?? false)
      }
   }
   public let id: String
   public let question: String
   public let shadows: [String]
   public let answers: [Answer]
}

public struct Crossword: Decodable, Hashable, Sendable {
   /// Position in the fixed in-game order.
   public let number: Int
   public let clue, answer: String
}

public struct DartsAnswer: Decodable, Hashable, Sendable { public let character, encouragement: String }

public struct TwinOuting: Decodable, Hashable, Sendable {
   public let location, availableDate, requirements: String
   public let rewards: [String]
}

public struct JazzClub: Decodable, Hashable, Sendable {
   public struct Drink: Decodable, Hashable, Sendable { public let day, effect: String }
   public struct Skill: Decodable, Hashable, Sendable { public let date: GameDate; public let skill: String }
   public let drinks: [Drink]
   public let skills: [Skill]
   public let futaba: [String]
}

public enum Arcana: String, Decodable, CaseIterable, Sendable {
   case fool = "Fool", magician = "Magician", priestess = "Priestess", empress = "Empress", emperor = "Emperor"
   case hierophant = "Hierophant", lovers = "Lovers", chariot = "Chariot", justice = "Justice", hermit = "Hermit"
   case fortune = "Fortune", strength = "Strength", hangedMan = "Hanged Man", death = "Death"
   case temperance = "Temperance", devil = "Devil", tower = "Tower", star = "Star", moon = "Moon", sun = "Sun"
   case judgement = "Judgement", councillor = "Councillor", faith = "Faith", world = "World"
}

public struct Persona: Decodable, Identifiable, Hashable, Sendable {
   public enum Obtain: String, Decodable, Sendable { case fuse, special, treasure, dlc }
   public var id: String { name }
   public let name: String
   public let arcana: Arcana
   public let level: Int
   public let obtain: Obtain
}

/// `recipes[i]` lists the ways to make `guide.personas[i]`, easiest first. Each number is an index into `guide.personas`.
struct FusionTable: Decodable, Sendable {
   let schemaVersion: Int
   let recipes: [[[Int]]]
}
```

### Scoring rules in Swift

Ranking depends on the toggle, so it runs in the app. It is short, and the exporter writes the PWA's own result for
every prompt to `expected.json`, which the Swift tests must match. `Scoring.swift`:

```swift
public enum PointsReading: Equatable, Sendable {
   case exact(Int)
   /// The value for the current toggle position is unknown; this is the other one. Label it as such.
   case otherColumnOnly(Int)
   case unknown
}

public extension Choice {
   func reading(arcanaMatch: Bool) -> PointsReading {
      let (wanted, other) = arcanaMatch ? (withMatch, withoutMatch) : (withoutMatch, withMatch)
      if let wanted { return .exact(wanted) }
      if let other { return .otherColumnOnly(other) }
      return .unknown
   }

   /// Value used for ranking. Mirrors `pointsFor` in src/utils/choice.ts, including its one-way fallback.
   private func rankingPoints(arcanaMatch: Bool) -> Int? {
      arcanaMatch ? withMatch : withoutMatch ?? withMatch
   }

   fileprivate static func scored(_ choices: [Choice], _ arcanaMatch: Bool) -> [(index: Int, points: Int)] {
      choices.enumerated().compactMap { index, choice in
         choice.rankingPoints(arcanaMatch: arcanaMatch).map { (index, $0) }
      }
   }
}

public extension [Choice] {
   /// Empty when every answer ties or none scores, because a star there would be noise.
   func bestIndices(arcanaMatch: Bool) -> Set<Int> {
      let scored = Choice.scored(self, arcanaMatch)
      guard scored.count >= 2, let best = scored.map(\.points).max(), best > 0,
         !scored.allSatisfy({ $0.points == best })
      else { return [] }
      return Set(scored.filter { $0.points == best }.map(\.index))
   }

   /// True when the toggle changes which answer is best (24 of the 996 rank prompts).
   var bestVaries: Bool {
      guard contains(where: { $0.withoutMatch != nil }) else { return false }
      let (with, without) = (bestIndices(arcanaMatch: true), bestIndices(arcanaMatch: false))
      return !with.isEmpty && !without.isEmpty && with != without
   }
}
```

Guest payouts read their own two values. With the toggle off and `withoutMatch` missing, show `?`, never the boosted
number (12 payouts).

### User state

| State | Storage | Notes |
| --- | --- | --- |
| Matching-arcana toggle | `@AppStorage("p5r.arcanaMatch")`, default `true` | Same key and default as the PWA. The PWA's saved value can't be carried over: it sits in Safari's storage. |
| Selected tab | `@SceneStorage` | Restored by the system per window |
| Filters, search text, open ranks | `@State` in the owning screen | Reset on relaunch, as in the PWA |

**Why no SwiftData:** there are no user-created records. Add it when rank tracking or favourites arrive. The stable ids
above are what those records should reference.

## 3. Architecture

### Deployment target: iOS 18.0

- iOS 18 runs on the same iPhones as iOS 17 (XR and XS onward), so choosing 17 would reach no further model.
- It introduced the `Tab` builder and `.sidebarAdaptable`, which give the iPhone tab bar and iPad sidebar from one
  declaration.
- Requiring iOS 26 would drop the XR and XS for appearance alone.

Build with **Xcode 26 or later**. Apple has rejected uploads built with older SDKs
[since 28 April 2026](https://developer.apple.com/news/upcoming-requirements/). With that SDK, system bars use Liquid
Glass on iOS 26+ and the classic look on iOS 18. Test both, and don't use the `UIDesignRequiresCompatibility` opt-out:
Xcode 27 reportedly ignores it.

### Structure

```text
P5RGuideApp
└── RootView: loads GuideLibrary once, then injects it through the environment
    └── TabView (.sidebarAdaptable), one NavigationStack per tab
        ├── Home         global search · Extras (Crosswords, Darts, Justine & Caroline) · tips · About
        ├── Confidants   grid ─► detail (ranks, then outings)
        ├── Outings      Calendar | By confidant | Jazz Club
        ├── Negotiate    question list, filtered in place
        └── Fusion       persona list ─► persona ─► ingredient ─► …
```

- **`GuideKit`** is a local Swift package using only Foundation: models, loading, scoring and search. It has no UI, so
  its tests also run on Linux.
- **`GuideLibrary`** is an immutable `Sendable` struct holding the decoded data and its lookups: confidant by id, outings
  by confidant, persona by name, recipes by persona. Views read it. No view model wraps it.
- **Loading** happens off the main actor, once. If the bundled files don't decode, the app traps. The user can't recover
  from that, and the tests decode the same files.
- **View state** stays in the view that owns it. Swift 6 strict concurrency is on from the first commit.

### Tabs

The PWA has six tabs; an iPhone tab bar shows five before adding "More". Two layouts were compared for a player who is
mid-negotiation, holding a controller, and needs one shadow's answers.

| | A: Search tab replaces Home | **B: Home stays, Misc moves into it (chosen)** |
| --- | --- | --- |
| Find a shadow | Open Search, tap the field, type | Negotiate has its own search field: tap, type. No tab change. |
| Find a crossword answer | Hidden behind an empty Search screen | Listed on the launch screen |
| Familiar to PWA users | Launch screen disappears | Same names and order |
| Cost | System search placement for free | Global search is one tab away from the other tabs |

### Navigation

Every destination is a value, so search and cross-links can open anything without importing another feature's views.

```swift
enum Route: Hashable {
   /// `rank` opens that rank and scrolls to it; `query` highlights matches.
   case confidant(Confidant.ID, rank: Rank.ID?, query: String?)
   case outing(Outing.ID, query: String?)
   case negotiation(Negotiation.ID, query: String?)
   case persona(Persona.ID)
   case crosswords(query: String?)
   case darts, twinOutings, jazzClub, about
}
```

`RouteView` maps each case to a screen. Each stack registers it once with `navigationDestination(for: Route.self)`.
A route pushes onto the current tab's stack, so Back returns to the search results.

### Search

| Part | Behaviour |
| --- | --- |
| Folding | Lowercase, drop accents, straighten quotes, `…` to `...`. Applied to both the query and the text. |
| Threshold | 2+ characters after trimming |
| Timing | `.task(id: query)` waits 150 ms, then searches. Typing cancels the previous task. |
| Global fields | Confidant name, arcana, rank title, choice text, tag · outing title, place, date, gift, note, guests, rewards, requirements, prompt, choices · question, shadows, answers · persona name, arcana · clue, answer · darts · twin outings · Jazz Club skills |
| Results | Grouped by category with counts. Title matches come first, then data order. Each group shows 5, then "Show all". |
| A result row | Title, the matching line with the match highlighted, and a push to the exact record |
| Local search | Negotiate, Fusion and Crosswords use `.searchable` to filter their own list with the same matcher |

Text is folded once when the library loads. Folding all 2,615 rank answers took 36 ms and scanning them 1.4 ms in a Linux
prototype, so no search framework or database is needed.

### Offline, privacy and dependencies

- The app makes **no network requests**. Links in About open in Safari.
- Data changes ship as new builds.
- `PrivacyInfo.xcprivacy` declares no tracking, no collected data, and `UserDefaults` access with reason `CA92.1`.
- **No third-party runtime dependencies.** XcodeGen is a build tool and isn't part of the app.

## 4. Project layout

```text
package.json                       + "ios:data" script
scripts/export-ios-data.ts         data exporter
src/fusion/sortRecipes.ts          shared recipe order, moved out of FusionGraph.tsx
ios/
├── DESIGN.md
├── README.md                      build and release steps (from section 6)
├── project.yml                    XcodeGen spec
├── .gitignore                     *.xcodeproj, App/Info.plist, Config/Local.xcconfig, build/, .build/
├── Config/                        App.xcconfig (bundle id), ExportOptions.plist (upload settings)
├── Design/AppIcon.svg             icon source
├── GuideKit/
│   ├── Package.swift
│   ├── Sources/GuideKit/          Models, Scoring, GuideLibrary, TextFold, Search/, Resources/
│   └── Tests/GuideKitTests/       + Fixtures/expected.json
├── App/
│   ├── P5RGuideApp.swift · RootView.swift · Route.swift · RouteView.swift
│   ├── Assets.xcassets · PrivacyInfo.xcprivacy
│   ├── DesignSystem/              colours, type, shapes, shared rows and chips
│   └── Features/
│       └── Confidants/ · Outings/ · Negotiations/ · Fusion/ · Home/ · Extras/
└── UITests/                       one file per slice
```

XcodeGen includes files by folder, so adding a Swift file never touches the project definition. The generated
`P5RGuide.xcodeproj` is ignored by git, so it can't cause merge conflicts.

`ios/project.yml` (generates without warnings on XcodeGen 2.49.1):

```yaml
name: P5RGuide
options:
  minimumXcodeGenVersion: 2.45.1
  deploymentTarget:
    iOS: "18.0"
configFiles:
  Debug: Config/App.xcconfig
  Release: Config/App.xcconfig
settings:
  base:
    SWIFT_VERSION: "6.0"
    MARKETING_VERSION: 1.0.0
    CURRENT_PROJECT_VERSION: 1
packages:
  GuideKit:
    path: GuideKit
targets:
  P5RGuide:
    type: application
    platform: iOS
    sources: [App]
    dependencies:
      - package: GuideKit
    info:
      path: App/Info.plist
      properties:
        CFBundleDisplayName: P5R Guide
        CFBundleShortVersionString: $(MARKETING_VERSION)
        CFBundleVersion: $(CURRENT_PROJECT_VERSION)
        ITSAppUsesNonExemptEncryption: false
        UILaunchScreen:
          UIColorName: LaunchBackground
        UISupportedInterfaceOrientations:
          - UIInterfaceOrientationPortrait
          - UIInterfaceOrientationLandscapeLeft
          - UIInterfaceOrientationLandscapeRight
        UISupportedInterfaceOrientations~ipad:
          - UIInterfaceOrientationPortrait
          - UIInterfaceOrientationPortraitUpsideDown
          - UIInterfaceOrientationLandscapeLeft
          - UIInterfaceOrientationLandscapeRight
    settings:
      base:
        PRODUCT_BUNDLE_IDENTIFIER: $(APP_BUNDLE_ID)
        TARGETED_DEVICE_FAMILY: "1,2"
        ASSETCATALOG_COMPILER_APPICON_NAME: AppIcon
  P5RGuideUITests:
    type: bundle.ui-testing
    platform: iOS
    sources: [UITests]
    dependencies:
      - target: P5RGuide
    settings:
      base:
        PRODUCT_BUNDLE_IDENTIFIER: $(APP_BUNDLE_ID).uitests
        GENERATE_INFOPLIST_FILE: true
schemes:
  P5RGuide:
    build:
      targets:
        P5RGuide: all
        P5RGuideUITests: [test]
    test:
      targets:
        - package: GuideKit/GuideKitTests
        - P5RGuideUITests
    archive:
      config: Release
```

`ios/Config/App.xcconfig` is the only place the bundle id appears:

```text
// Replace com.PLACEHOLDER once the Apple developer account exists.
APP_BUNDLE_ID = com.PLACEHOLDER.p5rcheatsheet
CODE_SIGN_STYLE = Automatic
// Not committed. Contains: DEVELOPMENT_TEAM = XXXXXXXXXX
#include? "Local.xcconfig"
```

**Versions.** iOS starts at 1.0.0 and is versioned separately from `package.json`, because the two apps release at
different times. The build number is a UTC timestamp set at archive time, so uploads never collide.

**App icon.** Redraw `public/icons/icon.svg` as a full-bleed 1024 px square: black field, red slash, white "P5R" with the
letters converted to outlines. The current 512 px PNG is too small and uses transparency. Supply standard, dark and
tinted versions in `Assets.xcassets`. iOS rounds the corners. An Icon Composer version can follow.

**Launch screen.** Background colour only, matching the first screen in light and dark. Apple advises against logos and
text there, so the PWA's splash image is not reused.

## 5. Visual design

**Principle: loud headings, quiet answers.** Persona 5's energy goes into titles, section bars, selection and the icon.
The answers, which people read mid-conversation from across a sofa, use plain system text. Navigation, search, lists,
toggles and menus stay standard iOS controls.

### Colour

Follow the system appearance. Dark is the closest match to the game; light uses black slabs and red on a pale page. All
colours live in the asset catalog with light, dark and high-contrast versions.

| Token | Dark | Light | Used for |
| --- | --- | --- | --- |
| `background` | `#0A0A0B` | `#F2F2F4` | Screen |
| `panel` | `#1B1B20` | `#FFFFFF` | Cards and rows |
| `text` | `#F5F5F6` | `#131316` | Main text |
| `textMuted` | `#9A9AA3` | `#5C5C66` | Secondary text |
| `accentFill` | `#E6002B` | `#E6002B` | Fills behind white text, bars, shapes |
| `accentText` | `#FF2E4D` | `#B80022` | Red text, icons and tint |
| `good` | `#4ADE80` | `#166534` | +3, GOOD, best answer |
| `ok` | `#FACC15` | `#854D0E` | +2 and +1, OK |
| `caution` | `#FCD34D` | `#92400E` | Varies, Unverified, `?` |
| `guest` | `#7DD3FC` | `#075985` | Points for another confidant |
| `romance` | `#F9A8D4` | `#9D174D` | Romance tags |

Every text colour has at least 4.5:1 contrast on both `background` and `panel`; the lowest is `accentText` on a dark
panel at 4.70:1. White on `accentFill` is 4.77:1. **Brand red `#E6002B` is never text**: it reaches only 3.59:1 on a
dark panel and 4.27:1 on the light page. BAD uses `accentText`.

### Type and shape

- **Headings:** San Francisco, black weight, condensed width, italic, uppercase, built on Dynamic Type styles. No bundled
  or imitation game font, so no licence question.
- **Body:** standard `.body`, `.subheadline` and `.footnote`. Points use monospaced digits.
- **Shapes:** one `Shape` with a single cut corner for cards and chips, and one slanted bar for section headings.
  Decoration never clips text or shrinks a tap target.
- **System bars:** no custom backgrounds, only the red tint, so Liquid Glass and the classic look both work.
- **Motion:** a short slide when a rank opens and a light haptic on the toggle. No motion under Reduce Motion.

### Key screens

```text
 Confidant detail              Negotiate                     Persona
┌───────────────────────────┐ ┌───────────────────────────┐ ┌───────────────────────────┐
│ ‹ Confidants              │ │ NEGOTIATE                 │ │ ‹ Fusion                  │
│ ANN TAKAMAKI              │ │ ⌕ Question, answer, shadow│ │ KING FROST                │
│ Lovers                    │ │ [Personality ▾][Shadow ▾] │ │ Emperor · Lv 61           │
│ Matching Persona    (●  ) │ │ 13 of 270 questions       │ │ Fuse from recipes         │
│                           │ │                           │ │                           │
│▐ RANK 4                 ⌄ │ │▐ ARE YOU THAT KIND OF     │ │▐ RECIPES              212 │
│  Response 1    △ VARIES   │ │▐ HUMAN TOO?               │ │  ┌─────────┐ ┌─────────┐  │
│  ★ I think so.         +3 │ │  Jatayu · Kali · +3       │ │  │Persona A│+│Persona B│  │
│    without match +2       │ │                           │ │  │Lv 20    │ │Lv 24    │  │
│    Maybe.              +0 │ │  That's not my style.     │ │  └─────────┘ └─────────┘  │
│  Response 2               │ │  ✓ GOOD                   │ │  ┌─────────┐ ┌─────────┐  │
│    …                      │ │  I don't know.            │ │  │Persona C│+│Persona D│  │
│▐ RANK 5                 › │ │  ~ OK ?                   │ │  │Lv 21    │ │Lv 25    │  │
│▐ OUTINGS & EVENTS       9 │ │  Leave me alone.          │ │  └─────────┘ └─────────┘  │
│                           │ │  ✕ BAD                    │ │  Tap a persona to see how │
│ Home Conf Out Neg Fusion  │ │ Home Conf Out Neg Fusion  │ │  to make it.              │
└───────────────────────────┘ └───────────────────────────┘ └───────────────────────────┘
```

Sample text and numbers above are illustrative.

- **Confidants:** adaptive grid, 3 columns on a small phone. Each tile shows initials in a cut-corner block plus name and
  arcana. No character art.
- **Outings:** a segmented control for the three views and a menu for kinds. "Fixed dates" and "Any free day" are
  sections with sticky headers.
- **Negotiate:** with "All" chosen, each answer shows four labelled outcomes in a 2×2 grid, or one row on iPad. With a
  personality chosen it shows that outcome only, larger.
- **Uncertain data** always carries both a symbol and words: `?` with "Unverified for Royal", "Unverified", "Best answers
  only". It must never look the same as a confirmed fact.

### Accessibility

These are requirements, and each slice's checks cover them.

- **Never colour alone.** Best answers have a star, outcomes have a symbol and a word, and points show a number.
- **VoiceOver** reads a choice as one element: "Best answer. I think so. 3 points, 2 without a matching Persona. Also gives
  Haru 2 points." Headings use the header trait so the rotor can jump between ranks.
- **Dynamic Type** works at every size. At accessibility sizes, points move below the answer, the grid drops to one or two
  columns, and fusion ingredients stack. Nothing is truncated.
- **Tap targets** are at least 44×44 pt.
- **Settings respected:** Increase Contrast, Reduce Motion, Reduce Transparency, Bold Text.
- **Uppercase** is styling only (`textCase`), so VoiceOver gets normal text.

## 6. Build and verification

### What needs a Mac

| Task | Any machine | Mac with Xcode 26+ |
| --- | :-: | :-: |
| Export data and check it is current | ✓ | ✓ |
| `GuideKit` build and tests | ✓ (Swift 6 toolchain or Docker) | ✓ |
| Generate the Xcode project | — | ✓ |
| Build the app, previews, simulator, UI tests | — | ✓ |
| Sign, archive, upload | — | ✓, plus the Apple developer account |

Mac setup is once per machine: install Xcode and an iOS simulator runtime, then run `brew install xcodegen`.

### Commands

```bash
# Any machine, from the repo root
bun install
bun scripts/validate-data.ts
bun run ios:data --check
bunx tsc --noEmit
docker run --rm -v "$PWD/ios/GuideKit:/w" -w /w swift:6.2 swift test   # or: swift test --package-path ios/GuideKit

# Mac, from ios/
xcodegen generate
xcodebuild test -project P5RGuide.xcodeproj -scheme P5RGuide \
   -destination 'platform=iOS Simulator,name=iPhone 17'                # any name from: xcrun simctl list devices
```

### Required tests

| Area | XCTest checks |
| --- | --- |
| Loading | Both files decode. Counts: 20 confidants, 217 ranks, 996 prompts, 2,615 choices, 106 outings, 290 outing choices, 270 negotiations, 38 crosswords, 8 darts, 13 twin outings, 232 personas, 24,654 recipes. |
| References | Every outing host, guest and payout is a known confidant. Every recipe index is valid. Ids are unique. |
| Scoring | `bestIndices` matches `expected.json` for every prompt, rank and outing, with the toggle on and off. 24 rank prompts vary. |
| Uncertainty | 43 unconfirmed outcomes, 65 partial and 21 unverified outings, 12 unknown guest payouts. `reading` returns `.otherColumnOnly` where a value is missing. |
| Dates | The order of the 55 dated outings matches `expected.json`; 1/29 sorts after 11/13. |
| Search | `don't` and `don’t` return the same results. `arsene` finds Arsène. `jatayu` finds 13 negotiations. One character returns nothing. `good` doesn't return every negotiation. |
| UI | One flow per slice (section 7), plus `performAccessibilityAudit()` on every screen. |

A data edit will change some counts. Update the expected number in the same commit, so the change is noticed on purpose.

**By hand before each TestFlight build:** iPhone on iOS 18 and on the current iOS; an iPad; light and dark; the largest
text size; VoiceOver through one confidant; airplane mode.

### Archive for TestFlight (Mac)

Before the first upload:

1. In the Apple developer account, register the real bundle id. Put it in `Config/App.xcconfig` and commit. It can't be
   changed for an app after its first upload.
2. Create `Config/Local.xcconfig` with `DEVELOPMENT_TEAM`.
3. In App Store Connect, create the app record.
4. Sign in to that account in Xcode.

Each release, from `ios/`:

```bash
(cd .. && bun run ios:data --check)
xcodegen generate
xcodebuild archive -project P5RGuide.xcodeproj -scheme P5RGuide \
   -destination 'generic/platform=iOS' -archivePath build/P5RGuide.xcarchive \
   CURRENT_PROJECT_VERSION="$(date -u +%Y%m%d%H%M)" -allowProvisioningUpdates
xcodebuild -exportArchive -archivePath build/P5RGuide.xcarchive \
   -exportOptionsPlist Config/ExportOptions.plist -exportPath build/export -allowProvisioningUpdates
```

`ExportOptions.plist` sets `method` to `app-store-connect` and `destination` to `upload`. In Xcode the equivalent is
Product → Archive → Distribute App.

Start with **internal testers**: up to 100 people on the App Store Connect team. External testers need Apple's beta review
of the first build. Every build expires after
[90 days](https://developer.apple.com/help/app-store-connect/test-a-beta-version/testflight-overview/), so an installed
copy stops opening unless a newer build is uploaded.

## 7. Work plan

```text
Slice 0  scaffold ──┬── Slice 1  Confidants
                    ├── Slice 2  Outings and Jazz Club
                    ├── Slice 3  Negotiate and Fusion
                    └── Slice 4  Home, search and Extras
                                   └── then: integration check and first TestFlight build
```

Slice 0 merges first. Slices 1 to 4 then run in parallel, each on its own branch and PR. **Each slice edits only the paths
it owns.** If one needs a change to a slice 0 file, that change goes in a separate small PR that the others rebase onto.

### Slice 0: scaffold

**Owns:** `scripts/export-ios-data.ts`, the `sortRecipes.ts` move, `package.json`, the iOS notes in `CLAUDE.md` and
`README.md`, and everything under `ios/` that is not listed for a later slice.

**Builds:** the exporter and generated files; `GuideKit` models, scoring, library and text folding; `project.yml` and
config; colours, icon and launch screen; `RootView` with all five tabs and keyboard shortcuts; `Route` and `RouteView`;
and a compiling placeholder for every screen below. These signatures are fixed from here on:

| Shared view (`DesignSystem/`) | Purpose |
| --- | --- |
| `ChoiceList(prompt:arcanaMatch:query:)` | One prompt's answers with stars, points, tags and guest payouts |
| `ArcanaToggle()` | Reads and writes the shared setting itself |
| `HighlightedText(_:query:)` · `Chip` · `Panel` · `SectionHeading` | Shared styling |

| Screen | Filled in by |
| --- | --- |
| `ConfidantsScreen()` · `ConfidantDetail(id:rank:query:)` | Slice 1 |
| `OutingsScreen()` · `OutingDetail(id:query:)` · `OutingCard(outing:query:showsConfidant:)` · `JazzClubScreen()` | Slice 2 |
| `NegotiationsScreen()` · `NegotiationDetail(id:query:)` · `FusionScreen()` · `PersonaDetail(id:)` | Slice 3 |
| `HomeScreen()` · `CrosswordsScreen(query:)` · `DartsScreen()` · `TwinOutingsScreen()` · `AboutScreen()` | Slice 4 |

**Check:** every command in section 6 passes on a Mac. The app launches with five tabs, and a `ChoiceList` preview shows a
varying prompt, a guest payout and an unknown value correctly in light, dark and the largest text size. Changing one word
in `src/data` makes `--check` fail. The PWA still builds and lists recipes in the same order.

### Slice 1: Confidants

**Owns:** `App/Features/Confidants/`, `UITests/ConfidantsUITests.swift`

**Builds:** the grid; the detail screen with collapsible ranks and legend; opening and scrolling to a given rank; the
outings section, using `OutingCard`.

**Check:** the UI test opens a confidant with a varying prompt, opens that rank, flips the toggle, and sees the star move.
After a relaunch the toggle is still flipped. Yoshida shows no outings section.

### Slice 2: Outings and Jazz Club

**Owns:** `App/Features/Outings/`, `UITests/OutingsUITests.swift`

**Builds:** `OutingCard` with every field; the calendar, by-confidant and Jazz Club views; kind filters.

**Check:** the UI test shows January events after November, and filtering to Study leaves 9. With the toggle off, an
unknown guest payout shows `?`. "Unverified" and "Best answers only" are visible as words.

### Slice 3: Negotiate and Fusion

**Owns:** `App/Features/Negotiations/`, `App/Features/Fusion/`, `UITests/NegotiateFusionUITests.swift`

**Builds:** the question list with in-place search and personality and shadow menus; persona search and arcana filter; the
persona screen with its full recipe list and ingredient navigation.

**Check:** the UI test picks shadow Jatayu and sees 13 questions; choosing any personality still shows 13. An uncertain
outcome shows `?` with its explanation. Searching `arsene` finds Arsène. Drilling two ingredients deep and going back
twice returns to the start. Vishnu's 637 recipes scroll smoothly on a device.

### Slice 4: Home, search and Extras

**Owns:** `App/Features/Home/`, `App/Features/Extras/`, `GuideKit/Sources/GuideKit/Search/`,
`GuideKit/Tests/GuideKitTests/SearchTests.swift`, `UITests/SearchUITests.swift`

**Builds:** the search index and grouped results; Home; crosswords with filter, darts, twin outings; About with version,
data sources, licences and a fan-made disclaimer.

**Check:** the search tests in section 6 pass. The UI test searches a phrase from a confidant's answer, opens the result,
lands on the right rank with the phrase highlighted, and Back returns to the same results.

### Integration

After all four merge: run the full suite and the hand checks, compare the app with every "Yes" row in section 1, then
archive and install the first build from TestFlight.

## 8. Decisions for Miguel

None of these blocks slice 0.

| Decision | Needed by | Recommendation |
| --- | --- | --- |
| **Real bundle id and developer team** | First upload | Set it in `App.xcconfig` |
| **Name and icon wording.** "Persona 5 Royal" and "P5R" refer to an Atlus/Sega game, and the guide quotes its dialogue. Apple may object at external beta review or App Store review. | Before external testers | Use "P5R Guide" with internal testers and a clear "unofficial fan guide" note. Keep a neutral name and icon ready. Use no game art, logo or font. |
| **Data credits.** The PWA has no credits screen. The recipe rules came from an Apache-2.0 project; some text and points came from a community wiki; one source repo states no licence. | Before external testers | Credit all sources in About. Confirm the wiki's and the unlicensed repo's terms before going beyond internal testing. |
| **iPad in v1** | Slice 0 | Yes. The PWA already serves large screens and the layouts adapt. |
| **Mac checks in GitHub Actions** | Slice 0 | Yes. Run the data and `GuideKit` checks on Linux and the app build on a macOS runner, so workers without a Mac get a result on each PR. |

## 9. Evidence

Checked on 2026-12-31 with throwaway prototypes that are not part of this repo:

| Claim | How it was checked |
| --- | --- |
| Data counts, duplicates, missing values and search results quoted above | Ran the PWA's own loader, parser and fusion engine under Bun 1.3.0. `scripts/validate-data.ts` reported no errors. |
| The Swift models decode the real export | Exported the data and decoded it with Swift 6.2 on Linux, using the code in this document |
| Swift scoring equals the PWA | Compared best answers for all 996 rank and 154 outing prompts, toggle on and off, plus the order of the 55 dated outings |
| The recipe table equals the engine | Compared the table with `fuse(a, b)` for all 26,796 persona pairs; no differences |
| Speed is not a concern | Decoding both files took 58 ms on a Linux server. Not yet measured on an iPhone. |
| `project.yml` is valid | Generated the project from this document's spec with XcodeGen 2.49.1 |

**Not checked, because it needs a Mac:** building or running any SwiftUI code, the UI tests, signing, archiving and
upload.
