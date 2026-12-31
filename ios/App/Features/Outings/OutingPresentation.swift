import SwiftUI
import GuideKit

extension Outing.Kind {
   var label: String {
      switch self {
      case .invitation: "Invitation"
      case .outing: "Outing"
      case .study: "Study"
      case .movie: "Movie"
      case .leblanc: "Leblanc"
      case .trip: "Trip"
      }
   }

   /// Text tint from the asset catalog. The kind name is always shown as well.
   var tint: Color {
      switch self {
      case .invitation: Palette.guest
      case .outing: Palette.accentText
      case .study: Palette.good
      case .movie: Palette.ok
      case .leblanc: Palette.caution
      case .trip: Palette.romance
      }
   }
}

extension GameDate {
   /// `M/D`, the same form as the export and the PWA.
   var label: String { "\(month)/\(day)" }
}

func confidantName(_ id: Confidant.ID, in library: GuideLibrary?, short: Bool = false) -> String {
   if let confidant = library?.confidant(id) {
      return short ? confidant.shortName : confidant.name
   }
   return id.rawValue.split(separator: "-").map { part in
      part.prefix(1).uppercased() + part.dropFirst()
   }.joined(separator: " ")
}

/// Wraps chips onto as many lines as the text needs. A chip is never clipped.
struct FlowLayout: Layout {
   var spacing: CGFloat = 6

   func sizeThatFits(proposal: ProposedViewSize, subviews: Subviews, cache: inout ()) -> CGSize {
      let maxWidth = proposal.width ?? .greatestFiniteMagnitude
      let rows = rows(maxWidth: maxWidth, subviews: subviews)
      let height = rows.reduce(CGFloat(0)) { total, row in
         total + (row.map(\.height).max() ?? 0)
      } + spacing * CGFloat(max(0, rows.count - 1))
      return CGSize(width: proposal.width ?? (rows.flatMap { $0 }.map(\.width).max() ?? 0), height: height)
   }

   func placeSubviews(in bounds: CGRect, proposal: ProposedViewSize, subviews: Subviews, cache: inout ()) {
      let maxWidth = bounds.width
      var x = bounds.minX
      var y = bounds.minY
      var rowHeight: CGFloat = 0
      for subview in subviews {
         let size = measure(subview, maxWidth: maxWidth)
         if x > bounds.minX, x + size.width > bounds.maxX + 0.5 {
            x = bounds.minX
            y += rowHeight + spacing
            rowHeight = 0
         }
         subview.place(
            at: CGPoint(x: x, y: y),
            anchor: .topLeading,
            proposal: ProposedViewSize(width: min(size.width, maxWidth), height: size.height)
         )
         x += size.width + spacing
         rowHeight = max(rowHeight, size.height)
      }
   }

   private func rows(maxWidth: CGFloat, subviews: Subviews) -> [[CGSize]] {
      var rows: [[CGSize]] = []
      var row: [CGSize] = []
      var rowWidth: CGFloat = 0
      for subview in subviews {
         let size = measure(subview, maxWidth: maxWidth)
         let next = row.isEmpty ? size.width : rowWidth + spacing + size.width
         if !row.isEmpty, next > maxWidth {
            rows.append(row)
            row = [size]
            rowWidth = size.width
         } else {
            row.append(size)
            rowWidth = next
         }
      }
      if !row.isEmpty { rows.append(row) }
      return rows
   }

   private func measure(_ subview: LayoutSubview, maxWidth: CGFloat) -> CGSize {
      subview.sizeThatFits(ProposedViewSize(width: maxWidth, height: nil))
   }
}

struct OutingBadge: View {
   let title: String
   var systemImage: String?
   var tint: Color = Palette.textMuted
   var hint: String?
   var identifier: String?
   var query: String?

   var body: some View {
      HStack(spacing: 4) {
         if let systemImage {
            Image(systemName: systemImage)
               .accessibilityHidden(true)
         }
         HighlightedText(title, query: query)
            .fixedSize(horizontal: false, vertical: true)
      }
      .font(.footnote.weight(.semibold))
      .foregroundStyle(tint)
      .padding(.horizontal, 8)
      .padding(.vertical, 4)
      .background(tint.opacity(0.16), in: CutCorner(cut: 8))
      .accessibilityElement(children: .combine)
      .accessibilityLabel(title)
      .modifier(OutingBadgeAccess(hint: hint, identifier: identifier))
   }
}

/// Applies a hint or identifier only when the badge has one, so other badges stay unlabeled.
private struct OutingBadgeAccess: ViewModifier {
   let hint: String?
   let identifier: String?

   func body(content: Content) -> some View {
      if let hint, let identifier {
         content.accessibilityHint(hint).accessibilityIdentifier(identifier)
      } else if let hint {
         content.accessibilityHint(hint)
      } else if let identifier {
         content.accessibilityIdentifier(identifier)
      } else {
         content
      }
   }
}

/// The invitation rule the badges assume. The Jazz Club route does not repeat it.
struct InvitationTip: View {
   var body: some View {
      Panel {
         VStack(alignment: .leading, spacing: 8) {
            (
               Text("Reply to an invitation ")
                  .foregroundStyle(Palette.textMuted)
               + Text("immediately")
                  .fontWeight(.semibold)
                  .foregroundStyle(Palette.text)
               + Text(" and that event's points are multiplied by 1.2. Entering the Metaverse on the invite day usually cancels the text, and the women stop inviting you once a platonic bond reaches Rank 9.")
                  .foregroundStyle(Palette.textMuted)
            )
            .font(.subheadline)
            .fixedSize(horizontal: false, vertical: true)

            (
               Text("Best answers only")
                  .fontWeight(.semibold)
                  .foregroundStyle(Palette.text)
               + Text(" means the sources record just the scoring lines — every option not listed is worth 0.")
                  .foregroundStyle(Palette.textMuted)
            )
            .font(.footnote)
            .fixedSize(horizontal: false, vertical: true)
         }
      }
   }
}
