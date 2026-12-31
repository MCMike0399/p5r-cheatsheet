import SwiftUI
import GuideKit

struct HomeScreen: View {
   @Environment(\.guideLibrary) private var library
   @Environment(\.searchRequestID) private var searchRequestID
   @FocusState private var searchFocused: Bool
   @State private var query = ""

   var body: some View {
      ScrollView {
         VStack(alignment: .leading, spacing: 16) {
            TextField("Search", text: $query)
               .textFieldStyle(.roundedBorder)
               .focused($searchFocused)
               .accessibilityLabel("Search")
            PlaceholderScreen(
               title: "Home",
               detail: counted(library?.guide.confidants.count, "confidants")
            )
            .frame(minHeight: 160)
            NavigationLink("Crosswords", value: Route.crosswords(query: nil))
            NavigationLink("Darts", value: Route.darts)
            NavigationLink("Justine & Caroline", value: Route.twinOutings)
            NavigationLink("Jazz Club", value: Route.jazzClub)
            NavigationLink("About", value: Route.about)
         }
         .padding()
      }
      .background(Palette.background)
      .navigationTitle("Home")
      .onChange(of: searchRequestID) { _, _ in
         searchFocused = true
      }
   }
}
