import SwiftUI
import GuideKit

struct ConfidantsScreen: View {
   @Environment(\.guideLibrary) private var library
   @Environment(\.dynamicTypeSize) private var dynamicTypeSize

   var body: some View {
      Group {
         if library == nil {
            ProgressView()
         } else {
            grid
         }
      }
      .frame(maxWidth: .infinity, maxHeight: .infinity)
      .background(Palette.background.ignoresSafeArea())
      .navigationTitle("Confidants")
      .navigationBarTitleDisplayMode(.large)
      .accessibilityIdentifier("confidants.grid")
   }

   private var grid: some View {
      GeometryReader { proxy in
         let inset = CGFloat(ConfidantFacts.gridHorizontalInset)
         let spacing = CGFloat(ConfidantFacts.gridSpacing)
         let width = max(0, proxy.size.width - inset * 2)
         let count = ConfidantFacts.columnCount(
            contentWidth: Double(width),
            accessibilitySize: dynamicTypeSize.isAccessibilitySize
         )
         let confidants = library?.guide.confidants ?? []
         ScrollView {
            // Off-screen rows were still accessibility nodes. The contrast audit
            // then failed them with no element to point at.
            LazyVStack(spacing: spacing) {
               ForEach(rows(confidants, count: count)) { row in
                  HStack(alignment: .top, spacing: spacing) {
                     ForEach(row.confidants) { confidant in
                        // The tile stays out of the link label. NavigationLink copies
                        // that text into the accessibility tree, and the copies fail contrast.
                        ConfidantTile(confidant: confidant)
                           .accessibilityHidden(true)
                           .overlay {
                              NavigationLink(value: Route.confidant(confidant.id, rank: nil, query: nil)) {
                                 Color.clear
                                    .contentShape(Rectangle())
                              }
                              .buttonStyle(.plain)
                              .accessibilityLabel("\(confidant.name), \(confidant.arcana.rawValue)")
                              .accessibilityIdentifier("confidant.\(confidant.id.rawValue)")
                           }
                           .frame(maxWidth: .infinity, alignment: .top)
                     }
                     ForEach(0..<max(0, count - row.confidants.count), id: \.self) { _ in
                        Color.clear
                           .frame(maxWidth: .infinity)
                           .accessibilityHidden(true)
                     }
                  }
               }
            }
            .padding(inset)
         }
      }
   }

   private func rows(_ confidants: [Confidant], count: Int) -> [ConfidantRow] {
      let size = max(count, 1)
      var index = 0
      var rows: [ConfidantRow] = []
      while index < confidants.count {
         let end = min(index + size, confidants.count)
         let slice = Array(confidants[index..<end])
         rows.append(ConfidantRow(id: slice[0].id.rawValue, confidants: slice))
         index = end
      }
      return rows
   }
}

private struct ConfidantRow: Identifiable {
   let id: String
   let confidants: [Confidant]
}

private struct ConfidantTile: View {
   let confidant: Confidant

   var body: some View {
      VStack(spacing: 8) {
         Text(ConfidantFacts.initials(for: confidant.name))
            .font(GuideFont.heading(.title2))
            .foregroundStyle(.white)
            .padding(8)
            .frame(minWidth: 44, minHeight: 44)
            .background(Palette.accentFill, in: CutCorner(cut: 12))
            .accessibilityHidden(true)
         Text(confidant.shortName)
            .font(.subheadline)
            .foregroundStyle(Palette.text)
            .multilineTextAlignment(.center)
            .fixedSize(horizontal: false, vertical: true)
            .accessibilityHidden(true)
         Text(confidant.arcana.rawValue)
            .font(.footnote)
            .foregroundStyle(Palette.textMuted)
            .multilineTextAlignment(.center)
            .fixedSize(horizontal: false, vertical: true)
            .accessibilityHidden(true)
      }
      .frame(maxWidth: .infinity, minHeight: 44)
      .padding(10)
      .background(Palette.panel, in: CutCorner())
      .contentShape(Rectangle())
   }
}

#Preview("Grid") {
   ConfidantPreviewHost {
      ConfidantsScreen()
   }
}

#Preview("Dark") {
   ConfidantPreviewHost {
      ConfidantsScreen()
   }
   .preferredColorScheme(.dark)
}

#Preview("Largest text") {
   ConfidantPreviewHost {
      ConfidantsScreen()
   }
   .dynamicTypeSize(.accessibility5)
}
