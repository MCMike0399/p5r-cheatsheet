import SwiftUI

/// Temporary body for a screen a later slice replaces. The type and its parameters stay.
struct PlaceholderScreen: View {
   let title: String
   var detail: String? = nil

   var body: some View {
      VStack(alignment: .leading, spacing: 12) {
         Text(title)
            .font(GuideFont.heading(.largeTitle))
            .textCase(.uppercase)
            .foregroundStyle(Palette.text)
         if let detail {
            Text(detail)
               .font(.body)
               .foregroundStyle(Palette.textMuted)
         }
      }
      .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topLeading)
      .padding()
      .background(Palette.background)
   }
}

func counted(_ value: Int?, _ label: String) -> String {
   "\(value ?? 0) \(label)"
}
