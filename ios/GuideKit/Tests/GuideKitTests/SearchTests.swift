import XCTest
@testable import GuideKit

final class SearchTests: XCTestCase {
   private var index: SearchIndex { Fixture.library.searchIndex }

   func testLibraryBuildsTheIndexFromTheGuide() {
      let again = SearchIndex(guide: Fixture.library.guide)
      XCTAssertEqual(index.search("jatayu"), again.search("jatayu"))
   }

   func testCurlyAndStraightApostrophesMatch() {
      let straight = index.search("don't")
      let curly = index.search("don’t")
      XCTAssertFalse(straight.isEmpty)
      XCTAssertEqual(straight, curly)
      XCTAssertEqual(index.search("  don't  "), straight)
   }

   func testArseneIgnoresTheAccent() {
      let titles = index.search("arsene").flatMap(\.hits).map(\.title)
      XCTAssertTrue(titles.contains("Arsène"))
      XCTAssertEqual(index.search("arsene"), index.search("Arsène"))
   }

   func testJatayuFindsThirteenNegotiations() {
      let negotiations = index.search("jatayu").first { $0.category == .negotiations }
      XCTAssertEqual(negotiations?.hits.count, 13)
   }

   func testOneCharacterReturnsNothing() {
      XCTAssertTrue(index.search("a").isEmpty)
      XCTAssertTrue(index.search(" ").isEmpty)
      XCTAssertTrue(index.search("  b").isEmpty)
      XCTAssertFalse(SearchIndex.contains("Semesters", query: "s"))
      XCTAssertTrue(SearchIndex.contains("Semesters", query: "sem"))
   }

   func testGoodDoesNotMatchOutcomeCodes() {
      let hits = index.search("good").flatMap(\.hits)
      let negotiations = hits.filter { $0.category == .negotiations }
      XCTAssertLessThan(negotiations.count, Fixture.library.guide.negotiations.count)
      XCTAssertFalse(negotiations.contains { $0.id == "negotiation:neg-413603fd0d" })
   }

   func testResponseLabelsAreNotIndexed() {
      let hits = index.search("response").flatMap(\.hits)
      XCTAssertFalse(hits.contains { $0.id == "rank:ann-takamaki:Rank 1" })
   }

   func testChoiceTagsAreIndexed() {
      let hits = index.search("romance").flatMap(\.hits)
      XCTAssertTrue(hits.contains { $0.id == "rank:ann-takamaki:Rank 9" })
   }

   /// PWA `filteredOutings`: Kasumi hosts 6, and "Ann Takamaki" matches 14, including guest scenes.
   func testHostedOutingsMatchThePWA() {
      XCTAssertEqual(index.search("Kasumi").first { $0.category == .outings }?.hits.count, 6)
      XCTAssertEqual(index.search("Ann Takamaki").first { $0.category == .outings }?.hits.count, 14)
   }

   func testDatesCrosswordsDartsTwinsAndJazzAreIndexed() {
      XCTAssertTrue(index.search("5/9").flatMap(\.hits).contains { $0.id == "outing:lovers-study-0509" })
      XCTAssertTrue(index.search("semesters").flatMap(\.hits).contains { $0.id == "crossword:1" })
      XCTAssertTrue(index.search("psych yourself").contains { $0.category == .darts })
      XCTAssertTrue(index.search("maragi").contains { $0.category == .twinOutings })
      XCTAssertEqual(index.search("tetrakarn").first { $0.category == .jazzClub }?.hits.count, 2)
   }

   func testTitleMatchesComeFirstAndKeepDataOrder() {
      let index = SearchIndex(guide: sampleGuide())
      let confidants = index.search("ryuji").first { $0.category == .confidants }
      XCTAssertEqual(
         confidants?.hits.map(\.id),
         ["confidant:ryuji", "rank:ann:Rank 1", "rank:makoto:Rank 1"]
      )
      XCTAssertEqual(confidants?.hits.map(\.matchesTitle), [true, false, false])
      XCTAssertEqual(confidants?.hits[1].line, "Ryuji is loud")

      let ranks = index.search("rank").first { $0.category == .confidants }
      XCTAssertEqual(
         ranks?.hits.map(\.id),
         ["rank:ann:Rank 1", "rank:ryuji:Rank 1", "rank:makoto:Rank 1"]
      )
      XCTAssertTrue(ranks?.hits.allSatisfy(\.matchesTitle) ?? false)
   }

   func testFoldingAndExcludedFieldsOnASmallGuide() {
      let index = SearchIndex(guide: sampleGuide())
      XCTAssertEqual(index.search("she's"), index.search("she’s"))
      XCTAssertTrue(index.search("wait...").flatMap(\.hits).contains { $0.id == "rank:ann:Rank 1" })
      XCTAssertTrue(index.search("response").isEmpty)
      XCTAssertTrue(index.search("good").isEmpty)
      XCTAssertEqual(index.search("cat").flatMap(\.hits).map(\.id), ["negotiation:neg-sample"])
      XCTAssertTrue(index.search("arsene").flatMap(\.hits).contains { $0.title == "Arsène" })
      XCTAssertTrue(index.search("a").isEmpty)
   }

   private func sampleGuide() -> Guide {
      let choice: (String, String?) -> Choice = { text, tag in
         Choice(text: text, withMatch: 0, withoutMatch: 0, tag: tag)
      }
      let ann = Confidant(
         id: Confidant.ID(rawValue: "ann"),
         name: "Ann Takamaki",
         shortName: "Ann",
         arcana: .lovers,
         ranks: [
            Rank(
               title: "Rank 1",
               prompts: [
                  Prompt(
                     title: "Response 3",
                     choices: [
                        choice("Ryuji is loud", nil),
                        choice("She’s so strong.", nil),
                        choice("Wait…", nil),
                     ]
                  ),
               ]
            ),
         ]
      )
      let ryuji = Confidant(
         id: Confidant.ID(rawValue: "ryuji"),
         name: "Ryuji Sakamoto",
         shortName: "Ryuji",
         arcana: .chariot,
         ranks: [
            Rank(
               title: "Rank 1",
               prompts: [Prompt(title: "Response 3", choices: [choice("For real", nil)])]
            ),
         ]
      )
      let makoto = Confidant(
         id: Confidant.ID(rawValue: "makoto"),
         name: "Makoto Niijima",
         shortName: "Makoto",
         arcana: .priestess,
         ranks: [
            Rank(
               title: "Rank 1",
               prompts: [Prompt(title: "Response 3", choices: [choice("Ryuji again", nil)])]
            ),
         ]
      )
      return Guide(
         schemaVersion: 1,
         confidants: [ann, ryuji, makoto],
         outings: [],
         negotiations: [
            Negotiation(
               id: "neg-sample",
               question: "Are you a cat?",
               shadows: ["Cait Sith"],
               answers: [
                  Negotiation.Answer(
                     text: "Leave me alone.",
                     gloomy: .good,
                     irritable: .bad,
                     timid: .ok,
                     upbeat: .unknown
                  ),
               ]
            ),
         ],
         crosswords: [],
         darts: [],
         twinOutings: [],
         jazzClub: JazzClub(drinks: [], skills: [], futaba: []),
         personas: [Persona(name: "Arsène", arcana: .fool, level: 1, obtain: .fuse)]
      )
   }
}
