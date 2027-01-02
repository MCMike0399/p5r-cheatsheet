import GuideKit
import SwiftUI

struct HomeScreen: View {
   @Environment(\.guideLibrary) private var library
   @Environment(\.searchRequestID) private var searchRequestID
   @FocusState private var searchFocused: Bool
   @State private var query = ""
   @State private var debounced = ""
   @State private var expanded: Set<SearchCategory> = []

   private let previewLimit = 5

   var body: some View {
      ScrollView {
         VStack(alignment: .leading, spacing: 20) {
            searchField
            if SearchIndex.foldedQuery(debounced) != nil {
               results(library?.searchIndex.search(debounced) ?? [])
            } else if let library {
               home(library)
            }
         }
         .padding()
         .readableColumn()
      }
      .scrollDismissesKeyboard(.interactively)
      .background(Palette.background)
      .navigationTitle("Home")
      // The screen already has a large heading. A large bar title pushes the last
      // fully visible tip into the band where the contrast audit samples the tab bar.
      .toolbarTitleDisplayMode(.inline)
      .task(id: query) {
         try? await Task.sleep(for: .milliseconds(150))
         guard !Task.isCancelled else { return }
         debounced = query
      }
      .onChange(of: debounced) { _, _ in
         expanded = []
      }
      .onChange(of: searchRequestID) { _, _ in
         searchFocused = true
      }
   }

   private var searchField: some View {
      GuideSearchField(
         prompt: "Confidants, answers, personas",
         text: $query,
         label: "Search",
         hint: "At least 2 characters. Finds confidants, answers, personas, and more.",
         identifier: "guide-search",
         focused: $searchFocused
      )
   }

   @ViewBuilder
   private func home(_ library: GuideLibrary) -> some View {
      VStack(alignment: .leading, spacing: 8) {
         Text("P5R Cheatsheet")
            .font(GuideFont.heading(.largeTitle))
            .textCase(.uppercase)
            .foregroundStyle(Palette.text)
            .accessibilityAddTraits(.isHeader)
         Text("Phantom Thieves field guide")
            .font(.subheadline)
            .foregroundStyle(Palette.textMuted)
      }

      SectionHeading(title: "Extras")
      extraLink(
         "Crosswords",
         count: library.guide.crosswords.count,
         noun: "answers",
         identifier: "extras-crosswords",
         route: .crosswords(query: nil)
      )
      extraLink(
         "Darts",
         count: library.guide.darts.count,
         noun: "lines",
         identifier: "extras-darts",
         route: .darts
      )
      extraLink(
         "Justine & Caroline",
         count: library.guide.twinOutings.count,
         noun: "outings",
         identifier: "extras-twins",
         route: .twinOutings
      )

      SectionHeading(title: "Quick tips")
      Panel {
         VStack(alignment: .leading, spacing: 10) {
            tip("+3 is the highest an answer can score. The star marks the best one.")
            tip("2 points is a decent answer.")
            tip("Search starts at 2 characters and ignores accents, so arsene finds Arsène.")
         }
      }

      linked(
         "About",
         detail: "Version, sources, and the fan-made note",
         identifier: "extras-about",
         route: .about
      )
   }

   private func extraLink(_ title: String, count: Int, noun: String, identifier: String, route: Route) -> some View {
      linked(title, detail: "\(count) \(noun)", identifier: identifier, route: route)
   }

   /// The words stay outside the link label. NavigationLink copies label text into
   /// the accessibility tree, and those copies fail contrast.
   private func linked(_ title: String, detail: String, identifier: String, route: Route) -> some View {
      linkLabel(title, detail: detail)
         .accessibilityHidden(true)
         .overlay {
            NavigationLink(value: route) {
               Color.clear
                  .contentShape(Rectangle())
            }
            .buttonStyle(.plain)
            .accessibilityLabel("\(title), \(detail)")
            .accessibilityIdentifier(identifier)
         }
   }

   private func linkLabel(_ title: String, detail: String) -> some View {
      Panel {
         VStack(alignment: .leading, spacing: 4) {
            Text(title)
               .font(.headline)
               .foregroundStyle(Palette.text)
            Text(detail)
               .font(.subheadline)
               .foregroundStyle(Palette.textMuted)
         }
         .frame(maxWidth: .infinity, minHeight: 44, alignment: .leading)
      }
      .accessibilityElement(children: .combine)
      .accessibilityLabel("\(title), \(detail)")
   }

   private func tip(_ text: String) -> some View {
      Text(text)
         .font(.subheadline)
         .foregroundStyle(Palette.text)
         .frame(maxWidth: .infinity, alignment: .leading)
   }

   @ViewBuilder
   private func results(_ groups: [SearchGroup]) -> some View {
      SectionHeading(title: "Search results")
      if groups.isEmpty {
         Text("No results")
            .font(.title3)
            .foregroundStyle(Palette.text)
         Text("Try a name, a shadow, or an answer.")
            .font(.subheadline)
            .foregroundStyle(Palette.textMuted)
      } else {
         ForEach(groups) { group in
            resultGroup(group)
         }
      }
   }

   private func resultGroup(_ group: SearchGroup) -> some View {
      let showAll = expanded.contains(group.category)
      let visible = showAll ? group.hits : Array(group.hits.prefix(previewLimit))
      return VStack(alignment: .leading, spacing: 8) {
         SectionHeading(title: group.category.heading, count: group.hits.count)
         ForEach(visible) { hit in
            NavigationLink(value: route(for: hit)) {
               resultRow(hit)
            }
            .buttonStyle(.plain)
         }
         if group.hits.count > previewLimit, !showAll {
            Button("Show all \(group.hits.count)") {
               expanded.insert(group.category)
            }
            .font(.body.weight(.semibold))
            .foregroundStyle(Palette.accentText)
            .frame(minHeight: 44)
         }
      }
   }

   private func resultRow(_ hit: SearchHit) -> some View {
      VStack(alignment: .leading, spacing: 2) {
         HighlightedText(hit.title, query: debounced)
            .font(.body.weight(.semibold))
            .foregroundStyle(Palette.text)
         if showsLine(hit) {
            HighlightedText(hit.line, query: debounced)
               .font(.subheadline)
               .foregroundStyle(Palette.textMuted)
         }
      }
      .frame(maxWidth: .infinity, minHeight: 44, alignment: .leading)
      .padding(.vertical, 4)
      .accessibilityElement(children: .combine)
      .accessibilityLabel(showsLine(hit) ? "\(hit.title). \(hit.line)" : hit.title)
      .accessibilityIdentifier("search-hit-\(hit.id)")
   }

   private func showsLine(_ hit: SearchHit) -> Bool {
      hit.line != hit.title && !hit.title.contains(hit.line)
   }

   private func route(for hit: SearchHit) -> Route {
      switch hit.destination {
      case .confidant(let id, let rank):
         .confidant(id, rank: rank, query: debounced)
      case .outing(let id):
         .outing(id, query: debounced)
      case .negotiation(let id):
         .negotiation(id, query: debounced)
      case .persona(let name):
         .persona(name)
      case .crosswords:
         .crosswords(query: debounced)
      case .darts:
         .darts
      case .twinOutings:
         .twinOutings
      case .jazzClub:
         .jazzClub
      }
   }
}
