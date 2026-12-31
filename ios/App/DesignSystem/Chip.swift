import SwiftUI

struct Chip: View {
   let text: String
   var tint: Color = Palette.accentText

   var body: some View {
      Text(text)
         .font(.footnote.weight(.semibold))
         .foregroundStyle(tint)
         .padding(.horizontal, 8)
         .padding(.vertical, 4)
         .background(tint.opacity(0.16), in: CutCorner(cut: 8))
   }
}
