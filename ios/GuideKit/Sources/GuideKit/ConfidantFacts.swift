import Foundation

/// Rules the confidant screens share with the PWA. Kept here so the unit tests can run without SwiftUI.
public enum ConfidantFacts {
   /// Space between tiles. The screen subtracts `gridHorizontalInset` on each side before asking for a column count.
   public static let gridSpacing: Double = 12
   public static let gridHorizontalInset: Double = 16

   /// First letter of each word, matching `getInitials` in `src/utils/confidant.ts`.
   public static func initials(for name: String) -> String {
      name.split(whereSeparator: \.isWhitespace).map { String($0.prefix(1)) }.joined()
   }

   public static func showsOutingsSection(outingCount: Int) -> Bool {
      outingCount > 0
   }

   /// True when any prompt in the rank changes its best answer with the matching-Persona toggle.
   public static func rankChangesBestAnswer(_ rank: Rank) -> Bool {
      rank.prompts.contains { $0.choices.bestVaries }
   }

   /// The rank to open on arrival. An unknown title opens nothing.
   public static func initiallyOpenRankID(in confidant: Confidant, requested: String?) -> String? {
      guard let requested, confidant.ranks.contains(where: { $0.id == requested }) else { return nil }
      return requested
   }

   /// School-year order, matching the PWA's `byDate`: April through March, undated records last.
   /// Ties, including every undated record, keep the order they were given in.
   public static func detailOrder(_ outings: [Outing]) -> [Outing] {
      outings.enumerated().sorted { left, right in
         switch (left.element.date, right.element.date) {
         case (nil, nil):
            return left.offset < right.offset
         case (_?, nil):
            return true
         case (nil, _?):
            return false
         case (let leftDate?, let rightDate?):
            if leftDate == rightDate { return left.offset < right.offset }
            return leftDate < rightDate
         }
      }.map(\.element)
   }

   /// Phone widths land on 3 columns. Accessibility sizes cap at 2 so names can wrap instead of truncating.
   public static func columnCount(contentWidth: Double, accessibilitySize: Bool) -> Int {
      let minimum = accessibilitySize ? 180.0 : 104.0
      guard contentWidth > 0 else { return 1 }
      let fitted = Int((contentWidth + gridSpacing) / (minimum + gridSpacing))
      let count = max(1, fitted)
      if accessibilitySize { return min(count, 2) }
      return count
   }
}
