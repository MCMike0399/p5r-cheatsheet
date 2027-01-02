import GuideKit
import SwiftUI

struct ConfidantDetail: View {
   let id: Confidant.ID
   let rank: Rank.ID?
   let query: String?

   @Environment(\.guideLibrary) private var library
   @Environment(\.accessibilityReduceMotion) private var reduceMotion
   @AppStorage(GuideSettings.arcanaMatchKey) private var arcanaMatch = true
   @State private var openRanks: Set<String>
   @State private var didJumpToRank = false

   init(id: Confidant.ID, rank: Rank.ID?, query: String?) {
      self.id = id
      self.rank = rank
      self.query = query
      _openRanks = State(initialValue: Set(rank.map { [$0] } ?? []))
   }

   var body: some View {
      Group {
         if let confidant = library?.confidant(id) {
            detail(confidant)
         } else if library == nil {
            ProgressView()
         } else {
            Text("This confidant isn't in the guide.")
               .font(.body)
               .foregroundStyle(Palette.textMuted)
               .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topLeading)
               .padding()
         }
      }
      .background(Palette.background.ignoresSafeArea())
      .navigationTitle(library?.confidant(id)?.name ?? "Confidant")
      .navigationBarTitleDisplayMode(.inline)
      .accessibilityIdentifier("confidant.detail")
   }

   private func detail(_ confidant: Confidant) -> some View {
      let outings = ConfidantFacts.detailOrder(library?.outings(for: confidant.id) ?? [])
      return ScrollViewReader { proxy in
         ScrollView {
            VStack(alignment: .leading, spacing: 16) {
               header(confidant, outingCount: outings.count, proxy: proxy)
               ArcanaToggle()
               ConfidantLegend()
               ForEach(confidant.ranks) { entry in
                  rankSection(entry)
                     .id(entry.id)
               }
               if ConfidantFacts.showsOutingsSection(outingCount: outings.count) {
                  outingsSection(outings)
                     .id(ConfidantDetail.outingsID)
               }
            }
            .padding(16)
            .readableColumn()
         }
         .task(id: rank) {
            guard !didJumpToRank else { return }
            guard let open = ConfidantFacts.initiallyOpenRankID(in: confidant, requested: rank) else {
               didJumpToRank = true
               return
            }
            openRanks.insert(open)
            try? await Task.sleep(for: .milliseconds(50))
            guard !Task.isCancelled else { return }
            scroll(proxy, to: open)
            didJumpToRank = true
         }
      }
   }

   private func header(_ confidant: Confidant, outingCount: Int, proxy: ScrollViewProxy) -> some View {
      VStack(alignment: .leading, spacing: 8) {
         Text(confidant.name)
            .font(GuideFont.heading(.largeTitle))
            .textCase(.uppercase)
            .foregroundStyle(Palette.text)
            .fixedSize(horizontal: false, vertical: true)
            .accessibilityAddTraits(.isHeader)
         Text(confidant.arcana.rawValue)
            .font(.subheadline)
            .textCase(.uppercase)
            .foregroundStyle(Palette.textMuted)
         if ConfidantFacts.showsOutingsSection(outingCount: outingCount) {
            Button {
               scroll(proxy, to: ConfidantDetail.outingsID)
            } label: {
               Label("\(outingCount) outings", systemImage: "calendar")
                  .font(.subheadline)
                  .foregroundStyle(Palette.guest)
                  .padding(.horizontal, 12)
                  .frame(minHeight: 44)
                  .background(Palette.panel, in: CutCorner(cut: 10))
            }
            .buttonStyle(.plain)
            .accessibilityIdentifier("outings.jump")
            .accessibilityHint("Scrolls to this confidant's outings and events.")
         }
      }
      .frame(maxWidth: .infinity, alignment: .leading)
   }

   private func rankSection(_ rank: Rank) -> some View {
      let open = openRanks.contains(rank.id)
      return VStack(alignment: .leading, spacing: 8) {
         Button {
            withAnimation(rankAnimation) {
               if openRanks.contains(rank.id) {
                  openRanks.remove(rank.id)
               } else {
                  openRanks.insert(rank.id)
               }
            }
         } label: {
            HStack(alignment: .center, spacing: 8) {
               SlantedBar()
                  .fill(Palette.accentFill)
                  .frame(width: 8)
                  .accessibilityHidden(true)
               HighlightedText(rank.title, query: query)
                  .font(GuideFont.heading(.title3))
                  .textCase(.uppercase)
                  .foregroundStyle(Palette.text)
                  .multilineTextAlignment(.leading)
                  .frame(maxWidth: .infinity, alignment: .leading)
               Image(systemName: open ? "chevron.down" : "chevron.right")
                  .font(.body)
                  .foregroundStyle(Palette.accentText)
                  .accessibilityHidden(true)
            }
            .frame(minHeight: 44)
            .padding(.horizontal, 8)
            .background(Palette.panel, in: CutCorner(cut: 10))
            .contentShape(Rectangle())
         }
         .buttonStyle(.plain)
         .accessibilityElement(children: .ignore)
         .accessibilityLabel(rank.title)
         .accessibilityValue(open ? "Expanded" : "Collapsed")
         .accessibilityHint(
            ConfidantFacts.rankChangesBestAnswer(rank)
               ? "Includes an answer that changes with the matching Persona toggle."
               : "Shows every answer in this rank."
         )
         .accessibilityAddTraits([.isButton, .isHeader])
         .accessibilityIdentifier("rank.\(rank.id)")

         if open {
            VStack(alignment: .leading, spacing: 18) {
               ForEach(Array(rank.prompts.enumerated()), id: \.offset) { _, prompt in
                  promptBlock(prompt)
               }
            }
            .padding(.leading, 8)
            .transition(reduceMotion ? .identity : .opacity.combined(with: .move(edge: .top)))
         }
      }
   }

   private func promptBlock(_ prompt: Prompt) -> some View {
      VStack(alignment: .leading, spacing: 8) {
         HStack(alignment: .firstTextBaseline, spacing: 8) {
            HighlightedText(prompt.title ?? "Response", query: query)
               .font(.headline)
               .foregroundStyle(Palette.text)
               .frame(maxWidth: .infinity, alignment: .leading)
            if prompt.choices.bestVaries {
               VariesBadge()
            }
         }
         ChoiceList(prompt: prompt, arcanaMatch: arcanaMatch, query: query)
      }
   }

   private func outingsSection(_ outings: [Outing]) -> some View {
      VStack(alignment: .leading, spacing: 10) {
         SectionHeading(title: "Outings & Events", count: outings.count)
         Text(
            "Hangout spots, SNS invitations and trips — separate from rank-up conversations, and the fastest points in the game when several Confidants show up at once."
         )
         .font(.footnote)
         .foregroundStyle(Palette.textMuted)
         .fixedSize(horizontal: false, vertical: true)
         ForEach(outings) { outing in
            OutingCard(outing: outing, query: query, showsConfidant: false)
         }
      }
      .accessibilityElement(children: .contain)
      .accessibilityIdentifier("outings.section")
   }

   private var rankAnimation: Animation? {
      reduceMotion ? nil : .snappy(duration: 0.25)
   }

   private func scroll(_ proxy: ScrollViewProxy, to id: String) {
      withAnimation(rankAnimation) {
         proxy.scrollTo(id, anchor: .top)
      }
   }

   private static let outingsID = "outings"
}

