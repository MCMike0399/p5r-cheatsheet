import SwiftUI

@main
struct P5RGuideApp: App {
   @FocusedValue(\.selectedTab) private var selectedTab
   @FocusedValue(\.searchRequest) private var searchRequest

   var body: some Scene {
      WindowGroup {
         RootView()
      }
      .commands {
         CommandMenu("Navigate") {
            tabButton("Home", tab: .home, key: "1")
            tabButton("Confidants", tab: .confidants, key: "2")
            tabButton("Outings", tab: .outings, key: "3")
            tabButton("Negotiate", tab: .negotiate, key: "4")
            tabButton("Fusion", tab: .fusion, key: "5")
            Divider()
            Button("Search") {
               selectedTab?.wrappedValue = .home
               searchRequest?.wrappedValue += 1
            }
            .keyboardShortcut("k", modifiers: .command)
         }
      }
   }

   private func tabButton(_ title: String, tab: AppTab, key: KeyEquivalent) -> some View {
      Button(title) { selectedTab?.wrappedValue = tab }
         .keyboardShortcut(key, modifiers: .command)
   }
}
