import SwiftUI
import GuideKit

struct OutingsScreen: View {
   @Environment(\.guideLibrary) private var library

   var body: some View {
      PlaceholderScreen(title: "Outings", detail: counted(library?.guide.outings.count, "outings"))
   }
}

struct OutingDetail: View {
   let id: Outing.ID
   let query: String?

   var body: some View {
      PlaceholderScreen(title: "Outing", detail: [id, query ?? ""].filter { !$0.isEmpty }.joined(separator: " · "))
   }
}

struct OutingCard: View {
   let outing: Outing
   var query: String? = nil
   var showsConfidant: Bool = false

   var body: some View {
      Panel {
         VStack(alignment: .leading, spacing: 4) {
            if showsConfidant {
               Text(outing.confidant.rawValue)
                  .font(.caption)
                  .foregroundStyle(Palette.textMuted)
            }
            HighlightedText(outing.title, query: query)
               .foregroundStyle(Palette.text)
         }
      }
   }
}

struct JazzClubScreen: View {
   var body: some View {
      PlaceholderScreen(title: "Jazz Club")
   }
}
