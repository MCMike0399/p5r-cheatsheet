import GuideKit
import SwiftUI

struct CrosswordsScreen: View {
   @Environment(\.guideLibrary) private var library
   @State private var filter: String

   init(query: String?) {
      _filter = State(initialValue: query ?? "")
   }

   var body: some View {
      let items = library?.guide.crosswords ?? []
      let shown = filtered(items)
      ScrollView {
         VStack(alignment: .leading, spacing: 12) {
            GuideSearchField(prompt: "Clue or answer", text: $filter)
            Text("\(items.count) answers, in puzzle order. The number is the same whichever day you solve them.")
               .font(.subheadline)
               .foregroundStyle(Palette.textMuted)
            if items.isEmpty == false, shown.isEmpty {
               Text("No matching answers")
                  .font(.body)
                  .foregroundStyle(Palette.text)
            }
            if shown.count != items.count {
               Text("\(shown.count) of \(items.count)")
                  .font(.subheadline.monospacedDigit())
                  .foregroundStyle(Palette.textMuted)
            }
            ForEach(shown, id: \.number) { item in
               crosswordRow(item)
            }
         }
         .padding()
      }
      .background(Palette.background)
      .navigationTitle("Crosswords")
   }

   private func filtered(_ items: [Crossword]) -> [Crossword] {
      guard SearchIndex.foldedQuery(filter) != nil else { return items }
      return items.filter {
         SearchIndex.contains($0.clue, query: filter) || SearchIndex.contains($0.answer, query: filter)
      }
   }

   private func crosswordRow(_ item: Crossword) -> some View {
      Panel {
         VStack(alignment: .leading, spacing: 4) {
            Text("\(item.number)")
               .font(.subheadline.monospacedDigit())
               .foregroundStyle(Palette.textMuted)
            HighlightedText(item.answer, query: filter)
               .font(.title3.weight(.bold))
            HighlightedText(item.clue, query: filter)
               .font(.body)
         }
         .frame(maxWidth: .infinity, minHeight: 44, alignment: .leading)
      }
      .accessibilityElement(children: .ignore)
      .accessibilityLabel("Number \(item.number). Answer \(item.answer). \(item.clue)")
   }
}

struct DartsScreen: View {
   @Environment(\.guideLibrary) private var library

   var body: some View {
      ScrollView {
         VStack(alignment: .leading, spacing: 12) {
            Text("Best encouragement during round 4 at Penguin Sniper in Kichijoji. Akechi never asks. He only plays 701.")
               .font(.subheadline)
               .foregroundStyle(Palette.textMuted)
            ForEach(library?.guide.darts ?? [], id: \.character) { item in
               Panel {
                  VStack(alignment: .leading, spacing: 4) {
                     Text(item.character)
                        .font(.headline)
                        .foregroundStyle(Palette.text)
                     Text(item.encouragement)
                        .font(.title3.weight(.bold))
                        .foregroundStyle(Palette.accentText)
                  }
                  .frame(maxWidth: .infinity, minHeight: 44, alignment: .leading)
               }
               .accessibilityElement(children: .combine)
               .accessibilityLabel("\(item.character). \(item.encouragement)")
            }
         }
         .padding()
      }
      .background(Palette.background)
      .navigationTitle("Darts")
   }
}

struct TwinOutingsScreen: View {
   @Environment(\.guideLibrary) private var library

   var body: some View {
      ScrollView {
         VStack(alignment: .leading, spacing: 12) {
            Text("Talk to Justine outside the Velvet Room. Events queue in order, and most expire on 12/19.")
               .font(.subheadline)
               .foregroundStyle(Palette.textMuted)
            ForEach(Array((library?.guide.twinOutings ?? []).enumerated()), id: \.offset) { _, item in
               twinRow(item)
            }
         }
         .padding()
      }
      .background(Palette.background)
      .navigationTitle("Justine & Caroline")
   }

   private func twinRow(_ item: TwinOuting) -> some View {
      Panel {
         VStack(alignment: .leading, spacing: 8) {
            Text(item.location)
               .font(.headline)
               .foregroundStyle(Palette.text)
            Text("Available \(item.availableDate)")
               .font(.subheadline.weight(.semibold))
               .foregroundStyle(Palette.text)
            if item.requirements != "None" {
               Text("Requires \(item.requirements)")
                  .font(.subheadline)
                  .foregroundStyle(Palette.textMuted)
            }
            Text("Rewards")
               .font(.caption.weight(.semibold))
               .foregroundStyle(Palette.textMuted)
               .accessibilityAddTraits(.isHeader)
            ForEach(item.rewards, id: \.self) { reward in
               Chip(text: reward)
            }
         }
         .frame(maxWidth: .infinity, minHeight: 44, alignment: .leading)
      }
      .accessibilityElement(children: .combine)
   }
}

