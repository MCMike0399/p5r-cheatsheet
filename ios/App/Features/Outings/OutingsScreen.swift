import GuideKit
import SwiftUI

private enum OutingPage: String, CaseIterable, Hashable, Identifiable {
   case calendar
   case confidant
   case jazz

   var id: String { rawValue }

   var label: String {
      switch self {
      case .calendar: "Calendar"
      case .confidant: "By confidant"
      case .jazz: "Jazz Club"
      }
   }
}

struct OutingsScreen: View {
   @Environment(\.guideLibrary) private var library
   @Environment(\.dynamicTypeSize) private var dynamicTypeSize
   @State private var page: OutingPage = .calendar
   @State private var kinds: Set<Outing.Kind> = []

   var body: some View {
      VStack(spacing: 0) {
         viewPicker
         if page != .jazz {
            ArcanaToggle()
               .padding(.horizontal, 16)
               .padding(.vertical, 8)
               .frame(maxWidth: .infinity, minHeight: 44, alignment: .leading)
         }
         Group {
            if page == .jazz {
               jazzPage
            } else {
               outingList
            }
         }
         .frame(maxHeight: .infinity)
      }
      .readableColumn()
      .background(Palette.background.ignoresSafeArea())
      .navigationTitle(page == .jazz ? "Jazz Club" : "Outings")
      .navigationBarTitleDisplayMode(.inline)
      .toolbar {
         if page != .jazz {
            ToolbarItem(placement: .primaryAction) {
               kindMenu
            }
         }
      }
   }

   private var viewPicker: some View {
      ViewThatFits(in: .horizontal) {
         Picker("Outing view", selection: $page) {
            ForEach(OutingPage.allCases) { item in
               Text(item.label).tag(item)
            }
         }
         .pickerStyle(.segmented)
         .fixedSize(horizontal: true, vertical: false)

         VStack(spacing: 8) {
            ForEach(OutingPage.allCases) { item in
               pageButton(item)
            }
         }
      }
      .padding(.horizontal, 16)
      .padding(.top, 8)
   }

   @ViewBuilder
   private func pageButton(_ item: OutingPage) -> some View {
      let button = Button {
         page = item
      } label: {
         Text(item.label)
            .font(.body.weight(.semibold))
            .frame(maxWidth: .infinity, minHeight: 44)
      }
      .tint(Palette.accentFill)
      if page == item {
         button.buttonStyle(.borderedProminent).accessibilityAddTraits(.isSelected)
      } else {
         button.buttonStyle(.bordered)
      }
   }

   private var kindMenu: some View {
      Menu {
         Button {
            kinds.removeAll()
         } label: {
            if kinds.isEmpty {
               Label("All", systemImage: "checkmark")
            } else {
               Text("All")
            }
         }
         Section("Kinds") {
            ForEach(Outing.Kind.allCases, id: \.self) { kind in
               Button {
                  if kinds.contains(kind) {
                     kinds.remove(kind)
                  } else {
                     kinds.insert(kind)
                  }
               } label: {
                  if kinds.contains(kind) {
                     Label(kind.label, systemImage: "checkmark")
                  } else {
                     Text(kind.label)
                  }
               }
            }
         }
      } label: {
         Label(kindMenuTitle, systemImage: "line.3.horizontal.decrease.circle")
            .labelStyle(.titleAndIcon)
      }
      .accessibilityIdentifier("outings.kinds")
      .accessibilityLabel("Kinds")
      .accessibilityValue(kindMenuTitle)
   }

   private var kindMenuTitle: String {
      if kinds.isEmpty { return "All kinds" }
      let names = Outing.Kind.allCases.filter { kinds.contains($0) }.map(\.label)
      if names.count <= 2 { return names.joined(separator: ", ") }
      return "\(names.count) kinds"
   }

   private var outingList: some View {
      let shown = OutingLists.matching(library?.guide.outings ?? [], kinds: kinds)
      let calendar = OutingLists.calendar(shown)
      let groups = OutingLists.byConfidant(shown, confidants: library?.guide.confidants ?? [])
      return ScrollView {
         LazyVStack(alignment: .leading, spacing: 12, pinnedViews: [.sectionHeaders]) {
            Section {
               InvitationTip()
                  .padding(.horizontal, 16)
                  .padding(.bottom, 8)
            } header: {
               sectionHeader("Outings & Invitations", count: library?.guide.outings.count, identifier: "outings.heading")
            }
            if page == .calendar {
               datedSection(title: "Fixed dates", identifier: "outings.fixedDates", outings: calendar.fixed)
               datedSection(title: "Any free day", identifier: "outings.anytime", outings: calendar.anytime)
            } else {
               ForEach(groups) { group in
                  Section {
                     ForEach(group.outings) { outing in
                        OutingCard(outing: outing, showsConfidant: false)
                           .padding(.horizontal, 16)
                     }
                  } header: {
                     sectionHeader(
                        group.confidant.name, count: group.outings.count,
                        identifier: "outings.confidant.\(group.confidant.id.rawValue)")
                  }
               }
            }
         }
         .padding(.bottom, 12)
      }
      .accessibilityIdentifier("outings.scroll")
   }

   private var jazzPage: some View {
      ScrollView {
         VStack(alignment: .leading, spacing: 16) {
            InvitationTip()
            JazzClubDetails(jazz: library?.guide.jazzClub, columns: skillColumns)
         }
         .padding()
      }
      .accessibilityIdentifier("outings.scroll")
   }

   private var skillColumns: [GridItem] {
      if dynamicTypeSize.isAccessibilitySize {
         [GridItem(.flexible(), alignment: .leading)]
      } else {
         [GridItem(.adaptive(minimum: 180), spacing: 8, alignment: .leading)]
      }
   }

   private func datedSection(title: String, identifier: String, outings: [Outing]) -> some View {
      Section {
         ForEach(outings) { outing in
            OutingCard(outing: outing, showsConfidant: true)
               .padding(.horizontal, 16)
         }
      } header: {
         sectionHeader(title, count: outings.count, identifier: identifier)
      }
   }

   private func sectionHeader(_ title: String, count: Int?, identifier: String) -> some View {
      SectionHeading(title: title, count: count)
         .padding(.horizontal, 16)
         .padding(.vertical, 8)
         .frame(maxWidth: .infinity, alignment: .leading)
         .background(Palette.background)
         .accessibilityIdentifier(identifier)
   }
}

struct OutingDetail: View {
   let id: Outing.ID
   let query: String?

   @Environment(\.guideLibrary) private var library

   var body: some View {
      ScrollView {
         if let outing = library?.guide.outings.first(where: { $0.id == id }) {
            OutingCard(outing: outing, query: query, showsConfidant: true)
               .padding()
         } else {
            Text("This event isn't in the guide.")
               .font(.body)
               .foregroundStyle(Palette.textMuted)
               .frame(maxWidth: .infinity, alignment: .leading)
               .padding()
         }
      }
      .background(Palette.background.ignoresSafeArea())
      .navigationTitle("Outing")
      .navigationBarTitleDisplayMode(.inline)
   }
}

#Preview("Outings") {
   OutingsPreview()
}

#Preview("Dark") {
   OutingsPreview().preferredColorScheme(.dark)
}

#Preview("Largest text") {
   OutingsPreview().dynamicTypeSize(.accessibility5)
}

private struct OutingsPreview: View {
   private let library = GuideLibrary.load()

   var body: some View {
      NavigationStack {
         OutingsScreen()
      }
      .environment(\.guideLibrary, library)
      .tint(Palette.accentText)
   }
}
