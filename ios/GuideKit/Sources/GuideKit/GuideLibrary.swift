import Foundation

/// Immutable guide plus the lookups screens need. Views read it. Nothing wraps it.
public struct GuideLibrary: Sendable {
   public let guide: Guide
   /// Parallel to `guide.personas`: recipes for that persona, easiest first.
   /// Each number is an index into `guide.personas`.
   public let recipes: [[[Int]]]

   /// Folded once when the library loads.
   public let searchIndex: SearchIndex

   private let confidantsByID: [Confidant.ID: Confidant]
   private let outingsByConfidant: [Confidant.ID: [Outing]]
   private let personaIndexByName: [String: Int]

   public func confidant(_ id: Confidant.ID) -> Confidant? {
      confidantsByID[id]
   }

   public func outings(for id: Confidant.ID) -> [Outing] {
      outingsByConfidant[id] ?? []
   }

   public func persona(named name: String) -> Persona? {
      personaIndexByName[name].map { guide.personas[$0] }
   }

   public func recipes(forPersonaNamed name: String) -> [[Int]] {
      guard let index = personaIndexByName[name] else { return [] }
      return recipes[index]
   }

   /// Decodes the bundled JSON. A failure traps: the files are part of the app, and the tests decode them too.
   public static func load() -> GuideLibrary {
      do {
         return try loading()
      } catch {
         fatalError("Bundled guide failed to decode: \(error)")
      }
   }

   private static func loading() throws -> GuideLibrary {
      let guide = try decode(Guide.self, name: "guide")
      let fusion = try decode(FusionTable.self, name: "fusion")
      guard guide.schemaVersion == fusion.schemaVersion else {
         fatalError("guide.json schema \(guide.schemaVersion) does not match fusion.json schema \(fusion.schemaVersion)")
      }
      guard fusion.recipes.count == guide.personas.count else {
         fatalError("fusion.json has \(fusion.recipes.count) recipe lists for \(guide.personas.count) personas")
      }

      var confidantsByID: [Confidant.ID: Confidant] = [:]
      for confidant in guide.confidants {
         if confidantsByID.updateValue(confidant, forKey: confidant.id) != nil {
            fatalError("Duplicate confidant id \(confidant.id.rawValue)")
         }
      }

      var outingsByConfidant: [Confidant.ID: [Outing]] = [:]
      for outing in guide.outings {
         outingsByConfidant[outing.confidant, default: []].append(outing)
      }

      var personaIndexByName: [String: Int] = [:]
      for (index, persona) in guide.personas.enumerated() {
         if personaIndexByName.updateValue(index, forKey: persona.name) != nil {
            fatalError("Duplicate persona name \(persona.name)")
         }
      }

      return GuideLibrary(
         guide: guide,
         recipes: fusion.recipes,
         searchIndex: SearchIndex(guide: guide),
         confidantsByID: confidantsByID,
         outingsByConfidant: outingsByConfidant,
         personaIndexByName: personaIndexByName
      )
   }

   private init(
      guide: Guide,
      recipes: [[[Int]]],
      searchIndex: SearchIndex,
      confidantsByID: [Confidant.ID: Confidant],
      outingsByConfidant: [Confidant.ID: [Outing]],
      personaIndexByName: [String: Int]
   ) {
      self.guide = guide
      self.recipes = recipes
      self.searchIndex = searchIndex
      self.confidantsByID = confidantsByID
      self.outingsByConfidant = outingsByConfidant
      self.personaIndexByName = personaIndexByName
   }

   private static func decode<T: Decodable>(_ type: T.Type, name: String) throws -> T {
      let url = resourceURL(name)
      let data = try Data(contentsOf: url)
      return try JSONDecoder().decode(type, from: data)
   }

   /// `Resources/` lands at the bundle root under SwiftPM, and under `Resources/` in some Xcode integrations.
   private static func resourceURL(_ name: String) -> URL {
      if let url = Bundle.module.url(forResource: name, withExtension: "json") {
         return url
      }
      if let url = Bundle.module.url(forResource: name, withExtension: "json", subdirectory: "Resources") {
         return url
      }
      fatalError("Missing \(name).json in the GuideKit bundle")
   }
}
