import XCTest
@testable import GuideKit

final class BrowseTests: XCTestCase {
   private var library: GuideLibrary { Fixture.library }

   func testOneCharacterMatchesNothing() {
      XCTAssertNil(FoldedQuery.needle("g"))
      XCTAssertNil(FoldedQuery.needle("  a "))
      XCTAssertFalse(FoldedQuery.matches("good", query: "g"))
      XCTAssertFalse(FoldedQuery.matches("Arsène", query: "a"))
      XCTAssertEqual(FoldedQuery.needle("arsene"), "arsene")
      XCTAssertTrue(FoldedQuery.matches("Arsène", query: "arsene"))
   }

   func testJatayuStaysCompleteForEveryPersonality() {
      let negotiations = library.guide.negotiations
      let jatayu = NegotiationBrowse.matching(negotiations, shadow: "Jatayu", query: "")
      XCTAssertEqual(jatayu.count, 13)
      XCTAssertTrue(jatayu.allSatisfy { $0.shadows.contains("Jatayu") })

      let noGood = jatayu.first { $0.question == "What did you want, coming all the way to a place like this?" }
      XCTAssertNotNil(noGood)
      for personality in Personality.allCases {
         XCTAssertFalse(noGood!.answers.contains { $0[personality].outcome == .good })
      }
   }

   func testSearchUsesGameTextAndNotOutcomeCodes() {
      let sample = Negotiation(
         id: "sample",
         question: "Are you ready?",
         shadows: ["Pixie"],
         answers: [
            Negotiation.Answer(text: "I am.", gloomy: .good, irritable: .bad, timid: .ok, upbeat: .unknown),
         ]
      )
      XCTAssertEqual(NegotiationBrowse.matching([sample], shadow: nil, query: "ready").map(\.id), ["sample"])
      XCTAssertEqual(NegotiationBrowse.matching([sample], shadow: "Pixie", query: "").map(\.id), ["sample"])
      XCTAssertTrue(NegotiationBrowse.matching([sample], shadow: "Jack Frost", query: "").isEmpty)
      XCTAssertTrue(NegotiationBrowse.matching([sample], shadow: nil, query: "good").isEmpty)
      XCTAssertTrue(NegotiationBrowse.matching([sample], shadow: nil, query: "g").map(\.id) == ["sample"])

      let negotiations = library.guide.negotiations
      let good = NegotiationBrowse.matching(negotiations, shadow: nil, query: "good")
      XCTAssertEqual(good.count, 13)
      XCTAssertFalse(good.contains { $0.question.hasPrefix("A bad rep spreads") })
      XCTAssertEqual(NegotiationBrowse.matching(negotiations, shadow: nil, query: "j").count, 270)
      XCTAssertEqual(NegotiationBrowse.matching(negotiations, shadow: nil, query: "jatayu").count, 13)
   }

   func testShadowNamesAreTheFullSortedList() {
      let names = NegotiationBrowse.shadows(in: library.guide.negotiations)
      XCTAssertEqual(names.count, 117)
      XCTAssertEqual(names.first, "Abaddon")
      XCTAssertEqual(names.last, "Yamata-no-Orochi")
      XCTAssertEqual(names, names.sorted())
      XCTAssertTrue(names.contains("Jatayu"))
   }

   func testArseneSearchAndDrillPath() {
      let personas = library.guide.personas
      XCTAssertEqual(FusionBrowse.matching(personas, arcana: nil, query: "arsene").map(\.name), ["Arsène"])
      XCTAssertEqual(FusionBrowse.matching(personas, arcana: nil, query: "a").count, 232)
      XCTAssertEqual(FusionBrowse.matching(personas, arcana: .fool, query: "").count, 17)
      XCTAssertTrue(FusionBrowse.matching(personas, arcana: .empress, query: "arsene").isEmpty)
      XCTAssertEqual(FusionBrowse.matching(personas, arcana: nil, query: "").first?.name, "Arsène")

      XCTAssertEqual(ingredientNames(library.recipes(forPersonaNamed: "Arsène").first), ["Obariyon", "Regent"])
      XCTAssertEqual(ingredientNames(library.recipes(forPersonaNamed: "Obariyon").first), ["Jack-o'-Lantern", "Kelpie"])
   }

   func testVishnuListsEveryRecipeEasiestFirst() {
      let recipes = library.recipes(forPersonaNamed: "Vishnu")
      XCTAssertEqual(recipes.count, 637)
      XCTAssertEqual(ingredientNames(recipes.first), ["Ose", "Queen's Necklace"])
      XCTAssertEqual(ingredientNames(recipes.last), ["Raoul", "Satanael"])

      let keys = recipes.map { recipe -> (count: Int, cost: Int) in
         let cost = recipe.reduce(0) { partial, index in partial + library.guide.personas[index].level }
         return (recipe.count, cost)
      }
      for index in keys.indices.dropFirst() {
         let previous = keys[index - 1]
         let current = keys[index]
         XCTAssertTrue(
            previous.count < current.count || (previous.count == current.count && previous.cost <= current.cost),
            "Recipe \(index) is easier than the one before it"
         )
      }
   }

   func testObtainLineFollowsTheExport() {
      let uncovered = Persona(name: "Orpheus", arcana: .fool, level: 1, obtain: .dlc).obtainLine(recipeCount: 0)
      XCTAssertEqual(uncovered.text, "DLC persona. Fusion recipes aren't covered in this guide.")
      XCTAssertFalse(uncovered.listsRecipes)

      let covered = Persona(name: "Izanagi-no-Okami", arcana: .world, level: 80, obtain: .dlc).obtainLine(recipeCount: 1)
      XCTAssertEqual(covered.text, "DLC persona")
      XCTAssertTrue(covered.listsRecipes)

      let treasure = Persona(name: "Regent", arcana: .emperor, level: 10, obtain: .treasure).obtainLine(recipeCount: 0)
      XCTAssertEqual(treasure.text, "Treasure Demon. Obtain this persona directly.")
      XCTAssertFalse(treasure.listsRecipes)

      let special = Persona(name: "Bugs", arcana: .fool, level: 49, obtain: .special).obtainLine(recipeCount: 1)
      XCTAssertEqual(special.text, "Special fusion only")
      XCTAssertTrue(special.listsRecipes)

      XCTAssertEqual(library.recipes(forPersonaNamed: "Orpheus").count, 0)
      XCTAssertEqual(library.recipes(forPersonaNamed: "Izanagi-no-Okami").count, 1)
      XCTAssertEqual(library.persona(named: "Orpheus")?.obtain, .dlc)
      XCTAssertEqual(library.persona(named: "Izanagi-no-Okami")?.obtain, .dlc)
   }

   private func ingredientNames(_ recipe: [Int]?) -> [String] {
      guard let recipe else { return [] }
      return recipe.map { library.guide.personas[$0].name }
   }
}
