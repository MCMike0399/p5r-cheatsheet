import SwiftUI
import GuideKit

struct FusionScreen: View {
   @Environment(\.guideLibrary) private var library

   var body: some View {
      PlaceholderScreen(title: "Fusion", detail: counted(library?.guide.personas.count, "personas"))
   }
}

struct PersonaDetail: View {
   let id: Persona.ID

   var body: some View {
      PlaceholderScreen(title: "Persona", detail: id)
   }
}
