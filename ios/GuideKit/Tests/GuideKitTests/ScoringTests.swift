import XCTest

@testable import GuideKit

final class ScoringTests: XCTestCase {
   func testBestIndicesMatchThePWA() {
      var actual: [String: (with: Set<Int>, without: Set<Int>, varies: Bool)] = [:]
      for confidant in Fixture.library.guide.confidants {
         for rank in confidant.ranks {
            for (index, prompt) in rank.prompts.enumerated() {
               let id = "rank:\(confidant.id.rawValue):\(rank.title):\(index)"
               actual[id] = snapshot(prompt.choices)
            }
         }
      }
      for outing in Fixture.library.guide.outings {
         for (index, prompt) in outing.prompts.enumerated() {
            let id = "outing:\(outing.id):\(index)"
            actual[id] = snapshot(prompt.choices)
         }
      }

      let expectedIDs = Fixture.expected.prompts.map(\.id)
      XCTAssertEqual(Set(actual.keys), Set(expectedIDs))
      XCTAssertEqual(expectedIDs.count, actual.count)
      for prompt in Fixture.expected.prompts {
         guard let got = actual[prompt.id] else {
            XCTFail("Missing \(prompt.id)")
            continue
         }
         XCTAssertEqual(got.with, Set(prompt.withMatch), prompt.id)
         XCTAssertEqual(got.without, Set(prompt.withoutMatch), prompt.id)
         XCTAssertEqual(got.varies, prompt.varies, prompt.id)
      }

      let varyingRanks = Fixture.expected.prompts.filter { $0.id.hasPrefix("rank:") && $0.varies }
      XCTAssertEqual(varyingRanks.count, 24)
   }

   func testUncertaintyCounts() {
      let guide = Fixture.library.guide
      var unconfirmed = 0
      for negotiation in guide.negotiations {
         for answer in negotiation.answers {
            for personality in Personality.allCases where answer[personality].isUnconfirmed {
               unconfirmed += 1
            }
         }
      }
      XCTAssertEqual(unconfirmed, 43)
      XCTAssertEqual(guide.outings.filter { $0.partial == true }.count, 65)
      XCTAssertEqual(guide.outings.filter { $0.unverified == true }.count, 21)

      var unknownGuests = 0
      var sawOtherColumn = false
      for outing in guide.outings {
         for prompt in outing.prompts {
            for choice in prompt.choices {
               for payout in choice.guests ?? [] where payout.withoutMatch == nil {
                  unknownGuests += 1
               }
               assertReading(choice, arcanaMatch: true)
               assertReading(choice, arcanaMatch: false)
               if case .otherColumnOnly = choice.reading(arcanaMatch: false), choice.withoutMatch == nil {
                  sawOtherColumn = true
               }
            }
         }
      }
      for confidant in guide.confidants {
         for rank in confidant.ranks {
            for prompt in rank.prompts {
               for choice in prompt.choices {
                  assertReading(choice, arcanaMatch: true)
                  assertReading(choice, arcanaMatch: false)
               }
            }
         }
      }
      XCTAssertEqual(unknownGuests, 12)
      XCTAssertTrue(sawOtherColumn)
   }

   private func snapshot(_ choices: [Choice]) -> (with: Set<Int>, without: Set<Int>, varies: Bool) {
      (choices.bestIndices(arcanaMatch: true), choices.bestIndices(arcanaMatch: false), choices.bestVaries)
   }

   private func assertReading(_ choice: Choice, arcanaMatch: Bool) {
      let wanted = arcanaMatch ? choice.withMatch : choice.withoutMatch
      let other = arcanaMatch ? choice.withoutMatch : choice.withMatch
      switch (wanted, other) {
      case (let points?, _):
         XCTAssertEqual(choice.reading(arcanaMatch: arcanaMatch), .exact(points))
      case (nil, let points?):
         XCTAssertEqual(choice.reading(arcanaMatch: arcanaMatch), .otherColumnOnly(points))
      case (nil, nil):
         XCTAssertEqual(choice.reading(arcanaMatch: arcanaMatch), .unknown)
      }
   }
}
