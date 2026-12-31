import XCTest

/// Calendar order, the Study filter, and the two uncertainty phrases from DESIGN.md slice 2.
final class OutingsUITests: XCTestCase {
   func testCalendarOrderStudyFilterAndUncertainty() {
      let app = XCUIApplication()
      app.launchArguments = ["-p5r.arcanaMatch", "YES"]
      app.launch()

      XCTAssertTrue(app.tabBars.buttons["Outings"].waitForExistence(timeout: 20))
      app.tabBars.buttons["Outings"].tap()

      let scroll = app.scrollViews["outings.scroll"]
      XCTAssertTrue(scroll.waitForExistence(timeout: 10))

      let best = app.staticTexts["Best answers only"]
      if !best.waitForExistence(timeout: 5) {
         scroll.swipeUp()
      }
      XCTAssertTrue(best.waitForExistence(timeout: 5), "Best answers only should be visible as words")

      let toggle = app.switches["Matching Persona"]
      XCTAssertTrue(toggle.waitForExistence(timeout: 5))
      if isOn(toggle) {
         toggle.tap()
      }

      let november = app.descendants(matching: .any)["outing.date.empress-movie-1113"]
      let january = app.descendants(matching: .any)["outing.date.faith-inokashira-0129"]
      let takemi = app.descendants(matching: .any).matching(
         NSPredicate(format: "label CONTAINS 'Takemi' AND label CONTAINS '?'")
      ).firstMatch
      let unverified = app.staticTexts["Unverified"]

      var sawNovember = false
      var sawJanuaryAfterNovember = false
      var sawJanuaryFirst = false
      var sawUnverified = false
      var sawQuestion = false

      for _ in 0..<32 {
         if november.isHittable, january.isHittable {
            XCTAssertLessThan(november.frame.minY, january.frame.minY, "January should sit below November")
            sawNovember = true
            sawJanuaryAfterNovember = true
         } else if january.isHittable, !sawNovember {
            sawJanuaryFirst = true
            break
         } else if november.isHittable {
            sawNovember = true
         } else if sawNovember, january.isHittable {
            sawJanuaryAfterNovember = true
         }

         if unverified.isHittable { sawUnverified = true }
         if takemi.isHittable { sawQuestion = true }
         if sawJanuaryAfterNovember, sawUnverified, sawQuestion { break }
         scroll.swipeUp()
      }

      XCTAssertFalse(sawJanuaryFirst, "A January event was on screen before the November movie")
      XCTAssertTrue(sawJanuaryAfterNovember, "January should follow November in the fixed-date list")
      XCTAssertTrue(sawUnverified, "Unverified should be visible as a word")
      XCTAssertTrue(sawQuestion, "An unknown guest payout should show ? with the toggle off")

      let kinds = app.buttons["outings.kinds"]
      XCTAssertTrue(kinds.waitForExistence(timeout: 5), "Kind menu should stay reachable")
      kinds.tap()
      let study = app.buttons["Study"]
      XCTAssertTrue(study.waitForExistence(timeout: 5))
      study.tap()

      let fixed = app.descendants(matching: .any)["outings.fixedDates"]
      for _ in 0..<8 where !fixed.exists {
         scroll.swipeDown()
      }
      XCTAssertTrue(fixed.waitForExistence(timeout: 5))
      XCTAssertTrue(fixed.label.contains("9"), "Study filter should leave 9, label was \(fixed.label)")
      XCTAssertFalse(fixed.label.contains("55"), fixed.label)
   }

   private func isOn(_ toggle: XCUIElement) -> Bool {
      if let number = toggle.value as? NSNumber { return number.intValue == 1 }
      if let text = toggle.value as? String { return text == "1" || text == "true" }
      return false
   }
}
