import XCTest

@testable import GuideKit

final class TextFoldTests: XCTestCase {
   func testStraightensApostrophesAndDropsAccents() {
      XCTAssertEqual(TextFold.fold("don’t"), TextFold.fold("don't"))
      XCTAssertEqual(TextFold.fold("Arsène"), "arsene")
      XCTAssertEqual(TextFold.fold("ARSÈNE"), "arsene")
      XCTAssertEqual(TextFold.fold("Wait…"), "wait...")
      XCTAssertEqual(TextFold.fold("“Quoted”"), "\"quoted\"")
   }

   func testMappingPointsBackAtTheOriginalCharacter() {
      let text = "Arsène…"
      let mapped = TextFold.foldMapping(text)
      XCTAssertEqual(mapped.folded, "arsene...")
      XCTAssertEqual(mapped.origins.count, mapped.folded.count)
      XCTAssertEqual(text[mapped.origins[0]], "A")
      XCTAssertEqual(text[mapped.origins[mapped.origins.count - 1]], "…")
   }
}
