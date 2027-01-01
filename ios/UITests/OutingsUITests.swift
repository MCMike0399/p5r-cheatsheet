import XCTest

/// Calendar order, the Study filter, and the two uncertainty phrases from DESIGN.md slice 2.
final class OutingsUITests: XCTestCase {
   func testCalendarOrderStudyFilterAndUncertainty() {
      let app = XCUIApplication()
      app.launchArguments = ["-p5r.arcanaMatch", "NO"]
      app.launch()

      GuideUI.open("Outings", in: app)

      let scroll = app.scrollViews["outings.scroll"]
      XCTAssertTrue(scroll.waitForExistence(timeout: 10))

      let best = app.staticTexts["Best answers only"]
      XCTAssertTrue(best.waitForExistence(timeout: 5), "Best answers only should be visible as words")

      let toggle = app.switches["Matching Persona"]
      XCTAssertTrue(toggle.waitForExistence(timeout: 5))
      if !isOff(toggle) {
         toggle.tap()
      }
      XCTAssertTrue(isOff(toggle), "Matching Persona should be off, value was \(switchRaw(toggle))")

      // Ann's Harajuku invite is the third dated card and has an unknown guest payout.
      let unknown = app.descendants(matching: .any).matching(
         NSPredicate(format: "label CONTAINS 'Also gives' AND label CONTAINS '?'")
      ).firstMatch
      XCTAssertTrue(
         reveal(unknown, in: scroll, attempts: 8),
         "An unknown guest payout should show ? with the toggle off"
      )

      chooseKind(app, "Trip")
      let unverified = app.descendants(matching: .any).matching(
         NSPredicate(format: "label == 'Unverified'")
      ).firstMatch
      XCTAssertTrue(reveal(unverified, in: scroll, attempts: 8), "Unverified should be visible as a word")
      XCTAssertEqual(unverified.label, "Unverified")

      chooseKind(app, "All")

      // The card sets one identifier, and XCTest repeats it on every child. The date badge's own id never appears.
      let november = app.descendants(matching: .any)["outing.card.empress-movie-1113"]
      let january = app.descendants(matching: .any)["outing.card.faith-inokashira-0129"]
      let anytime = app.descendants(matching: .any)["outings.anytime"]
      var flings = 0
      while !january.exists && !anytime.exists && flings < 40 {
         scroll.swipeUp(velocity: .fast)
         flings += 1
      }
      var backs = 0
      while !january.exists && backs < 12 {
         nudge(scroll, up: false)
         backs += 1
      }
      var pulls = 0
      while january.exists && !november.exists && pulls < 6 {
         nudge(scroll, up: false)
         pulls += 1
      }
      XCTAssertTrue(
         november.exists && january.exists,
         "January should follow November. flings=\(flings) backs=\(backs) pulls=\(pulls) anytime=\(anytime.exists)"
      )
      XCTAssertLessThan(november.frame.minY, january.frame.minY, "January should sit below November")

      chooseKind(app, "Study")
      let fixed = app.descendants(matching: .any)["outings.fixedDates"]
      for _ in 0..<8 where !fixed.exists {
         nudge(scroll, up: false)
      }
      XCTAssertTrue(fixed.waitForExistence(timeout: 5))
      XCTAssertTrue(fixed.label.contains("9"), "Study filter should leave 9, label was \(fixed.label)")
      XCTAssertFalse(fixed.label.contains("55"), fixed.label)
   }

   func testAccessibilityAuditOnTheCalendarAndJazz() throws {
      let app = XCUIApplication()
      app.launch()
      GuideUI.open("Outings", in: app)
      XCTAssertTrue(app.scrollViews["outings.scroll"].waitForExistence(timeout: 12))
      try app.performAccessibilityAudit { issue in
         GuideAudit.ignored(issue, in: app)
      }

      let matches = app.buttons.matching(NSPredicate(format: "label == %@", "Jazz Club")).allElementsBoundByIndex
      XCTAssertFalse(matches.isEmpty, "Jazz Club control should be on the Outings screen")
      let jazz = matches.first { $0.isHittable } ?? matches[0]
      XCTAssertTrue(jazz.waitForExistence(timeout: 5))
      jazz.tap()
      XCTAssertTrue(app.navigationBars["Jazz Club"].waitForExistence(timeout: 5))
      try app.performAccessibilityAudit { issue in
         GuideAudit.ignored(issue, in: app)
      }
   }

   /// `exists` returns immediately. `isHittable` on a row the lazy list has not built yet retries for seconds,
   /// which burned the whole launch job before the calendar ever reached November.
   @discardableResult
   private func reveal(_ element: XCUIElement, in scroll: XCUIElement, attempts: Int) -> Bool {
      if element.exists { return true }
      for up in [false, true] {
         for _ in 0..<attempts {
            nudge(scroll, up: up)
            if element.exists { return true }
         }
      }
      return false
   }

   private func nudge(_ scroll: XCUIElement, up: Bool) {
      let startY: CGFloat = up ? 0.78 : 0.32
      let endY: CGFloat = up ? 0.38 : 0.72
      let start = scroll.coordinate(withNormalizedOffset: CGVector(dx: 0.5, dy: startY))
      let end = scroll.coordinate(withNormalizedOffset: CGVector(dx: 0.5, dy: endY))
      start.press(forDuration: 0.05, thenDragTo: end)
   }

   private func chooseKind(_ app: XCUIApplication, _ name: String) {
      let kinds = app.buttons["outings.kinds"]
      XCTAssertTrue(kinds.waitForExistence(timeout: 5), "Kind menu should stay reachable")
      kinds.tap()
      let item = app.buttons[name]
      XCTAssertTrue(item.waitForExistence(timeout: 5), name)
      item.tap()
   }

   private func switchRaw(_ toggle: XCUIElement) -> String {
      if let number = toggle.value as? NSNumber { return number.stringValue }
      if let text = toggle.value as? String { return text }
      return String(describing: toggle.value)
   }

   private func isOff(_ toggle: XCUIElement) -> Bool {
      switch switchRaw(toggle) {
      case "0", "false", "Off", "off": true
      default: false
      }
   }
}
