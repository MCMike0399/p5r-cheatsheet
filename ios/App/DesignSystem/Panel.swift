import SwiftUI

struct Panel<Content: View>: View {
   @ViewBuilder var content: () -> Content

   var body: some View {
      content()
         .padding(12)
         .frame(maxWidth: .infinity, alignment: .leading)
         .background(Palette.panel, in: CutCorner())
   }
}
