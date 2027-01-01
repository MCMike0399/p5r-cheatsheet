import Foundation

public enum PointsReading: Equatable, Sendable {
   case exact(Int)
   /// The value for the current toggle position is unknown; this is the other one. Label it as such.
   case otherColumnOnly(Int)
   case unknown
}

public extension Choice {
   func reading(arcanaMatch: Bool) -> PointsReading {
      let (wanted, other) = arcanaMatch ? (withMatch, withoutMatch) : (withoutMatch, withMatch)
      if let wanted { return .exact(wanted) }
      if let other { return .otherColumnOnly(other) }
      return .unknown
   }

   /// Value used for ranking. Mirrors `pointsFor` in src/utils/choice.ts, including its one-way fallback.
   private func rankingPoints(arcanaMatch: Bool) -> Int? {
      arcanaMatch ? withMatch : withoutMatch ?? withMatch
   }

   fileprivate static func scored(_ choices: [Choice], _ arcanaMatch: Bool) -> [(index: Int, points: Int)] {
      choices.enumerated().compactMap { index, choice in
         choice.rankingPoints(arcanaMatch: arcanaMatch).map { (index, $0) }
      }
   }
}

public extension [Choice] {
   /// Empty when every answer ties or none scores, because a star there would be noise.
   func bestIndices(arcanaMatch: Bool) -> Set<Int> {
      let scored = Choice.scored(self, arcanaMatch)
      guard scored.count >= 2, let best = scored.map(\.points).max(), best > 0,
         !scored.allSatisfy({ $0.points == best })
      else { return [] }
      return Set(scored.filter { $0.points == best }.map(\.index))
   }

   /// True when the toggle changes which answer is best (24 of the 996 rank prompts).
   var bestVaries: Bool {
      guard contains(where: { $0.withoutMatch != nil }) else { return false }
      let (with, without) = (bestIndices(arcanaMatch: true), bestIndices(arcanaMatch: false))
      return !with.isEmpty && !without.isEmpty && with != without
   }
}
