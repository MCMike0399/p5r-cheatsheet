import Foundation

/// A search needle, or nothing when the query is below the two-character threshold.
public enum FoldedQuery {
   /// Lowercased, accent-folded query once it is long enough to match. Shorter queries match nothing.
   public static func needle(_ query: String) -> String? {
      let folded = TextFold.fold(query.trimmingCharacters(in: .whitespacesAndNewlines))
      guard folded.count >= 2 else { return nil }
      return folded
   }

   public static func matches(_ text: String, query: String) -> Bool {
      guard let needle = needle(query) else { return false }
      return TextFold.fold(text).contains(needle)
   }
}

/// Which negotiations a shadow menu and the search field leave on screen.
/// Personality is intentionally absent: choosing one shows that column and never hides a question.
public enum NegotiationBrowse {
   public static func shadows(in negotiations: [Negotiation]) -> [String] {
      Array(Set(negotiations.flatMap(\.shadows))).sorted()
   }

   /// Keeps data order. A query under two characters does not filter. Outcome codes are not game text, so they are ignored.
   public static func matching(_ negotiations: [Negotiation], shadow: String?, query: String) -> [Negotiation] {
      let needle = FoldedQuery.needle(query)
      return negotiations.filter { negotiation in
         if let shadow, !negotiation.shadows.contains(shadow) { return false }
         guard let needle else { return true }
         if TextFold.fold(negotiation.question).contains(needle) { return true }
         if negotiation.shadows.contains(where: { TextFold.fold($0).contains(needle) }) { return true }
         return negotiation.answers.contains { TextFold.fold($0.text).contains(needle) }
      }
   }
}

public enum FusionBrowse {
   /// Level, then name. A query under two characters does not filter. Name and arcana both count.
   public static func matching(_ personas: [Persona], arcana: Arcana?, query: String) -> [Persona] {
      let needle = FoldedQuery.needle(query)
      return personas.filter { persona in
         if let arcana, persona.arcana != arcana { return false }
         guard let needle else { return true }
         return TextFold.fold(persona.name).contains(needle) || TextFold.fold(persona.arcana.rawValue).contains(needle)
      }
      .sorted { lhs, rhs in
         if lhs.level != rhs.level { return lhs.level < rhs.level }
         return lhs.name < rhs.name
      }
   }
}

public struct PersonaObtainLine: Equatable, Sendable {
   public let text: String
   /// When false, the persona screen explains how to get it and does not draw a recipe list.
   public let listsRecipes: Bool
}

public extension Persona {
   /// DLC personas with no exported recipe use the sentence from DESIGN.md.
   /// Izanagi-no-Okami and its Picaro are DLC and still have a special recipe in the export, so that recipe stays listed.
   func obtainLine(recipeCount: Int) -> PersonaObtainLine {
      switch obtain {
      case .fuse:
         return PersonaObtainLine(text: "Fuse from recipes", listsRecipes: recipeCount > 0)
      case .special:
         return PersonaObtainLine(text: "Special fusion only", listsRecipes: recipeCount > 0)
      case .treasure:
         guard recipeCount > 0 else {
            return PersonaObtainLine(text: "Treasure Demon. Obtain this persona directly.", listsRecipes: false)
         }
         return PersonaObtainLine(text: "Treasure Demon", listsRecipes: true)
      case .dlc:
         guard recipeCount > 0 else {
            return PersonaObtainLine(
               text: "DLC persona. Fusion recipes aren't covered in this guide.",
               listsRecipes: false
            )
         }
         return PersonaObtainLine(text: "DLC persona", listsRecipes: true)
      }
   }
}
