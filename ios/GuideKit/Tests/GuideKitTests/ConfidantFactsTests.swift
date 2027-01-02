import XCTest

@testable import GuideKit

final class ConfidantFactsTests: XCTestCase {
   func testInitialsMatchTheConfidantNames() {
      let expected = [
         "ann-takamaki": "AT",
         "chihaya-mifune": "CM",
         "futaba-sakura": "FS",
         "goro-akechi": "GA",
         "haru-okumura": "HO",
         "hifumi-togo": "HT",
         "ichiko-ohya": "IO",
         "kasumi-yoshizawa": "KY",
         "makoto-niijima": "MN",
         "morgana": "M",
         "munehisa-iwai": "MI",
         "ryuji-sakamoto": "RS",
         "sadayo-kawakami": "SK",
         "shinya-oda": "SO",
         "sojiro-sakura": "SS",
         "tae-takemi": "TT",
         "takuto-maruki": "TM",
         "toranosuke-yoshida": "TY",
         "yusuke-kitagawa": "YK",
         "yuuki-mishima": "YM",
      ]
      XCTAssertEqual(Fixture.library.guide.confidants.count, expected.count)
      for confidant in Fixture.library.guide.confidants {
         XCTAssertEqual(ConfidantFacts.initials(for: confidant.name), expected[confidant.id.rawValue], confidant.name)
      }
   }

   func testAnnRank2BestAnswerMovesWhenTheToggleChanges() throws {
      let ann = try confidant("ann-takamaki")
      let rank = try XCTUnwrap(ann.ranks.first { $0.id == "Rank 2" })
      XCTAssertFalse(ConfidantFacts.rankChangesBestAnswer(ann.ranks[0]))
      XCTAssertTrue(ConfidantFacts.rankChangesBestAnswer(rank))

      let choices = try XCTUnwrap(rank.prompts.first?.choices)
      XCTAssertEqual(choices.bestIndices(arcanaMatch: true), Set([0, 1]))
      XCTAssertEqual(choices.bestIndices(arcanaMatch: false), Set([1]))
      XCTAssertEqual(choices[0].text, "Are you feeling better now?")
      XCTAssertEqual(choices[1].text, "She\u{2019}s so strong.")
      XCTAssertEqual(ConfidantFacts.initiallyOpenRankID(in: ann, requested: "Rank 2"), "Rank 2")
      XCTAssertNil(ConfidantFacts.initiallyOpenRankID(in: ann, requested: nil))
      XCTAssertNil(ConfidantFacts.initiallyOpenRankID(in: ann, requested: "Rank 99"))
   }

   func testFourConfidantsHideTheOutingsSection() throws {
      for id in ["morgana", "sojiro-sakura", "takuto-maruki", "toranosuke-yoshida"] {
         let count = Fixture.library.outings(for: Confidant.ID(rawValue: id)).count
         XCTAssertFalse(ConfidantFacts.showsOutingsSection(outingCount: count), id)
      }
      let ann = Fixture.library.outings(for: Confidant.ID(rawValue: "ann-takamaki"))
      XCTAssertEqual(ann.count, 11)
      XCTAssertTrue(ConfidantFacts.showsOutingsSection(outingCount: ann.count))
   }

   func testConfidantOutingsFollowTheSchoolYear() throws {
      let ordered = ConfidantFacts.detailOrder(Fixture.library.outings(for: Confidant.ID(rawValue: "ann-takamaki")))
      let may = try date("5/9")
      XCTAssertEqual(ordered.first?.date, may)
      XCTAssertEqual(ordered.first?.title, "Study session")

      let titles = ordered.map(\.title)
      let hawaii = try XCTUnwrap(titles.firstIndex(of: "Hawaii trip"))
      let octoberStudy = try XCTUnwrap(titles.lastIndex(of: "Study session"))
      let park = try XCTUnwrap(titles.firstIndex(of: "Inokashira Park"))
      XCTAssertLessThan(hawaii, octoberStudy)
      XCTAssertLessThan(octoberStudy, park)
      XCTAssertEqual(
         Array(titles.suffix(5)),
         [
            "Inokashira Park", "Wilton Buffet", "Harajuku", "Planetarium", "Ueno",
         ])

      let firstUndated = try XCTUnwrap(ordered.firstIndex { $0.date == nil })
      XCTAssertTrue(ordered[..<firstUndated].allSatisfy { $0.date != nil })
      XCTAssertTrue(ordered[firstUndated...].allSatisfy { $0.date == nil })
   }

   func testJanuarySortsAfterNovember() throws {
      let november = try date("11/13")
      let january = try date("1/29")
      let movie = try XCTUnwrap(
         Fixture.library.outings(for: Confidant.ID(rawValue: "haru-okumura")).first { $0.date == november }
      )
      let rowboat = try XCTUnwrap(
         Fixture.library.outings(for: Confidant.ID(rawValue: "kasumi-yoshizawa")).first { $0.date == january }
      )
      XCTAssertEqual(ConfidantFacts.detailOrder([rowboat, movie]).map(\.id), [movie.id, rowboat.id])
   }

   func testGridColumns() {
      let inset = ConfidantFacts.gridHorizontalInset
      let mini = 375 - inset * 2
      let phone = 390 - inset * 2
      let pad = 768 - inset * 2
      XCTAssertEqual(ConfidantFacts.columnCount(contentWidth: mini, accessibilitySize: false), 3)
      XCTAssertEqual(ConfidantFacts.columnCount(contentWidth: phone, accessibilitySize: false), 3)
      XCTAssertGreaterThan(ConfidantFacts.columnCount(contentWidth: pad, accessibilitySize: false), 3)
      XCTAssertEqual(ConfidantFacts.columnCount(contentWidth: phone, accessibilitySize: true), 1)
      XCTAssertEqual(ConfidantFacts.columnCount(contentWidth: pad, accessibilitySize: true), 2)
      XCTAssertEqual(ConfidantFacts.columnCount(contentWidth: 0, accessibilitySize: false), 1)
   }

   private func confidant(_ id: String) throws -> Confidant {
      try XCTUnwrap(Fixture.library.confidant(Confidant.ID(rawValue: id)))
   }

   private func date(_ text: String) throws -> GameDate {
      try JSONDecoder().decode(GameDate.self, from: Data("\"\(text)\"".utf8))
   }
}
