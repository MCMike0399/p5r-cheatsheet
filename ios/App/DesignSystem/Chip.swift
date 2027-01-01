import SwiftUI

struct Chip: View {
   let text: String
   var tint: Color = Palette.accentText

   @Environment(\.colorScheme) private var colorScheme

   private var wash: Double { AccentWash.amount(colorScheme) }

   var body: some View {
      Text(text)
         .font(.footnote.weight(.semibold))
         .foregroundStyle(tint)
         .padding(.horizontal, 8)
         .padding(.vertical, 4)
         .background(tint.opacity(wash), in: CutCorner(cut: 8))
   }
}

/// Dark red on a dark panel is about 4.7:1 with no wash. A 16% wash drops that
/// red under 4.5:1, so chips and outing badges keep the dark wash faint.
enum AccentWash {
   static func amount(_ scheme: ColorScheme) -> Double {
      scheme == .dark ? 0.04 : 0.16
   }
}
