import XCTest

final class ScaffoldLaunchTests: XCTestCase {
   func testLaunchesWithFiveTabs() {
      let app = XCUIApplication()
      app.launch()
      for name in ["Home", "Confidants", "Outings", "Negotiate", "Fusion"] {
         XCTAssertTrue(app.tabBars.buttons[name].waitForExistence(timeout: 20), "Missing tab \(name)")
      }
   }
}
