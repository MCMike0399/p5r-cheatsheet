import SwiftUI

/// Same key and default as the PWA (`usePersistedState("p5r.arcanaMatch", true)`).
enum GuideSettings {
   static let arcanaMatchKey = "p5r.arcanaMatch"
}

struct ArcanaToggle: View {
   @AppStorage(GuideSettings.arcanaMatchKey) private var arcanaMatch = true

   var body: some View {
      Toggle("Matching Persona", isOn: $arcanaMatch)
         .font(.body)
         .foregroundStyle(Palette.text)
         .tint(Palette.accentText)
         .sensoryFeedback(.selection, trigger: arcanaMatch)
   }
}
