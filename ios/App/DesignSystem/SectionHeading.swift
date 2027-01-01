import SwiftUI

struct SectionHeading: View {
   let title: String
   var count: Int? = nil

   var body: some View {
      HStack(alignment: .center, spacing: 8) {
         SlantedBar()
            .fill(Palette.accentFill)
            .frame(width: 8)
            .accessibilityHidden(true)
         Text(title)
            .font(GuideFont.heading(.title3))
            .textCase(.uppercase)
            .foregroundStyle(Palette.text)
            .frame(maxWidth: .infinity, alignment: .leading)
         if let count {
            Text("\(count)")
               .font(.title3.monospacedDigit().weight(.bold))
               .foregroundStyle(Palette.textMuted)
         }
      }
      .accessibilityElement(children: .combine)
      .accessibilityAddTraits(.isHeader)
   }
}