struct AboutScreen: View {
   var body: some View {
      let version = Bundle.main.object(forInfoDictionaryKey: "CFBundleShortVersionString") as? String ?? ""
      let build = Bundle.main.object(forInfoDictionaryKey: "CFBundleVersion") as? String ?? ""
      ScrollView {
         VStack(alignment: .leading, spacing: 16) {
            Panel {
               Text(
                  "This is an unofficial fan guide. It is not made by, or connected with, Atlus or Sega. Persona 5 Royal and its characters are their property. Dialogue is quoted so you can match the menu during a conversation."
               )
               .font(.body)
               .foregroundStyle(Palette.text)
            }

            SectionHeading(title: "Version")
            Text(versionLabel(version: version, build: build))
               .font(.body.monospacedDigit())
               .foregroundStyle(Palette.text)
               .fixedSize(horizontal: false, vertical: true)
               .frame(maxWidth: .infinity, alignment: .leading)

            SectionHeading(title: "Privacy")
            Link(destination: URL(string: "https://mcmike0399.github.io/p5r-cheatsheet/privacy.html")!) {
               Text("Privacy policy")
                  .font(.body.weight(.semibold))
                  .foregroundStyle(Palette.accentText)
                  .frame(maxWidth: .infinity, minHeight: 44, alignment: .leading)
            }
            .buttonStyle(.plain)

            SectionHeading(title: "Sources")
            Text("Facts are compiled from the sources below.")
               .font(.subheadline)
               .foregroundStyle(Palette.textMuted)
            ForEach(AboutSource.all) { source in
               Link(destination: source.url) {
                  VStack(alignment: .leading, spacing: 4) {
                     Text(source.name)
                        .font(.body.weight(.semibold))
                        .foregroundStyle(Palette.accentText)
                        .multilineTextAlignment(.leading)
                        .fixedSize(horizontal: false, vertical: true)
                        .frame(maxWidth: .infinity, alignment: .leading)
                     Text(source.detail)
                        .font(.subheadline)
                        .foregroundStyle(Palette.text)
                        .multilineTextAlignment(.leading)
                        .fixedSize(horizontal: false, vertical: true)
                        .frame(maxWidth: .infinity, alignment: .leading)
                  }
                  .frame(maxWidth: .infinity, minHeight: 44, alignment: .leading)
               }
               .buttonStyle(.plain)
            }
         }
         .padding()
      }
      .background(Palette.background)
      .navigationTitle("About")
   }

   private func versionLabel(version: String, build: String) -> String {
      if version.isEmpty, build.isEmpty { return "Version unavailable" }
      if build.isEmpty { return version }
      if version.isEmpty { return build }
      return "\(version) (\(build))"
   }
}

private struct AboutSource: Identifiable {
   let name: String
   let detail: String
   let url: URL
   var id: String { name }

   static let all: [AboutSource] = [
      AboutSource(
         name: "chinhodado/persona5_calculator",
         detail: "Personas, the arcana chart, special recipes, and treasure rules. Apache-2.0.",
         url: URL(string: "https://github.com/chinhodado/persona5_calculator")!
      ),
      AboutSource(
         name: "aqiu384/megaten-fusion-tool",
         detail: "Cross-check of the fusion recipes. The Unlicense.",
         url: URL(string: "https://github.com/aqiu384/megaten-fusion-tool")!
      ),
      AboutSource(
         name: "aqiu384/megaten-database",
         detail: "Outing dates, requirements, and gifts. No licence file in the repository.",
         url: URL(string: "https://github.com/aqiu384/megaten-database")!
      ),
      AboutSource(
         name: "Megami Tensei Wiki",
         detail: "Confidant point tables, invitations, darts, and Justine and Caroline. Community wiki.",
         url: URL(string: "https://megamitensei.fandom.com/wiki/Persona_5_Royal")!
      ),
      AboutSource(
         name: "sexnine/p5-negotiation-guide",
         detail: "Extracted Royal negotiation outcomes. MIT.",
         url: URL(string: "https://github.com/sexnine/p5-negotiation-guide")!
      ),
      AboutSource(
         name: "joyce-chen/persona5-negotiation",
         detail: "Earlier community negotiation tables. No licence file in the repository.",
         url: URL(string: "https://github.com/joyce-chen/persona5-negotiation")!
      ),
      AboutSource(
         name: "Mysh Royal dialogue",
         detail: "Extracted menu wording used to check Royal against vanilla.",
         url: URL(string: "https://mysh.dev/tools/persona/5r")!
      ),
   ]
}
