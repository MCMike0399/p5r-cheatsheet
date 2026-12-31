import XCTest

final class NegotiateFusionUITests: XCTestCase {
   func testJatayuKeepsEveryQuestionAndMarksUnconfirmedOutcomes() throws {
      let app = XCUIApplication()
      app.launch()
      app.tabBars.buttons["Negotiate"].tap()

      let count = app.staticTexts["negotiation.count"]
      XCTAssertTrue(count.waitForExistence(timeout: 20))
      XCTAssertEqual(count.label, "270 of 270 questions")

      app.buttons["negotiation.shadow"].tap()
      let shadowSearch = app.searchFields["Shadow name"]
      XCTAssertTrue(shadowSearch.waitForExistence(timeout: 5))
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

      try app.performAccessibilityAudit()
   }

   func testArseneSearchDrillsTwoIngredientsAndReturns() throws {
      let app = XCUIApplication()
      app.launch()
      app.tabBars.buttons["Fusion"].tap()

      let search = app.searchFields["Name or arcana"]
      XCTAssertTrue(search.waitForExistence(timeout: 20))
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

      try app.performAccessibilityAudit()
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
