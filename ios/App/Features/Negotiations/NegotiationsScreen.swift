import SwiftUI
import GuideKit

struct NegotiationsScreen: View {
   @Environment(\.guideLibrary) private var library
   @State private var personality: Personality?
   @State private var shadow: String?
   @State private var query = ""
   @State private var debouncedQuery = ""
   @State private var showingShadows = false

   var body: some View {
      Group {
         if let library {
            loaded(library)
         } else {
            ProgressView()
         }
      }
      .background(Palette.background.ignoresSafeArea())
      .navigationTitle("Negotiate")
      .toolbarTitleDisplayMode(.inline)
      .searchable(text: $query, placement: .navigationBarDrawer(displayMode: .always), prompt: "Question, answer, shadow")
      .autocorrectionDisabled()
      .textInputAutocapitalization(.never)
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
      let negotiations = library.guide.negotiations
      let shadows = NegotiationBrowse.shadows(in: negotiations)
      let shown = NegotiationBrowse.matching(negotiations, shadow: shadow, query: debouncedQuery)
      let highlight = FoldedQuery.needle(debouncedQuery) == nil ? nil : debouncedQuery

      return VStack(alignment: .leading, spacing: 12) {
         Text("Negotiate")
            .font(GuideFont.heading(.largeTitle))
            .textCase(.uppercase)
            .foregroundStyle(Palette.text)
            .padding(.horizontal, 16)
            .accessibilityAddTraits(.isHeader)

         filterRow
            .padding(.horizontal, 16)

         Text("\(shown.count) of \(negotiations.count) questions")
            .font(.subheadline)
            .monospacedDigit()
            .foregroundStyle(Palette.textMuted)
            .padding(.horizontal, 16)
            .accessibilityIdentifier("negotiation.count")

         questionList(shown, highlight: highlight)
      }
      .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topLeading)
      .sheet(isPresented: $showingShadows) {
         ShadowPicker(shadows: shadows, selection: $shadow)
      }
   }

   @Environment(\.dynamicTypeSize) private var dynamicTypeSize

   @ViewBuilder private var filterRow: some View {
      if dynamicTypeSize.isAccessibilitySize {
         VStack(spacing: 8) {
            personalityMenu
            shadowMenu
         }
      } else {
         HStack(spacing: 8) {
            personalityMenu
            shadowMenu
         }
      }
   }

   private var personalityMenu: some View {
      Menu {
         Button("All") { personality = nil }
         ForEach(Personality.allCases, id: \.self) { item in
            Button(personalityMenuTitle(item)) { personality = item }
         }
      } label: {
         FilterMenuLabel(title: "Personality", value: personality.map(personalityMenuTitle) ?? "All")
      }
      .buttonStyle(.plain)
      .accessibilityIdentifier("negotiation.personality")
      .accessibilityLabel("Personality")
      .accessibilityValue(personality.map(personalityMenuTitle) ?? "All")
   }

   private var shadowMenu: some View {
      Button {
         showingShadows = true
      } label: {
         FilterMenuLabel(title: "Shadow", value: shadow ?? "All")
      }
      .buttonStyle(.plain)
      .accessibilityIdentifier("negotiation.shadow")
      .accessibilityLabel("Shadow")
      .accessibilityValue(shadow ?? "All")
   }

   @ViewBuilder
   private func questionList(_ shown: [Negotiation], highlight: String?) -> some View {
      if shown.isEmpty {
         Text("No questions match.")
            .font(.body)
            .foregroundStyle(Palette.textMuted)
            .frame(maxWidth: .infinity, maxHeight: .infinity)
      } else {
         List(shown) { negotiation in
            NegotiationCard(negotiation: negotiation, personality: personality, query: highlight)
               .listRowInsets(EdgeInsets(top: 6, leading: 16, bottom: 6, trailing: 16))
               .listRowBackground(Color.clear)
               .listRowSeparator(.hidden)
         }
         .listStyle(.plain)
         .scrollContentBackground(.hidden)
         .background(Palette.background)
         .frame(maxWidth: .infinity, maxHeight: .infinity)
      }
   }
}

struct NegotiationDetail: View {
   let id: Negotiation.ID
   let query: String?

   @Environment(\.guideLibrary) private var library

   var body: some View {
      Group {
         if let negotiation = library?.guide.negotiations.first(where: { $0.id == id }) {
            ScrollView {
               NegotiationCard(negotiation: negotiation, personality: nil, query: query)
                  .padding(16)
            }
         } else {
            Text("That question isn't in this guide.")
               .font(.body)
               .foregroundStyle(Palette.textMuted)
               .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topLeading)
               .padding(16)
         }
      }
      .background(Palette.background.ignoresSafeArea())
      .navigationTitle("Negotiate")
      .toolbarTitleDisplayMode(.inline)
   }
}

private struct ShadowPicker: View {
   let shadows: [String]
   @Binding var selection: String?
   @Environment(\.dismiss) private var dismiss
   @State private var query = ""

   var body: some View {
      NavigationStack {
         List {
            choice("All shadows", value: nil)
            ForEach(filtered, id: \.self) { name in
               choice(name, value: name)
            }
         }
         .listStyle(.plain)
         .scrollContentBackground(.hidden)
         .background(Palette.background)
         .navigationTitle("Shadow")
         .toolbarTitleDisplayMode(.inline)
         .searchable(text: $query, placement: .navigationBarDrawer(displayMode: .always), prompt: "Shadow name")
         .autocorrectionDisabled()
         .textInputAutocapitalization(.never)
      }
      .presentationDragIndicator(.visible)
   }

   private var filtered: [String] {
      guard let needle = FoldedQuery.needle(query) else { return shadows }
      return shadows.filter { TextFold.fold($0).contains(needle) }
   }

   private func choice(_ title: String, value: String?) -> some View {
      Button {
         selection = value
         dismiss()
      } label: {
         HStack(spacing: 12) {
            Text(title)
               .font(.body)
               .foregroundStyle(Palette.text)
               .frame(maxWidth: .infinity, alignment: .leading)
            if selection == value {
               Image(systemName: "checkmark")
                  .foregroundStyle(Palette.accentText)
                  .accessibilityHidden(true)
            }
         }
         .frame(minHeight: 44)
         .contentShape(Rectangle())
      }
      .buttonStyle(.plain)
      .accessibilityLabel(title)
      .accessibilityIdentifier(value.map { "shadow.\($0)" } ?? "shadow.all")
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
               .multilineTextAlignment(.leading)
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


