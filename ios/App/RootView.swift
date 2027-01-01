import SwiftUI
import GuideKit

enum AppTab: String, Hashable {
   case home, confidants, outings, negotiate, fusion
}

private struct SelectedTabKey: FocusedValueKey {
   typealias Value = Binding<AppTab>
}

private struct SearchRequestKey: FocusedValueKey {
   typealias Value = Binding<Int>
}

extension FocusedValues {
   var selectedTab: Binding<AppTab>? {
      get { self[SelectedTabKey.self] }
      set { self[SelectedTabKey.self] = newValue }
   }

   /// Incremented by ⌘K. Home watches `searchRequestID` and focuses its field.
   var searchRequest: Binding<Int>? {
      get { self[SearchRequestKey.self] }
      set { self[SearchRequestKey.self] = newValue }
   }
}

extension EnvironmentValues {
   @Entry var guideLibrary: GuideLibrary? = nil
   /// Changes when the user presses ⌘K. Home should focus search when it changes.
   @Entry var searchRequestID: Int = 0
}

struct RootView: View {
   @State private var library: GuideLibrary?
   @SceneStorage("p5r.selectedTab") private var tab: AppTab = .home
   @State private var searchRequestID = 0

   var body: some View {
      Group {
         if library != nil {
            GuideTabs(tab: $tab)
         } else {
            ProgressView()
         }
      }
      .frame(maxWidth: .infinity, maxHeight: .infinity)
      // A sibling that ignores the safe area makes the whole ZStack ignore it, so rows
      // draw under the navigation bar and the tab bar and fail the contrast audit.
      .background(Palette.background.ignoresSafeArea())
      .tint(Palette.accentText)
      .environment(\.guideLibrary, library)
      .environment(\.searchRequestID, searchRequestID)
      .focusedSceneValue(\.selectedTab, $tab)
      .focusedSceneValue(\.searchRequest, $searchRequestID)
      .task {
         guard library == nil else { return }
         let loaded = await Task.detached(priority: .userInitiated) {
            GuideLibrary.load()
         }.value
         library = loaded
      }
   }
}

private struct GuideTabs: View {
   @Binding var tab: AppTab

   var body: some View {
      TabView(selection: $tab) {
         Tab("Home", systemImage: "house", value: AppTab.home) {
            stack { HomeScreen() }
         }
         Tab("Confidants", systemImage: "person.2", value: AppTab.confidants) {
            stack { ConfidantsScreen() }
         }
         Tab("Outings", systemImage: "calendar", value: AppTab.outings) {
            stack { OutingsScreen() }
         }
         Tab("Negotiate", systemImage: "bubble.left.and.bubble.right", value: AppTab.negotiate) {
            stack { NegotiationsScreen() }
         }
         Tab("Fusion", systemImage: "arrow.triangle.merge", value: AppTab.fusion) {
            stack { FusionScreen() }
         }
      }
      .tabViewStyle(.sidebarAdaptable)
   }

   private func stack<Content: View>(@ViewBuilder content: () -> Content) -> some View {
      NavigationStack {
         content()
            .navigationDestination(for: Route.self) { route in
               RouteView(route: route)
            }
      }
   }
}
