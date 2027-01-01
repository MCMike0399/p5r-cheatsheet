import Foundation

/// Folded text, plus the original character each folded character came from.
/// Highlighting uses the origins. Search compares `folded` only.
public struct FoldedText: Sendable {
   public let folded: String
   public let origins: [String.Index]
}

public enum TextFold {
   /// Lowercase, drop accents, straighten quotes, and turn `…` into `...`.
   public static func fold(_ text: String) -> String {
      foldMapping(text).folded
   }

   public static func foldMapping(_ text: String) -> FoldedText {
      var folded = ""
      var origins: [String.Index] = []
      folded.reserveCapacity(text.count)
      for index in text.indices {
         let piece = foldCharacter(text[index])
         folded.append(contentsOf: piece)
         for _ in piece.indices {
            origins.append(index)
         }
      }
      return FoldedText(folded: folded, origins: origins)
   }

   private static let locale = Locale(identifier: "en_US_POSIX")

   private static func foldCharacter(_ character: Character) -> String {
      switch character {
      case "\u{2026}":
         return "..."
      case "\u{2018}", "\u{2019}", "\u{201A}", "\u{201B}", "\u{2032}", "`", "\u{00B4}":
         return "'"
      case "\u{201C}", "\u{201D}", "\u{201E}", "\u{201F}", "\u{2033}":
         return "\""
      default:
         return String(character)
            .folding(options: .diacriticInsensitive, locale: locale)
            .lowercased(with: locale)
      }
   }
}
