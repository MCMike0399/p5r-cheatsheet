import XCTest

@MainActor
final class NegotiateFusionUITests: XCTestCase {
   override func tearDown() {
      // A missing-element tap raises an Objective-C exception, which skips a
      // Swift defer. Landscape must not leak into the next test class.
      XCUIDevice.shared.orientation = .portrait
      super.tearDown()
   }

   func testJatayuKeepsEveryQuestionAndMarksUnconfirmedOutcomes() throws {
      let app = XCUIApplication()
      app.launch()
      GuideUI.open("Negotiate", in: app)

      let count = app.staticTexts["negotiation.count"]
      XCTAssertTrue(count.waitForExistence(timeout: 20))
      XCTAssertEqual(count.label, "270 of 270 questions")

      app.buttons["negotiation.shadow"].tap()
      let shadowSearch = searchField("Shadow name", in: app, timeout: 5)
      shadowSearch.tap()
      shadowSearch.typeText("jatayu")
      app.buttons["shadow.Jatayu"].tap()

      XCTAssertTrue(wait(for: count, label: "13 of 270 questions"))

      let unconfirmed = app.descendants(matching: .any).matching(
         NSPredicate(format: "label CONTAINS %@", "Unverified for Royal")
      ).firstMatch
      XCTAssertTrue(unconfirmed.waitForExistence(timeout: 5))
      XCTAssertTrue(unconfirmed.label.contains("?"))

      for name in ["Gloomy", "Irritable", "Timid", "Upbeat"] {
         app.buttons["negotiation.personality"].tap()
         app.buttons[name].tap()
         XCTAssertTrue(wait(for: count, label: "13 of 270 questions"))
      }

      try audit(app)
   }

   func testNegotiateLandscapeScrollsTheFiltersAway() throws {
      XCUIDevice.shared.orientation = .landscapeLeft
      defer { XCUIDevice.shared.orientation = .portrait }
      let app = XCUIApplication()
      app.launch()
      GuideUI.open("Negotiate", in: app)

      let count = app.staticTexts["negotiation.count"]
      XCTAssertTrue(count.waitForExistence(timeout: 20))
      XCTAssertEqual(count.label, "270 of 270 questions")
      XCTAssertGreaterThan(app.frame.width, app.frame.height, "Negotiate should be in landscape")
      try audit(app)
      let top = count.frame.minY
      // The centre of a landscape phone is the search field, and a drag that
      // starts past the bottom edge rotates the simulator back to portrait.
      // Start just above the tab bar, on a question, and flick upward.
      // Auditing after that flick walks every row the list has built and times out.
      let height = app.frame.height
      // iPad landscape has a sidebar, not a tab bar. Start just above the
      // bottom edge either way, on a question rather than the search field.
      let band =
         app.tabBars.firstMatch.exists
         ? app.tabBars.firstMatch.frame.minY - 36
         : height - 80
      let start = app.coordinate(withNormalizedOffset: CGVector(dx: 0.5, dy: band / height))
      let end = app.coordinate(withNormalizedOffset: CGVector(dx: 0.5, dy: 0.18))
      start.press(forDuration: 0.01, thenDragTo: end, withVelocity: .fast, thenHoldForDuration: 0)
      XCTAssertGreaterThan(app.frame.width, app.frame.height, "The drag should leave the phone in landscape")
      if count.exists {
         XCTAssertLessThan(count.frame.minY, top, "Filters should scroll with the questions in landscape")
      }
   }

   func testArseneSearchDrillsTwoIngredientsAndReturns() throws {
      let app = XCUIApplication()
      app.launch()
      GuideUI.open("Fusion", in: app)

      let search = searchField("Name or arcana", in: app)
      search.tap()
      search.typeText("arsene")

      let count = app.staticTexts["fusion.count"]
      XCTAssertTrue(wait(for: count, label: "1 of 232 personas"))

      let row = app.buttons.matching(NSPredicate(format: "label BEGINSWITH %@", "Arsène,")).firstMatch
      XCTAssertTrue(row.waitForExistence(timeout: 5))
      if !row.isHittable {
         app.swipeUp()
      }
      row.tap()

      XCTAssertTrue(app.staticTexts["persona.name.Arsène"].waitForExistence(timeout: 5))
      tapIngredient("Obariyon", in: app)
      XCTAssertTrue(app.staticTexts["persona.name.Obariyon"].waitForExistence(timeout: 5))
      tapIngredient("Jack-o'-Lantern", in: app)
      XCTAssertTrue(app.staticTexts["persona.name.Jack-o'-Lantern"].waitForExistence(timeout: 5))

      pop(expectingPrevious: "Obariyon", in: app)
      XCTAssertTrue(app.staticTexts["persona.name.Obariyon"].waitForExistence(timeout: 5))
      pop(expectingPrevious: "Arsène", in: app)
      XCTAssertTrue(app.staticTexts["persona.name.Arsène"].waitForExistence(timeout: 5))

      try audit(app)
   }

   /// Headings are a text style plus black, condensed, and italic. Levels add monospaced digits.
   /// The audit calls that partial Dynamic Type support. A font that does not scale still fails.
   private func audit(_ app: XCUIApplication) throws {
      try app.performAccessibilityAudit { issue in
         GuideAudit.ignored(issue, in: app)
      }
   }

   /// The field is an in-content text field with the search trait. XCTest may
   /// report it as a search field or a text field depending on the trait.
   private func searchField(_ label: String, in app: XCUIApplication, timeout: TimeInterval = 20) -> XCUIElement {
      // iPad reports the same UITextField as a search field and a text field,
      // so a typed query misses it. The label is on the field itself.
      let field = app.descendants(matching: .any).matching(
         NSPredicate(
            format: "label == %@ AND (elementType == %d OR elementType == %d)",
            label,
            XCUIElement.ElementType.searchField.rawValue,
            XCUIElement.ElementType.textField.rawValue
         )
      ).firstMatch
      XCTAssertTrue(field.waitForExistence(timeout: timeout), "Missing search field \(label)")
      return field
   }

   private func tapIngredient(_ name: String, in app: XCUIApplication) {
      let matches = app.buttons.matching(NSPredicate(format: "label BEGINSWITH %@", "\(name),"))
      let button = matches.allElementsBoundByIndex.first { $0.isHittable } ?? matches.firstMatch
      XCTAssertTrue(button.waitForExistence(timeout: 5))
      button.tap()
   }

   private func pop(expectingPrevious title: String, in app: XCUIApplication) {
      let titled = app.navigationBars.buttons[title]
      if titled.waitForExistence(timeout: 2) {
         titled.tap()
         return
      }
      let back = app.navigationBars.buttons["Back"]
      XCTAssertTrue(back.waitForExistence(timeout: 2), "No back button toward \(title)")
      back.tap()
   }

   private func wait(for element: XCUIElement, label: String) -> Bool {
      let expectation = XCTNSPredicateExpectation(
         predicate: NSPredicate(format: "label == %@", label),
         object: element
      )
      return XCTWaiter().wait(for: [expectation], timeout: 5) == .completed
   }
}