private struct VariesBadge: View {
   var body: some View {
      HStack(spacing: 4) {
         Image(systemName: "triangle.fill")
            .accessibilityHidden(true)
         Text("Varies")
            .textCase(.uppercase)
      }
      .font(.caption)
      .foregroundStyle(Palette.caution)
      .padding(.horizontal, 8)
      .frame(minWidth: 44, minHeight: 44)
      .contentShape(Rectangle())
      .accessibilityElement(children: .ignore)
      .accessibilityLabel("Varies")
      .accessibilityIdentifier("prompt.varies")
   }
}

private struct ConfidantLegend: View {
   var body: some View {
      VStack(alignment: .leading, spacing: 6) {
         HStack(spacing: 6) {
            Image(systemName: "star.fill")
               .foregroundStyle(Palette.good)
               .accessibilityHidden(true)
            Text("Best answer")
         }
         HStack(spacing: 4) {
            Text("+3").foregroundStyle(Palette.good).fontWeight(.bold)
            Text("/").foregroundStyle(Palette.textMuted)
            Text("+2").foregroundStyle(Palette.ok).fontWeight(.bold)
            Text("/").foregroundStyle(Palette.textMuted)
            Text("+0").foregroundStyle(Palette.textMuted).fontWeight(.bold)
            Text("points gained").foregroundStyle(Palette.text)
         }
         .font(.footnote.monospacedDigit())
         HStack(alignment: .firstTextBaseline, spacing: 6) {
            Image(systemName: "triangle.fill")
               .foregroundStyle(Palette.caution)
               .accessibilityHidden(true)
            Text("Varies means the best answer depends on the toggle above.")
               .fixedSize(horizontal: false, vertical: true)
         }
      }
      .font(.footnote)
      .foregroundStyle(Palette.text)
      .accessibilityElement(children: .ignore)
      .accessibilityLabel(
         "Legend. A star marks the best answer. Plus 3, plus 2, and plus 0 are points gained. Varies means the best answer depends on the matching Persona toggle."
      )
   }
}

#Preview("Ann, Rank 2") {
   ConfidantPreviewHost {
      ConfidantDetail(id: Confidant.ID(rawValue: "ann-takamaki"), rank: "Rank 2", query: nil)
   }
}

#Preview("Yoshida") {
   ConfidantPreviewHost {
      ConfidantDetail(id: Confidant.ID(rawValue: "toranosuke-yoshida"), rank: nil, query: nil)
   }
}

#Preview("Detail dark") {
   ConfidantPreviewHost {
      ConfidantDetail(id: Confidant.ID(rawValue: "ann-takamaki"), rank: "Rank 2", query: "strong")
   }
   .preferredColorScheme(.dark)
}

#Preview("Detail largest text") {
   ConfidantPreviewHost {
      ConfidantDetail(id: Confidant.ID(rawValue: "ann-takamaki"), rank: "Rank 2", query: nil)
   }
   .dynamicTypeSize(.accessibility5)
}
