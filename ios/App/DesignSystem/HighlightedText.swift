import SwiftUI
import GuideKit

struct HighlightedText: View {
   let text: String
   let query: String?

   init(_ text: String, query: String? = nil) {
      self.text = text
      self.query = query
   }

   var body: some View {
      Text(styled)
   }

   private var styled: AttributedString {
      let needle = TextFold.fold((query ?? "").trimmingCharacters(in: .whitespacesAndNewlines))
      guard needle.count >= 2 else { return AttributedString(text) }
      let mapped = TextFold.foldMapping(text)
      let hits = matchOrigins(mapped: mapped, needle: needle)
      var result = AttributedString()
      for index in text.indices {
         var piece = AttributedString(String(text[index]))
         if hits.contains(index) {
            var attributes = AttributeContainer()
            attributes.foregroundColor = Palette.accentText
            attributes.underlineStyle = .single
            piece.mergeAttributes(attributes)
         }
         result.append(piece)
      }
      return result
   }

   private func matchOrigins(mapped: FoldedText, needle: String) -> Set<String.Index> {
      let haystack = Array(mapped.folded)
      let needleChars = Array(needle)
      guard !needleChars.isEmpty, mapped.origins.count == haystack.count, haystack.count >= needleChars.count else {
         return []
      }
      var hits = Set<String.Index>()
      var index = 0
      while index <= haystack.count - needleChars.count {
         if haystack[index..<(index + needleChars.count)].elementsEqual(needleChars) {
            for offset in 0..<needleChars.count {
               hits.insert(mapped.origins[index + offset])
            }
            index += needleChars.count
         } else {
            index += 1
         }
      }
      return hits
   }
}
