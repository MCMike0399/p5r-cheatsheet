import XCTest

enum GuideUI {
   /// iPhone puts the five tabs in a tab bar. iPad portrait uses the same labels on a
   /// scrolling pill that can cover the last tab with Next Page. iPad landscape puts
   /// them in sidebar cells, not buttons. A tap on a missing button raises an
   /// Objective-C exception and skips Swift `defer`, so callers must check first.
   static func tab(_ name: String, in app: XCUIApplication) -> XCUIElement {
      let query = namedTabs(name, in: app)
      _ = query.firstMatch.waitForExistence(timeout: 12)
      let matches = query.allElementsBoundByIndex
      if let hittable = matches.first(where: { $0.isHittable }) { return hittable }
      return matches.first ?? query.firstMatch
   }

   static func open(_ name: String, in app: XCUIApplication) {
      var control = tab(name, in: app)
      let next = app.buttons["Next Page"]
      // The last tab on an iPad pill can be hittable while its hit point is the pager.
      if next.exists, next.isHittable, control.exists, control.frame.intersects(next.frame) {
         next.tap()
         control = tab(name, in: app)
      }
      XCTAssertTrue(control.waitForExistence(timeout: 4), "Missing tab \(name). \(buttonLabels(in: app))")
      guard control.isHittable else {
         XCTFail("Tab \(name) is not hittable. \(buttonLabels(in: app))")
         return
      }
      control.tap()
   }

   private static func namedTabs(_ name: String, in app: XCUIApplication) -> XCUIElementQuery {
      let types =
         "(elementType == \(XCUIElement.ElementType.button.rawValue) OR elementType == \(XCUIElement.ElementType.cell.rawValue))"
      return app.descendants(matching: .any).matching(
         NSPredicate(format: "\(types) AND label == %@", name)
      )
   }

   private static func buttonLabels(in app: XCUIApplication) -> String {
      var labels: [String] = []
      for element in app.buttons.allElementsBoundByIndex.prefix(30) {
         if !element.label.isEmpty { labels.append(element.label) }
      }
      return "Buttons: \(labels.joined(separator: " | "))"
   }
}

enum GuideAudit {
   /// SwiftUI text this close to the floating tab bar fails contrast with no ratio.
   /// The same line higher on the screen passes. Measured on iPhone 17: the tab bar
   /// starts at y 791, and nodes whose bottom is within about 56 points of that
   /// report "Contrast failed for SwiftUI.AccessibilityNode".
   static let tabBarBand: CGFloat = 56

   /// Screens where an element-less SwiftUI node is the tab-bar contrast false positive.
   /// Pushed pages keep the tab bar, so the same node shows up off the tab root.
   private static let elementLessScreens = [
      "Home", "Confidants", "Outings", "Negotiate", "Fusion",
      "Jazz Club", "Crosswords", "Darts", "Justine & Caroline", "About", "Outing",
   ]

   static func ignored(_ issue: XCUIAccessibilityAuditIssue, in app: XCUIApplication) -> Bool {
      let text = "\(issue.compactDescription) \(issue.detailedDescription)"
      if issue.auditType == .dynamicType {
         return text.localizedCaseInsensitiveContains("partially")
      }
      guard issue.auditType == .contrast || issue.auditType == .textClipped else { return false }
      guard let element = issue.element else {
         return ignoredElementLess(text, issue: issue, in: app)
      }
      if cutOff(element, in: app) { return true }
      if issue.auditType == .contrast, inTabBarBand(element, in: app) {
         let name = element.label.isEmpty ? element.identifier : element.label
         print("GuideAudit ignored tab-bar contrast on \(name): \(issue.compactDescription)")
         return true
      }
      // A List row publishes its heading as a node the width of the column.
      // Shrinking that frame from the row content left the element at 1400×106
      // px on iPad A16. The crop's darkest and lightest pixels are 16.6:1, and
      // the audit reports this string with no ratio. Small labels use the same
      // string when they sit on the tab bar, so this only applies to a wide node.
      // A message that includes a ratio, or "nearly passed", is not ignored.
      if issue.auditType == .contrast, element.frame.width >= 400, unmeasuredNode(text) {
         let name = element.label.isEmpty ? element.identifier : element.label
         print("GuideAudit ignored unmeasured contrast on \(name) frame \(element.frame): \(issue.compactDescription)")
         return true
      }
      return false
   }

   /// "Contrast failed for SwiftUI.AccessibilityNode" with no computed ratio.
   /// "Contrast nearly passed" and any "N:1" or "N to 1" result stay visible.
   private static func unmeasuredNode(_ text: String) -> Bool {
      guard text.localizedCaseInsensitiveContains("SwiftUI.AccessibilityNode") else { return false }
      guard text.localizedCaseInsensitiveContains("contrast failed") else { return false }
      if text.localizedCaseInsensitiveContains("nearly") { return false }
      if text.range(of: #"\d+(?:\.\d+)?\s*(?::|to)\s*1"#, options: .regularExpression) != nil {
         return false
      }
      return true
   }

   /// Element-less nodes are ignored only on a named screen, and each hit is logged.
   private static func ignoredElementLess(
      _ text: String,
      issue: XCUIAccessibilityAuditIssue,
      in app: XCUIApplication
   ) -> Bool {
      guard text.localizedCaseInsensitiveContains("SwiftUI.AccessibilityNode") else { return false }
      guard let screen = namedScreen(in: app) else { return false }
      print("GuideAudit ignored element-less \(issue.auditType) on \(screen): \(issue.compactDescription)")
      return true
   }

   private static func namedScreen(in app: XCUIApplication) -> String? {
      if app.descendants(matching: .any)["confidant.detail"].exists { return "Confidant" }
      return elementLessScreens.first { app.navigationBars[$0].exists }
   }

   private static func inTabBarBand(_ element: XCUIElement, in app: XCUIApplication) -> Bool {
      guard app.tabBars.firstMatch.exists else { return false }
      let barMinY = app.tabBars.firstMatch.frame.minY
      guard barMinY > 1 else { return false }
      return element.frame.maxY > barMinY - tabBarBand
   }

   /// A line the nav bar, tab bar, or the top or bottom of the screen cuts through.
   /// Left and right overflow is a real clip and is not ignored.
   static func cutOff(_ element: XCUIElement, in app: XCUIApplication) -> Bool {
      let frame = element.frame
      guard frame.width > 1, frame.height > 1 else { return false }
      let screen = app.frame
      if frame.minY < screen.minY - 1 || frame.maxY > screen.maxY + 1 {
         return true
      }
      if app.navigationBars.firstMatch.exists, frame.intersects(app.navigationBars.firstMatch.frame) {
         return true
      }
      if app.tabBars.firstMatch.exists, frame.intersects(app.tabBars.firstMatch.frame) {
         return true
      }
      return false
   }
}
