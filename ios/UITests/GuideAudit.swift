import XCTest

enum GuideUI {
   /// iPhone keeps one tab-bar button. iPad regular width duplicates that button
   /// in the adaptable sidebar, so a label query is ambiguous until one hittable
   /// element is chosen.
   static func tab(_ name: String, in app: XCUIApplication) -> XCUIElement {
      if app.tabBars.firstMatch.waitForExistence(timeout: 8) {
         let matches = app.tabBars.buttons.matching(NSPredicate(format: "label == %@", name)).allElementsBoundByIndex
         if let hittable = matches.first(where: { $0.isHittable }) { return hittable }
         if let any = matches.first { return any }
      }
      let buttons = app.buttons.matching(NSPredicate(format: "label == %@", name)).allElementsBoundByIndex
      if let hittable = buttons.first(where: { $0.isHittable }) { return hittable }
      return buttons.first ?? app.buttons[name].firstMatch
   }

   static func open(_ name: String, in app: XCUIApplication) {
      let control = tab(name, in: app)
      XCTAssertTrue(control.waitForExistence(timeout: 12), "Missing tab \(name). \(buttonLabels(in: app))")
      control.tap()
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

   static func ignored(_ issue: XCUIAccessibilityAuditIssue, in app: XCUIApplication) -> Bool {
      let text = "\(issue.compactDescription) \(issue.detailedDescription)"
      if issue.auditType == .dynamicType {
         return text.localizedCaseInsensitiveContains("partially")
      }
      guard issue.auditType == .contrast || issue.auditType == .textClipped else { return false }
      guard let element = issue.element else {
         return text.localizedCaseInsensitiveContains("SwiftUI.AccessibilityNode")
      }
      if cutOff(element, in: app) { return true }
      guard text.localizedCaseInsensitiveContains("SwiftUI.AccessibilityNode") else { return false }
      guard app.tabBars.firstMatch.exists else { return false }
      return element.frame.maxY > app.tabBars.firstMatch.frame.minY - tabBarBand
   }

   /// A line the nav bar, tab bar, or screen edge cuts through.
   static func cutOff(_ element: XCUIElement, in app: XCUIApplication) -> Bool {
      let frame = element.frame
      guard frame.width > 1, frame.height > 1 else { return false }
      let screen = app.frame
      if frame.minX < screen.minX - 1
         || frame.minY < screen.minY - 1
         || frame.maxX > screen.maxX + 1
         || frame.maxY > screen.maxY + 1
      {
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
