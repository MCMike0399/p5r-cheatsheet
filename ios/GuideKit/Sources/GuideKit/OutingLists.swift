import Foundation

/// How the Outings tab splits the exported list. Views display this; they do not re-sort.
public enum OutingLists {
   /// Fixed dates in school-year order (January after December), then events with no date.
   public struct Calendar: Equatable, Sendable {
      public let fixed: [Outing]
      public let anytime: [Outing]
   }

   /// One confidant's events, in the guide's confidant order. Confidants with none are omitted.
   public struct Group: Equatable, Identifiable, Sendable {
      public var id: Confidant.ID { confidant.id }
      public let confidant: Confidant
      public let outings: [Outing]
   }

   /// An empty set means every kind, matching the PWA's All filter.
   public static func matching(_ outings: [Outing], kinds: Set<Outing.Kind>) -> [Outing] {
      guard !kinds.isEmpty else { return outings }
      return outings.filter { kinds.contains($0.kind) }
   }

   public static func calendar(_ outings: [Outing]) -> Calendar {
      Calendar(
         fixed: schoolYear(outings.filter { $0.date != nil }),
         anytime: outings.filter { $0.date == nil }
      )
   }

   /// Dated events first, in school-year order. Undated events keep their relative order at the end.
   public static func byConfidant(_ outings: [Outing], confidants: [Confidant]) -> [Group] {
      let grouped = Dictionary(grouping: outings, by: \.confidant)
      return confidants.compactMap { confidant in
         guard let items = grouped[confidant.id], !items.isEmpty else { return nil }
         return Group(confidant: confidant, outings: schoolYear(items))
      }
   }

   /// Stable: two events on the same date stay in input order. Undated events stay at the end.
   private static func schoolYear(_ outings: [Outing]) -> [Outing] {
      let dated = outings.compactMap { outing -> (outing: Outing, date: GameDate)? in
         guard let date = outing.date else { return nil }
         return (outing, date)
      }
      .sorted { $0.date < $1.date }
      .map(\.outing)
      return dated + outings.filter { $0.date == nil }
   }
}

public extension GuestPayout {
   /// Points for the toggle. `nil` means that column was never recorded.
   /// With the toggle off, a missing `withoutMatch` stays `nil`. The screen shows "?", never `withMatch`.
   func shownPoints(arcanaMatch: Bool) -> Int? {
      arcanaMatch ? withMatch : withoutMatch
   }
}

public extension JazzClub {
   /// Sunday skills in the game's April-to-March year, so January follows December.
   var skillsInSchoolYear: [Skill] {
      skills.sorted { $0.date < $1.date }
   }
}
