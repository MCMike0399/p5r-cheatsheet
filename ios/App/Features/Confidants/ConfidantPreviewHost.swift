import GuideKit
import SwiftUI

struct ConfidantPreviewHost<Content: View>: View {
   @State private var library: GuideLibrary
   @ViewBuilder var content: () -> Content

   init(@ViewBuilder content: @escaping () -> Content) {
      _library = State(initialValue: GuideLibrary.load())
      self.content = content
   }

   var body: some View {
      NavigationStack {
         content()
      }
      .environment(\.guideLibrary, library)
      .tint(Palette.accentText)
      .background(Palette.background)
   }
}
