import SwiftUI

struct CrosswordsScreen: View {
   let query: String?

   var body: some View {
      PlaceholderScreen(title: "Crosswords", detail: query)
   }
}

struct DartsScreen: View {
   var body: some View {
      PlaceholderScreen(title: "Darts")
   }
}

struct TwinOutingsScreen: View {
   var body: some View {
      PlaceholderScreen(title: "Justine & Caroline")
   }
}

struct AboutScreen: View {
   var body: some View {
      let version = Bundle.main.object(forInfoDictionaryKey: "CFBundleShortVersionString") as? String ?? ""
      let build = Bundle.main.object(forInfoDictionaryKey: "CFBundleVersion") as? String ?? ""
      PlaceholderScreen(title: "About", detail: "\(version) (\(build))")
   }
}
