import XCTest

final class SearchUITests: XCTestCase {
   private let phrase = "I think I have superpowers"

   func testSearchOpensTheRankAndReturnsToResults() throws {
      let app = XCUIApplication()
      app.launch()

      let field = app.descendants(matching: .any)["guide-search"]
      XCTAssertTrue(field.waitForExistence(timeout: 20))
      try app.performAccessibilityAudit { issue in
         GuideAudit.ignored(issue, in: app)
      }

      field.tap()
      field.typeText(phrase)

      let row = app.staticTexts["Tae Takemi · Rank 2"]
      XCTAssertTrue(row.waitForExistence(timeout: 5))
      row.tap()

      XCTAssertTrue(app.descendants(matching: .any)["confidant.detail"].waitForExistence(timeout: 5))
      XCTAssertTrue(app.descendants(matching: .any)["rank.Rank 2"].waitForExistence(timeout: 5))
      let detail = app.descendants(matching: .any).matching(
         NSPredicate(format: "label CONTAINS %@", phrase)
      ).firstMatch
      XCTAssertTrue(detail.waitForExistence(timeout: 5))

      backToHome(in: app)
      XCTAssertTrue(row.waitForExistence(timeout: 5))
      XCTAssertEqual(field.value as? String, phrase)
   }

   func testSearchResultsIncludeHostedOutingsAndPassAudit() throws {
      let app = XCUIApplication()
      app.launch()
      let field = app.descendants(matching: .any)["guide-search"]
      XCTAssertTrue(field.waitForExistence(timeout: 20))
      field.tap()
      field.typeText("Kasumi")
      XCTAssertTrue(app.staticTexts["Tokyo Sky Tree"].waitForExistence(timeout: 5))
      dismissKeyboard(in: app)
      try app.performAccessibilityAudit { issue in
         GuideAudit.ignored(issue, in: app)
      }
   }

   func testExtrasScreensOpen() {
      let app = XCUIApplication()
      app.launch()

      open("extras-crosswords", until: "38 answers, in puzzle order", in: app)
      open("extras-darts", until: "Penguin Sniper", in: app)
      open("extras-twins", until: "Velvet Room", in: app)
      open("extras-about", until: "unofficial fan guide", in: app)
   }

   func testAccessibilityAuditOnExtras() throws {
      let app = XCUIApplication()
      app.launch()
      for (identifier, snippet) in [
         ("extras-crosswords", "38 answers, in puzzle order"),
         ("extras-darts", "Penguin Sniper"),
         ("extras-twins", "Velvet Room"),
         ("extras-about", "unofficial fan guide"),
      ] {
         let link = control(identifier, in: app)
         XCTAssertTrue(link.waitForExistence(timeout: 20))
         link.tap()
         let marker = app.staticTexts.matching(NSPredicate(format: "label CONTAINS %@", snippet)).firstMatch
         XCTAssertTrue(marker.waitForExistence(timeout: 5), "Missing \(snippet)")
         try app.performAccessibilityAudit { issue in
            GuideAudit.ignored(issue, in: app)
         }
         backToHome(in: app)
      }
   }

   func testLargestTextOnHomePassesAudit() throws {
      let app = XCUIApplication()
      app.launchArguments = ["-UIPreferredContentSizeCategoryName", "UICTContentSizeCategoryAccessibilityXXXL"]
      app.launch()
      let tip = "+3 is the highest an answer can score. The star marks the best one."
      XCTAssertTrue(app.staticTexts[tip].waitForExistence(timeout: 20))
      try app.performAccessibilityAudit { issue in
         GuideAudit.ignored(issue, in: app)
      }
   }

   private func open(_ identifier: String, until snippet: String, in app: XCUIApplication) {
      let link = control(identifier, in: app)
      XCTAssertTrue(link.waitForExistence(timeout: 20))
      link.tap()
      let marker = app.staticTexts.matching(NSPredicate(format: "label CONTAINS %@", snippet)).firstMatch
      XCTAssertTrue(marker.waitForExistence(timeout: 5), "Missing \(snippet)")
      backToHome(in: app)
      XCTAssertTrue(control("extras-crosswords", in: app).waitForExistence(timeout: 5))
   }

   /// An open keyboard covers the lower results. The audit then reports contrast
   /// on text sitting under the keys, and unlabeled keyboard chrome.
   private func dismissKeyboard(in app: XCUIApplication) {
      let search = app.keyboards.buttons["Search"]
      if search.waitForExistence(timeout: 2) {
         search.tap()
      }
   }

   private func control(_ identifier: String, in app: XCUIApplication) -> XCUIElement {
      app.descendants(matching: .any)[identifier]
   }

   private func backToHome(in app: XCUIApplication) {
      let home = app.navigationBars.buttons["Home"]
      if home.waitForExistence(timeout: 2) {
         home.tap()
      } else {
         app.navigationBars.buttons.element(boundBy: 0).tap()
      }
   }
}
