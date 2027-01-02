import XCTest

@testable import GuideKit

final class OutingListsTests: XCTestCase {
   private var guide: Guide { Fixture.library.guide }

   func testEmptyKindFilterKeepsEveryOutingInSourceOrder() {
      let matched = OutingLists.matching(guide.outings, kinds: [])
      XCTAssertEqual(matched.map(\.id), guide.outings.map(\.id))
      let everyKind = Set(Outing.Kind.allCases)
      XCTAssertEqual(OutingLists.matching(guide.outings, kinds: everyKind).map(\.id), guide.outings.map(\.id))
   }

   func testStudyFilterLeavesNineDatedEvents() {
      let study = OutingLists.matching(guide.outings, kinds: [.study])
      XCTAssertEqual(study.count, 9)
      XCTAssertTrue(study.allSatisfy { $0.kind == .study })
      let calendar = OutingLists.calendar(study)
      XCTAssertEqual(calendar.fixed.count, 9)
      XCTAssertEqual(calendar.anytime.count, 0)
   }

   func testCalendarMatchesTheExportedSchoolYear() {
      let calendar = OutingLists.calendar(guide.outings)
      XCTAssertEqual(calendar.fixed.map(\.id), Fixture.expected.datedOutings)
      XCTAssertEqual(calendar.fixed.count, 55)
      XCTAssertEqual(calendar.anytime.map(\.id), guide.outings.filter { $0.date == nil }.map(\.id))
      XCTAssertEqual(calendar.anytime.count, 51)

      let november = calendar.fixed.firstIndex { $0.id == "empress-movie-1113" }
      let january = calendar.fixed.firstIndex { $0.id == "faith-inokashira-0129" }
      XCTAssertNotNil(november)
      XCTAssertNotNil(january)
      XCTAssertLessThan(november ?? 0, january ?? 0)
   }

   func testSchoolYearSortPutsJanuaryAfterNovemberAndKeepsTies() throws {
      let calendar = OutingLists.calendar([
         try outing("jan", date: "1/29"),
         try outing("free-a"),
         try outing("nov-b", date: "11/13"),
         try outing("nov-a", date: "11/13"),
         try outing("free-b"),
      ])
      XCTAssertEqual(calendar.fixed.map(\.id), ["nov-b", "nov-a", "jan"])
      XCTAssertEqual(calendar.anytime.map(\.id), ["free-a", "free-b"])
   }

   func testByConfidantFollowsGuideOrderAndOmitsFour() throws {
      let groups = OutingLists.byConfidant(guide.outings, confidants: guide.confidants)
      XCTAssertEqual(groups.count, 16)
      XCTAssertEqual(
         groups.map(\.confidant.id),
         guide.confidants.map(\.id).filter { id in
            guide.outings.contains { $0.confidant == id }
         })
      let missing = Set(guide.confidants.map(\.name)).subtracting(groups.map(\.confidant.name))
      XCTAssertEqual(missing, Set(["Morgana", "Sojiro Sakura", "Takuto Maruki", "Toranosuke Yoshida"]))

      let ann = try XCTUnwrap(groups.first)
      XCTAssertEqual(ann.confidant.name, "Ann Takamaki")
      XCTAssertEqual(ann.outings.first?.id, "lovers-study-0509")
      assertSchoolYear(ann.outings, name: ann.confidant.name)
      for group in groups {
         assertSchoolYear(group.outings, name: group.confidant.name)
      }
   }

   func testByConfidantDropsAnUnknownHostAndSortsWithinTheGroup() throws {
      let ann = confidant("ann-takamaki", name: "Ann")
      let ryuji = confidant("ryuji-sakamoto", name: "Ryuji")
      let groups = OutingLists.byConfidant(
         [
            try outing("ann-free", confidant: ann.id.rawValue),
            try outing("ann-jan", confidant: ann.id.rawValue, date: "1/15"),
            try outing("ryuji-may", confidant: ryuji.id.rawValue, date: "5/10"),
            try outing("stray", confidant: "not-a-confidant", date: "4/1"),
         ], confidants: [ryuji, ann])
      XCTAssertEqual(groups.map(\.confidant.name), ["Ryuji", "Ann"])
      XCTAssertEqual(groups[1].outings.map(\.id), ["ann-jan", "ann-free"])
   }

   func testUnknownGuestPayoutStaysAQuestionMark() {
      let unknown = GuestPayout(confidant: Confidant.ID(rawValue: "tae-takemi"), withMatch: 2, withoutMatch: nil)
      XCTAssertEqual(unknown.shownPoints(arcanaMatch: true), 2)
      XCTAssertNil(unknown.shownPoints(arcanaMatch: false))

      let both = GuestPayout(confidant: Confidant.ID(rawValue: "ann-takamaki"), withMatch: 3, withoutMatch: 1)
      XCTAssertEqual(both.shownPoints(arcanaMatch: true), 3)
      XCTAssertEqual(both.shownPoints(arcanaMatch: false), 1)

      var missing = 0
      for outing in guide.outings {
         for prompt in outing.prompts {
            for choice in prompt.choices {
               for payout in choice.guests ?? [] where payout.withoutMatch == nil {
                  missing += 1
                  XCTAssertNil(payout.shownPoints(arcanaMatch: false), outing.id)
                  XCTAssertEqual(payout.shownPoints(arcanaMatch: true), payout.withMatch, outing.id)
               }
            }
         }
      }
      XCTAssertEqual(missing, 12)
   }

   func testJazzSkillsFollowTheSchoolYear() throws {
      let jazz = guide.jazzClub
      XCTAssertEqual(jazz.drinks.map(\.day), ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"])
      XCTAssertEqual(jazz.futaba.count, 4)
      XCTAssertEqual(jazz.skillsInSchoolYear.count, 22)
      XCTAssertEqual(jazz.skillsInSchoolYear.map(\.skill), jazz.skills.map(\.skill))
      XCTAssertEqual(jazz.skillsInSchoolYear.first?.skill, "Tetrakarn")
      XCTAssertEqual(jazz.skillsInSchoolYear.last?.skill, "Spell Master")

      let reversed = JazzClub(
         drinks: [],
         skills: [
            JazzClub.Skill(date: try gameDate("1/29"), skill: "Spell Master"),
            JazzClub.Skill(date: try gameDate("11/13"), skill: "Marakunda"),
         ],
         futaba: []
      )
      XCTAssertEqual(reversed.skillsInSchoolYear.map(\.skill), ["Marakunda", "Spell Master"])
   }

   private func assertSchoolYear(_ outings: [Outing], name: String) {
      var previous: GameDate?
      var undated = false
      for outing in outings {
         if let date = outing.date {
            XCTAssertFalse(undated, name)
            if let previous {
               XCTAssertFalse(date < previous, name)
            }
            previous = date
         } else {
            undated = true
         }
      }
   }

   private func confidant(_ id: String, name: String) -> Confidant {
      Confidant(id: Confidant.ID(rawValue: id), name: name, shortName: name, arcana: .fool, ranks: [])
   }

   private func outing(_ id: String, confidant: String = "ann-takamaki", date: String? = nil) throws -> Outing {
      let parsed: GameDate?
      if let date {
         parsed = try gameDate(date)
      } else {
         parsed = nil
      }
      return Outing(
         id: id,
         confidant: Confidant.ID(rawValue: confidant),
         kind: .outing,
         title: id,
         date: parsed,
         prompts: []
      )
   }

   private func gameDate(_ text: String) throws -> GameDate {
      try JSONDecoder().decode(GameDate.self, from: Data("\"\(text)\"".utf8))
   }
}
