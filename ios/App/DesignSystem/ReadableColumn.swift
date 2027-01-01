import SwiftUI

/// Centres a column of about 700 points on iPad. Narrower phones stay full width.
struct ReadableColumn: ViewModifier {
   func body(content: Content) -> some View {
      content
         .frame(maxWidth: 700)
         .frame(maxWidth: .infinity)
   }
}

extension View {
   func readableColumn() -> some View {
      modifier(ReadableColumn())
   }
}
