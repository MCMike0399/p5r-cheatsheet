import SwiftUI
import GuideKit

struct NegotiationsScreen: View {
   @Environment(\.guideLibrary) private var library

   var body: some View {
      PlaceholderScreen(title: "Negotiate", detail: counted(library?.guide.negotiations.count, "questions"))
   }
}

struct NegotiationDetail: View {
   let id: Negotiation.ID
   let query: String?

   var body: some View {
      PlaceholderScreen(title: "Negotiation", detail: [id, query ?? ""].filter { !$0.isEmpty }.joined(separator: " · "))
   }
}
