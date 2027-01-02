import GuideKit
import SwiftUI

struct FusionScreen: View {
   @Environment(\.guideLibrary) private var library
   @State private var arcana: Arcana?
   @State private var query = ""
   @State private var debouncedQuery = ""

   var body: some View {
      Group {
         if let library {
            loaded(library)
         } else {
            ProgressView()
         }
      }
      .background(Palette.background.ignoresSafeArea())
      .navigationTitle("Fusion")
      .toolbarTitleDisplayMode(.inline)
      .task(id: query) {
         do {
            try await Task.sleep(for: .milliseconds(150))
         } catch {
            return
         }
         debouncedQuery = query
      }
   }

   private func loaded(_ library: GuideLibrary) -> some View {
      let personas = library.guide.personas
      let shown = FusionBrowse.matching(personas, arcana: arcana, query: debouncedQuery)
      let highlight = FoldedQuery.needle(debouncedQuery) == nil ? nil : debouncedQuery

      return personaList(shown, total: personas.count, highlight: highlight)
         .readableColumn()
   }

   private var arcanaMenu: some View {
      Menu {
         Button("All arcana") { arcana = nil }
         ForEach(Arcana.allCases, id: \.self) { item in
            Button(item.rawValue) { arcana = item }
         }
      } label: {
         FilterMenuLabel(title: "Arcana", value: arcana?.rawValue ?? "All")
      }
      .buttonStyle(.plain)
      .accessibilityIdentifier("fusion.arcana")
      .accessibilityLabel("Arcana")
      .accessibilityValue(arcana?.rawValue ?? "All")
   }

   private func personaList(_ shown: [Persona], total: Int, highlight: String?) -> some View {
      List {
         Text("Fusion")
            .font(GuideFont.heading(.largeTitle))
            .textCase(.uppercase)
            .foregroundStyle(Palette.text)
            .frame(maxWidth: .infinity, alignment: .leading)
            .accessibilityAddTraits(.isHeader)
            .chromeRow()

         GuideSearchField(prompt: "Name or arcana", text: $query)
            .chromeRow()

         arcanaMenu
            .chromeRow()

         Text("\(shown.count) of \(total) personas")
            .font(.subheadline)
            .monospacedDigit()
            .foregroundStyle(Palette.textMuted)
            .frame(maxWidth: .infinity, alignment: .leading)
            .accessibilityIdentifier("fusion.count")
            .chromeRow()

         if shown.isEmpty {
            Text("No personas match.")
               .font(.body)
               .foregroundStyle(Palette.textMuted)
               .frame(maxWidth: .infinity, alignment: .leading)
               .chromeRow()
         } else {
            ForEach(shown) { persona in
               NavigationLink(value: Route.persona(persona.id)) {
                  PersonaRow(persona: persona, query: highlight)
               }
               .buttonStyle(.plain)
               .accessibilityLabel(personaLabel(persona))
               .chromeRow()
            }
         }
      }
      .listStyle(.plain)
      .scrollContentBackground(.hidden)
      .background(Palette.background)
      .frame(maxWidth: .infinity, maxHeight: .infinity)
   }

   private func personaLabel(_ persona: Persona) -> String {
      var text = "\(persona.name), \(persona.arcana.rawValue), level \(persona.level)"
      if let chip = obtainChip(persona.obtain) {
         text += ", \(chip)"
      }
      return text
   }
}

private struct PersonaRow: View {
   let persona: Persona
   let query: String?

   var body: some View {
      HStack(alignment: .firstTextBaseline, spacing: 12) {
         VStack(alignment: .leading, spacing: 2) {
            HighlightedText(persona.name, query: query)
               .font(.body)
               .fontWeight(.semibold)
               .foregroundStyle(Palette.text)
            Text("\(persona.arcana.rawValue) · Lv \(persona.level)")
               .font(.subheadline)
               .monospacedDigit()
               .foregroundStyle(Palette.textMuted)
         }
         .frame(maxWidth: .infinity, alignment: .leading)
         if let chip = obtainChip(persona.obtain) {
            Chip(text: chip)
         }
      }
      .frame(minHeight: 44)
      .padding(12)
      .background(Palette.panel, in: CutCorner())
   }
}

private struct ChromeRow: ViewModifier {
   func body(content: Content) -> some View {
      content
         .listRowInsets(EdgeInsets(top: 6, leading: 16, bottom: 6, trailing: 16))
         .listRowBackground(Palette.background)
         .listRowSeparator(.hidden)
   }
}

private extension View {
   func chromeRow() -> some View {
      modifier(ChromeRow())
   }
}

private struct FilterMenuLabel: View {
   let title: String
   let value: String

   var body: some View {
      HStack(spacing: 8) {
         VStack(alignment: .leading, spacing: 2) {
            Text(title)
               .font(.caption)
               .foregroundStyle(Palette.textMuted)
            Text(value)
               .font(.body)
               .foregroundStyle(Palette.text)
         }
         Spacer(minLength: 8)
         Image(systemName: "chevron.down")
            .font(.footnote)
            .fontWeight(.semibold)
            .foregroundStyle(Palette.accentText)
            .accessibilityHidden(true)
      }
      .padding(.horizontal, 12)
      .frame(maxWidth: .infinity, minHeight: 44, alignment: .leading)
      .background(Palette.panel, in: CutCorner(cut: 8))
   }
}

private func obtainChip(_ obtain: Persona.Obtain) -> String? {
   switch obtain {
   case .fuse: nil
   case .special: "Special"
   case .treasure: "Treasure"
   case .dlc: "DLC"
   }
}
