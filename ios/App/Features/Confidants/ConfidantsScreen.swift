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
         let width = max(0, proxy.size.width - inset * 2)
         ScrollView {
            LazyVGrid(columns: columns(for: width), spacing: CGFloat(ConfidantFacts.gridSpacing)) {
               ForEach(library?.guide.confidants ?? []) { confidant in
                  NavigationLink(value: Route.confidant(confidant.id, rank: nil, query: nil)) {
                     ConfidantTile(confidant: confidant)
                  }
                  .buttonStyle(.plain)
               }
            }
            .padding(inset)
         }
      }
   }

   private func columns(for width: CGFloat) -> [GridItem] {
      let count = ConfidantFacts.columnCount(
         contentWidth: Double(width),
         accessibilitySize: dynamicTypeSize.isAccessibilitySize
      )
      let spacing = CGFloat(ConfidantFacts.gridSpacing)
      return Array(repeating: GridItem(.flexible(), spacing: spacing), count: count)
   }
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
         Text(confidant.shortName)
            .font(.subheadline.weight(.semibold))
            .foregroundStyle(Palette.text)
            .multilineTextAlignment(.center)
            .fixedSize(horizontal: false, vertical: true)
         Text(confidant.arcana.rawValue)
            .font(.footnote)
            .foregroundStyle(Palette.textMuted)
            .multilineTextAlignment(.center)
            .fixedSize(horizontal: false, vertical: true)
      }
      .frame(maxWidth: .infinity, minHeight: 44)
      .padding(10)
      .background(Palette.panel, in: CutCorner())
      .contentShape(Rectangle())
      .accessibilityElement(children: .ignore)
      .accessibilityLabel("\(confidant.name), \(confidant.arcana.rawValue)")
      .accessibilityIdentifier("confidant.\(confidant.id.rawValue)")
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
