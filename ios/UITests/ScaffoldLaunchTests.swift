import XCTest

final class ScaffoldLaunchTests: XCTestCase {
   func testLaunchesWithFiveTabs() {
      let app = XCUIApplication()
      app.launch()
      for name in ["Home", "Confidants", "Outings", "Negotiate", "Fusion"] {
         XCTAssertTrue(GuideUI.tab(name, in: app).waitForExistence(timeout: 12), "Missing tab \(name)")
      }
   }
}
