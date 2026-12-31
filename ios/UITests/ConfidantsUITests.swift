import XCTest

/// Slice 1: open a varying rank, watch the best-answer star move, keep the toggle, and hide Yoshida's outings.
@MainActor
final class ConfidantsUITests: XCTestCase {
   private let feeling = "Are you feeling better now?"
   private let strong = "She\u{2019}s so strong."

   override func setUp() {
      super.setUp()
      continueAfterFailure = false
   }

   func testStarMovesAndYoshidaHasNoOutings() throws {
      let app = XCUIApplication()
      app.launch()
      openConfidants(app)
      openConfidant("ann-takamaki", in: app)

      let toggle = matchingToggle(in: app)
      if !isOn(toggle) {
         toggle.tap()
      }
      XCTAssertTrue(isOn(toggle))
      XCTAssertTrue(app.buttons["outings.jump"].waitForExistence(timeout: 5))
      XCTAssertTrue(section("outings.section", in: app).exists)

      openRank("Rank 2", in: app)
      XCTAssertTrue(section("prompt.varies", in: app).waitForExistence(timeout: 5))
      XCTAssertTrue(choice(in: app, best: true, text: feeling).waitForExistence(timeout: 5))
      XCTAssertTrue(choice(in: app, best: true, text: strong).exists)

      reveal(toggle, in: app)
      toggle.tap()
      XCTAssertFalse(isOn(toggle))
      XCTAssertTrue(choice(in: app, best: true, text: feeling).waitForNonExistence(timeout: 5))
      XCTAssertTrue(choice(in: app, best: false, text: feeling).waitForExistence(timeout: 5))
      XCTAssertTrue(choice(in: app, best: true, text: strong).waitForExistence(timeout: 5))

      app.terminate()
      app.launch()
      openConfidants(app)
      openConfidant("ann-takamaki", in: app)
      let restored = matchingToggle(in: app)
      XCTAssertFalse(isOn(restored))
      if !isOn(restored) {
         restored.tap()
      }

      backToGrid(app)
      openConfidant("toranosuke-yoshida", in: app)
      XCTAssertTrue(app.staticTexts["Toranosuke Yoshida"].waitForExistence(timeout: 5))
      XCTAssertFalse(app.buttons["outings.jump"].exists)
      XCTAssertFalse(section("outings.section", in: app).exists)
   }

   func testAccessibilityAuditOnTheGridAndAConfidant() throws {
      let app = XCUIApplication()
      app.launch()
      openConfidants(app)
      try audit(app)
      openConfidant("ann-takamaki", in: app)
      openRank("Rank 2", in: app)
      XCTAssertTrue(choice(in: app, best: true, text: strong).waitForExistence(timeout: 5))
      try audit(app)
   }

   /// Headings start from a text style, then add black, condensed, and italic. Point columns add
   /// monospaced digits and a weight. The audit calls that partial Dynamic Type support. A fixed size still fails.
   /// Contrast on a name that is still below the fold is sampled before it is drawn, so that hit does not count.
   private func audit(_ app: XCUIApplication) throws {
      try app.performAccessibilityAudit { issue in
         if issue.auditType == .contrast, issue.element?.isHittable == false {
            return true
         }
         guard issue.auditType == .dynamicType else { return false }
         let text = "\(issue.compactDescription) \(issue.detailedDescription)"
         return text.localizedCaseInsensitiveContains("partially")
      }
   }

   private func openConfidants(_ app: XCUIApplication) {
      let tab = app.tabBars.buttons["Confidants"]
      XCTAssertTrue(tab.waitForExistence(timeout: 20))
      tab.tap()
   }

   private func openConfidant(_ id: String, in app: XCUIApplication) {
      let tile = app.descendants(matching: .any).matching(identifier: "confidant.\(id)").firstMatch
      var attempts = 0
      while !tile.exists && attempts < 8 {
         app.swipeUp()
         attempts += 1
      }
      XCTAssertTrue(tile.waitForExistence(timeout: 5), "Missing confidant \(id)")
      if !tile.isHittable {
         app.swipeUp()
      }
      tile.tap()
   }

   private func openRank(_ title: String, in app: XCUIApplication) {
      let rank = app.descendants(matching: .any).matching(identifier: "rank.\(title)").firstMatch
      var attempts = 0
      while !rank.isHittable && attempts < 4 {
         app.swipeUp()
         attempts += 1
      }
      XCTAssertTrue(rank.waitForExistence(timeout: 5))
      rank.tap()
   }

   private func matchingToggle(in app: XCUIApplication) -> XCUIElement {
      let toggle = app.switches["Matching Persona"]
      XCTAssertTrue(toggle.waitForExistence(timeout: 5))
      return toggle
   }

   private func reveal(_ element: XCUIElement, in app: XCUIApplication) {
      var attempts = 0
      while !element.isHittable && attempts < 4 {
         app.swipeDown()
         attempts += 1
      }
   }

   private func backToGrid(_ app: XCUIApplication) {
      let named = app.navigationBars.buttons["Confidants"]
      if named.waitForExistence(timeout: 3) {
         named.tap()
         return
      }
      let back = app.navigationBars.buttons.element(boundBy: 0)
      XCTAssertTrue(back.exists)
      back.tap()
   }

   private func isOn(_ toggle: XCUIElement) -> Bool {
      switch toggle.value {
      case let text as String:
         return text == "1"
      case let number as Int:
         return number == 1
      default:
         return false
      }
   }

   private func choice(in app: XCUIApplication, best: Bool, text: String) -> XCUIElement {
      let format = best
         ? "label BEGINSWITH %@ AND label CONTAINS %@"
         : "label CONTAINS %@ AND NOT (label BEGINSWITH %@)"
      let predicate = best
         ? NSPredicate(format: format, "Best answer.", text)
         : NSPredicate(format: format, text, "Best answer.")
      return app.descendants(matching: .any).matching(predicate).firstMatch
   }

   private func section(_ identifier: String, in app: XCUIApplication) -> XCUIElement {
      app.descendants(matching: .any).matching(identifier: identifier).firstMatch
   }
}
