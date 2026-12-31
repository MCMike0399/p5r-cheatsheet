import SwiftUI
import GuideKit

struct ConfidantsScreen: View {
   @Environment(\.guideLibrary) private var library

   var body: some View {
      PlaceholderScreen(title: "Confidants", detail: counted(library?.guide.confidants.count, "confidants"))
   }
}

struct ConfidantDetail: View {
   let id: Confidant.ID
   let rank: Rank.ID?
   let query: String?

   var body: some View {
      PlaceholderScreen(title: "Confidant", detail: [id.rawValue, rank ?? "", query ?? ""].filter { !$0.isEmpty }.joined(separator: " · "))
   }
}
