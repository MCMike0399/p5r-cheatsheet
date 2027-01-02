import XCTest

@testable import GuideKit

final class LoadTests: XCTestCase {
   private var guide: Guide { Fixture.library.guide }

   func testCounts() {
      let rankPrompts = guide.confidants.flatMap(\.ranks).flatMap(\.prompts)
      XCTAssertEqual(guide.schemaVersion, 1)
      XCTAssertEqual(guide.confidants.count, 20)
      XCTAssertEqual(guide.confidants.flatMap(\.ranks).count, 217)
      XCTAssertEqual(rankPrompts.count, 996)
      XCTAssertEqual(rankPrompts.flatMap(\.choices).count, 2_615)
      XCTAssertEqual(guide.outings.count, 106)
      XCTAssertEqual(guide.outings.flatMap(\.prompts).flatMap(\.choices).count, 290)
      XCTAssertEqual(guide.negotiations.count, 270)
      XCTAssertEqual(guide.crosswords.count, 38)
      XCTAssertEqual(guide.darts.count, 8)
      XCTAssertEqual(guide.twinOutings.count, 13)
      XCTAssertEqual(guide.personas.count, 232)
      XCTAssertEqual(Fixture.library.recipes.flatMap { $0 }.count, 24_654)
   }

   func testReferences() {
      let confidantIDs = Set(guide.confidants.map(\.id))
      XCTAssertEqual(confidantIDs.count, guide.confidants.count)
      XCTAssertEqual(Set(guide.outings.map(\.id)).count, guide.outings.count)
      XCTAssertEqual(Set(guide.negotiations.map(\.id)).count, guide.negotiations.count)
      XCTAssertEqual(Set(guide.personas.map(\.name)).count, guide.personas.count)

      for confidant in guide.confidants {
         XCTAssertEqual(Set(confidant.ranks.map(\.title)).count, confidant.ranks.count, confidant.name)
      }

      for outing in guide.outings {
         XCTAssertTrue(confidantIDs.contains(outing.confidant), outing.id)
         for guest in outing.guests ?? [] {
            XCTAssertTrue(confidantIDs.contains(guest), outing.id)
         }
         for prompt in outing.prompts {
            for choice in prompt.choices {
               for payout in choice.guests ?? [] {
                  XCTAssertTrue(confidantIDs.contains(payout.confidant), outing.id)
               }
            }
         }
      }

      XCTAssertEqual(Fixture.library.recipes.count, guide.personas.count)
      for (personaIndex, recipeList) in Fixture.library.recipes.enumerated() {
         for recipe in recipeList {
            XCTAssertFalse(recipe.isEmpty, guide.personas[personaIndex].name)
            for index in recipe {
               XCTAssertTrue(guide.personas.indices.contains(index), guide.personas[personaIndex].name)
            }
         }
      }
   }

   func testDatedOutingsMatchTheExport() throws {
      let sorted = guide.outings.filter { $0.date != nil }.sorted { $0.date! < $1.date! }.map(\.id)
      XCTAssertEqual(sorted, Fixture.expected.datedOutings)
      XCTAssertEqual(sorted.count, 55)

      let january = try JSONDecoder().decode(GameDate.self, from: Data(#""1/29""#.utf8))
      let november = try JSONDecoder().decode(GameDate.self, from: Data(#""11/13""#.utf8))
      XCTAssertGreaterThan(january, november)
   }

   func testRejectsAnImpossibleDate() {
      XCTAssertThrowsError(try JSONDecoder().decode(GameDate.self, from: Data(#""13/40""#.utf8)))
   }
}
